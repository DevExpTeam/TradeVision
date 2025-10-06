import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
    ClientRoutes,
    IPagination,
    TrendsEmailRecord,
    SubscriptionStatus,
    TrendsAiVersion
} from '@optionswatch/common';
import {
    SendgridAffiliateField,
    SendgridUserFields,
    SubscriptionEntity,
    TransformedSendgridUserFields,
    UserEntity
} from '@optionswatch/entities';
import { calculateSkip, getFrontEndHost, getNowEpoch } from '@optionswatch/utils';
import { Client } from '@sendgrid/client';
import sg from '@sendgrid/mail';
import * as fs from 'fs';
import * as handlebars from 'handlebars';
import moment from 'moment';
import { Equal, In, MoreThan, Repository } from 'typeorm';
import { config } from '../configurations';

const envConfig = config();

// need multiple clients to handle different api keys - SENDGRID_API_KEY & SENDGRID_EMAIL_VALIDATION_API_KEY
const sgClient = new Client();
const sgEmailValidationClient = new Client();

export interface TrendsEmailData {
    up_data: Array<TrendsEmailRecord>;
    down_data: Array<TrendsEmailRecord>;
    title_prefix: string;
    breakout_data?: Array<TrendsEmailRecord>;
    version: TrendsAiVersion;
}

const TEMPLATE_IDS = {
    CONFIRM_EMAIL: 'd-8751d5fa94bb43d69f17ae11e8ecd1fa',
    RESET_PASSWORD: 'd-c53e5512660b4d62a089e7754199679f',
    AFTER_MARKET_TRENDS_EMAIL: 'd-2d255f02ad8e4f1587899b00331f325e',
    MID_MARKET_TRENDS_EMAIL: 'd-7ea3a94c9c0c41c2b8d16114e26f42b1',
    FREE_USER_TRENDS_EMAIL: 'd-c5b5d514af8b4c3d95d466277c3dc0eb',
    BLOCK_USER_BY_REGION_EMAIL: 'd-6f65fde0f2d54130b8e14455dff292e1',
    TAX_UPDATE_USER_BY_REGION_EMAIL: 'd-46d5ff9a219040ee940ffc8acebb1876'
};

@Injectable()
export class MailService {
    constructor(
        @InjectRepository(UserEntity)
        private userRepository: Repository<UserEntity>,

        @InjectRepository(SubscriptionEntity)
        private subscriptionRepository: Repository<SubscriptionEntity>
    ) {
        if (process.env.NODE_ENV === 'test') return;
        sg.setApiKey(envConfig.sendGridApiKey);
        sgClient.setApiKey(envConfig.sendGridApiKey);
        sgEmailValidationClient.setApiKey(envConfig.sendGridEmailValidationApiKey);
    }

    async getAllPaidEmailArray(
        trendsAiVersion: TrendsAiVersion,
        pagination: IPagination,
        onlySataOptedIn: boolean
    ): Promise<[Array<string>, number]> {
        const [subscriptionArray, totalCount] = await this.subscriptionRepository.findAndCount({
            where: {
                expires_at: MoreThan(getNowEpoch()),
                status: In([SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING, SubscriptionStatus.TO_BE_CANCELED])
            },
            relations: ['user'],
            take: pagination.pageSize,
            skip: calculateSkip(pagination)
        });
        const filteredUserEmails: { [key in TrendsAiVersion]: Array<string> } | Array<string> = onlySataOptedIn
            ? subscriptionArray.reduce((acc, value) => {
                  const userTrendsAiVersionSetting = value.user.email_sata_opted_in;
                  const userEmail = value.user.email;
                  if (userTrendsAiVersionSetting === trendsAiVersion) {
                      return [...acc, userEmail];
                  }
                  return acc;
              }, [])
            : subscriptionArray.map((sub) => sub.user.email);

        return [filteredUserEmails, totalCount];
    }

    async sendEmail(args: {
        toEmail: string;
        cc?: string;
        subject: string;
        templateName: string;
        context?: { [key: string]: string };
    }) {
        const { cc, templateName, context, toEmail, subject } = args;
        const baseTemplatePath = process.cwd() + '/apps/server/template/';
        const templatePath = baseTemplatePath + `${templateName}.hbs`;
        const template = handlebars.compile(fs.readFileSync(templatePath, 'utf8'));
        const html = template(context ?? {});
        await sg.send({
            to: toEmail,
            cc,
            from: { name: 'TradeVision Team', email: envConfig.emailFrom },
            subject,
            html,
            categories: [templateName],
            ipPoolName: 'primary_pool'
        });
    }

    async sendDynamicTemplateEmail(args: {
        to: string | Array<string>;
        subject: string;
        templateId: string;
        templateName: string;
        asmGroupId?: number;
        dynamicTemplateData?: { [key: string]: any };
    }) {
        const { templateId, dynamicTemplateData, to, subject, asmGroupId, templateName } = args;
        const sendMulti = Array.isArray(to);
        const additionalParams = asmGroupId ? { asm: { groupId: asmGroupId } } : {};
        try {
            if (!sendMulti) {
                return await sg.send({
                    from: {
                        name: 'TradeVision Team',
                        email: envConfig.emailFrom
                    },
                    to,
                    subject,
                    dynamicTemplateData: {
                        ...dynamicTemplateData,
                        subject
                    },
                    categories: [templateName],
                    templateId,
                    ...additionalParams,
                    ipPoolName: 'primary_pool'
                });
            } else {
                return await sg.send({
                    from: {
                        name: 'TradeVision Team',
                        email: envConfig.emailFrom
                    },
                    categories: [templateName],
                    personalizations: to.map((x) => ({
                        to: { email: x },
                        subject,
                        dynamicTemplateData: {
                            ...dynamicTemplateData,
                            subject
                        }
                    })),
                    ipPoolName: 'primary_pool',
                    templateId,
                    ...additionalParams
                });
            }
        } catch (e: any) {
            console.log(`Error sending email: ${JSON.stringify(e.response)}`);
        }
    }

    async sendTrendsEmailToUsers(args: {
        date: string;
        data: TrendsEmailData;
        isTest?: boolean;
    }): Promise<[number, Array<string>]> {
        const { date, data, isTest } = args;
        const { version: trendsAiVersion } = data;
        if (isTest) {
            console.log('*********** TRENDS EMAIL TESTING ***********');
            const toEmailArray = ['jeffrey.tang09+123@gmail.com'];
            const [response] = await this.sendTrendsEmail({
                date,
                toEmailArray,
                data
            });
            console.log('Test email sent', JSON.stringify(response));
            return [toEmailArray.length, []];
        }

        console.log('*********** TRENDS EMAIL NOT TESTING ***********');

        const pageSize = 500;
        let totalCount = undefined;
        let page = 0;
        let finalCount = 0;
        const errorList = [];

        // ADMIN EMAILS
        const admins = envConfig.adminUserEmails;
        const optedInAdminEmailArray = (
            await this.userRepository.find({
                where: { email: In(admins), email_sata_opted_in: Equal(trendsAiVersion) }
            })
        ).map((x) => x.email);

        if (optedInAdminEmailArray.length) {
            const [response] = await this.sendTrendsEmail({ date, toEmailArray: optedInAdminEmailArray, data });
            if (response.statusCode != 202) {
                errorList.push(...optedInAdminEmailArray);
            }
            finalCount += optedInAdminEmailArray.length;
        }

        // PAID USER EMAILS
        while (!totalCount || page * pageSize < totalCount) {
            try {
                const [paidUsersEmailArray, count] = await this.getAllPaidEmailArray(
                    trendsAiVersion,
                    { page, pageSize },
                    true
                );
                if (!totalCount) totalCount = count;
                page++;
                const emailsCount = paidUsersEmailArray.length;
                if (emailsCount === 0) continue;
                if (paidUsersEmailArray.length) {
                    const [response] = await this.sendTrendsEmail({
                        date,
                        toEmailArray: paidUsersEmailArray,
                        data
                    });
                    if (response.statusCode != 202) {
                        errorList.push(...paidUsersEmailArray);
                    }
                }
                finalCount += paidUsersEmailArray.length;
            } catch (error) {
                console.log('ERROR', error);
            }
        }
        return [finalCount, errorList];
    }

    async sendTrendsEmail(args: { date: string; toEmailArray: Array<string>; data: TrendsEmailData }) {
        const { date, toEmailArray, data } = args;
        const subject = `[${data.title_prefix}] TrendsAI Alert - ${date.replaceAll('-', '/')}`;
        console.log('TRENDS EMAIL SUBJECT', subject);
        return await this.sendDynamicTemplateEmail({
            to: toEmailArray,
            subject,
            templateId: TEMPLATE_IDS.AFTER_MARKET_TRENDS_EMAIL,
            templateName: 'market_close_daily_alerts_phase_2',
            dynamicTemplateData: data,
            asmGroupId: 28163
        });
    }

    async sendBlockEmail(args: { toEmailArray: Array<string> }) {
        const { toEmailArray } = args;
        return await this.sendDynamicTemplateEmail({
            to: toEmailArray,
            subject: 'Subscription Update',
            dynamicTemplateData: {},
            templateName: 'notify_block_users',
            templateId: TEMPLATE_IDS.BLOCK_USER_BY_REGION_EMAIL
        });
    }

    async sendTaxUpdateEmails(args: {
        toEmailArray: Array<string>;
        region: string;
        regionSymbol: string;
        taxRate: string;
    }) {
        const { toEmailArray, region, regionSymbol, taxRate } = args;
        return await this.sendDynamicTemplateEmail({
            to: toEmailArray,
            subject: 'Tax Update',
            templateName: 'tax_notify',
            dynamicTemplateData: { region, regionSymbol, taxRate },
            templateId: TEMPLATE_IDS.TAX_UPDATE_USER_BY_REGION_EMAIL
        });
    }

    async sendWelcomeEmail(toEmail: string): Promise<void> {
        await this.sendEmail({
            toEmail,
            subject: 'Welcome to TradeVision.io!',
            templateName: 'welcome'
        });
    }

    async getUnsubscribeStatuses(email: string) {
        try {
            const [response, body] = await sgClient.request({
                method: 'GET',
                url: `/v3/asm/suppressions/${email}`
            });
            if (response.statusCode === 200) {
                return body.suppressions;
            } else {
                throw new BadRequestException(`Failed to get unsubscribe statuses:${body}`);
            }
        } catch (e: any) {
            console.error(e.response.body);
            throw e;
        }
    }

    async addUserToMarketingEmail(email: string, groupId: number): Promise<void> {
        try {
            const [_response, _body] = await sgClient.request({
                method: 'POST',
                url: `/v3/asm/groups/${groupId}/suppressions`,
                body: {
                    recipient_emails: [email]
                }
            });
        } catch (e: any) {
            console.error(e.response.body);
            throw e;
        }
    }

    async addUserToList(email: string, first_name: string, last_name: string): Promise<number> {
        try {
            const data = {
                list_ids: ['8c124b96-7318-453c-8c7f-7ea9bff6d0c9'],
                contacts: [
                    {
                        email,
                        first_name,
                        last_name
                    }
                ]
            };
            const [_response, _body] = await sgClient.request({
                method: 'PUT',
                url: `/v3/marketing/contacts`,
                body: data
            });
            return _response.statusCode;
        } catch (e: any) {
            console.error(e.response.body);
            throw e;
        }
    }

    async deleteUserFromMarketingEmail(email: string, groupId: number): Promise<void> {
        try {
            const [_response, _body] = await sgClient.request({
                method: 'DELETE',
                url: `/v3/asm/groups/${groupId}/suppressions/${email}`
            });
        } catch (e: any) {
            console.error(e.response.body);
            throw e;
        }
    }

    async sendResetVerificationCodeEmail(toEmail: string, code: string, expires: number): Promise<void> {
        await this.sendEmail({
            toEmail,
            subject: 'Change email address verification code',
            templateName: 'reset-verfication-code',
            context: {
                code,
                expires: moment(expires).format('YYYY-MM-DD HH:mm:ss')
            }
        });
    }

    // async sendResetBoundLinkEmail(toEmail: string, token: string, expires: number) {
    //     await this.sendEmail({
    //         toEmail,
    //         subject: 'Confirm your new email address',
    //         templateName: 'reset-bound-link',
    //         context: {
    //             subject: 'Confirm your new email address',
    //             token: encodeURIComponent(token),
    //             host: getFrontEndHost(envConfig.nodeEnv),
    //             expires: moment(expires).format('YYYY-MM-DD HH:mm:ss')
    //         }
    //     });
    // }

    async sendConfirmEmailEmail(to: string, token: string) {
        await this.sendDynamicTemplateEmail({
            to,
            subject: 'Confirm your email address',
            templateId: TEMPLATE_IDS.CONFIRM_EMAIL,
            templateName: 'sign_up_confirm_email_phase_2',
            dynamicTemplateData: {
                confirmationLink: `${getFrontEndHost(envConfig.nodeEnv)}${
                    ClientRoutes.EMAIL_CONFIRM
                }?token=${encodeURIComponent(token)}`
            }
        });
    }

    async sendFindPasswordVerificationCodeEmail(toEmail: string, code: string, _expires: number): Promise<void> {
        await this.sendDynamicTemplateEmail({
            to: toEmail,
            subject: 'Reset Password Verification Code',
            templateName: 'reset_password_code_phase_2',
            templateId: TEMPLATE_IDS.RESET_PASSWORD,
            dynamicTemplateData: { code }
        });
    }

    async upsertContact(email: string, customFields?: SendgridUserFields | SendgridAffiliateField, transform = false) {
        try {
            if (customFields && transform) {
                delete (customFields as SendgridUserFields).email;
            }

            const fields =
                customFields && transform
                    ? this.transformSubscriptionData(customFields as SendgridUserFields)
                    : customFields;

            await sgClient.request({
                url: 'v3/marketing/contacts',
                method: 'PUT',
                body: {
                    contacts: [
                        {
                            email,
                            custom_fields: fields
                        }
                    ]
                }
            });
        } catch (error: any) {
            console.error('SendGrid: Upsert contact:', {
                event: 'upsert contact',
                data: email,
                error: error?.message
            });
        }
    }

    async upsertManyContacts(
        contacts: {
            email: string;
            custom_fields: TransformedSendgridUserFields;
        }[]
    ) {
        try {
            await sgClient.request({
                url: 'v3/marketing/contacts',
                method: 'PUT',
                body: {
                    contacts
                }
            });
        } catch (e: any) {
            console.log(e.response.body);
            throw e;
        }
    }

    async updateContactEmail(oldEmail: string, newEmail: string) {
        await this.deleteContact(oldEmail);
        await this.upsertContact(newEmail);
    }

    async validateEmail(email: string) {
        try {
            const [_response, body] = await sgEmailValidationClient.request({
                url: `/v3/validations/email`,
                method: 'POST',
                body: {
                    email
                }
            });
            return {
                verdict: (body.result?.verdict || undefined) as 'Valid' | 'Risky' | 'Invalid' | undefined
            };
        } catch (e: any) {
            console.log('Error while validating email', e);
            return {
                verdict: undefined
            };
        }
    }

    async deleteContact(email: string) {
        try {
            const [response, body] = await sgClient.request({
                url: `/v3/marketing/contacts/search/emails`,
                method: 'POST',
                body: {
                    emails: [email]
                }
            });
            if (response.statusCode !== 200) return null;
            const { id: contactId } = body.result[email].contact;
            const queryParams = {
                ids: `${contactId}`
            };
            await sgClient.request({
                url: `/v3/marketing/contacts`,
                method: 'DELETE',
                qs: queryParams
            });
        } catch (error) {
            console.error('Error in deleting SendGrid contact:', error);
            throw error;
        }
    }

    transformSubscriptionData(other: Omit<SendgridUserFields, 'email'>): TransformedSendgridUserFields {
        return {
            id: other.id,
            created: other.created ? other.created : '',
            expires_at: other.expires_at ? other.expires_at : '',
            status: other.status,
            sub_created_at: other.sub_created_at ? other.sub_created_at : '',
            sub_last_paid: other.sub_last_paid ? other.sub_last_paid : '',
            sub_last_updated: other.sub_last_updated ? other.sub_last_updated : '',
            subscription: other.subscription,
            prev_sub_cancelled: other.prev_sub_cancelled ? other.prev_sub_cancelled : '',
            did_prev_cancelled: other.did_prev_cancelled ? 'True' : 'False'
        };
    }
}
