import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as process from 'node:process';
import { SendgridUserFields } from '@optionswatch/entities';
import { GOAT_ACADEMY_SUBSCRIPTIONS, TRANSFORM_PRODUCT_TO_GOAT_ACADEMY_FORMAT } from '@optionswatch/common';

@Injectable()
export class OneSignalService {
    private readonly appId: string;
    private readonly apiKey: string;
    private readonly baseUrl: string;

    constructor() {
        this.appId = process.env.ONESIGNAL_APP_ID;
        this.apiKey = process.env.ONESIGNAL_REST_API_KEY;
        this.baseUrl = `https://api.onesignal.com`;
    }

    async deleteUserByExternalId(externalId: string): Promise<boolean> {
        try {
            const user = await this.getUserByExternalId(externalId);
            if (!user) return;

            await axios.delete(`${this.baseUrl}/apps/${this.appId}/users/by/external_id/${externalId}`, {
                headers: this.getHeaders()
            });
            return true;
        } catch (error: any) {
            console.error('OneSignal: Delete user:', {
                event: 'delete contact',
                data: externalId,
                error: error?.message
            });
            return false;
        }
    }

    async upsertUser(
        userId: string,
        email: string,
        customFields?: Record<string, any>,
        isGoatAcademy?: boolean,
        name?: string
    ) {
        try {
            const tags = customFields ? this.transformSubscriptionData(customFields) : {};

            if (isGoatAcademy) {
                tags.subscription =
                    TRANSFORM_PRODUCT_TO_GOAT_ACADEMY_FORMAT[tags?.subscription] ||
                    TRANSFORM_PRODUCT_TO_GOAT_ACADEMY_FORMAT.Default;
            }

            const userPayload = {
                identity: {
                    external_id: userId,
                    mixpanel_id: userId
                },
                properties: { tags: { ...tags, name: name ? name : 'none' } },
                subscriptions: [
                    {
                        type: 'Email',
                        token: email,
                        enabled: true
                    }
                ]
            };

            await axios.post(`${this.baseUrl}/apps/${this.appId}/users`, userPayload, { headers: this.getHeaders() });
        } catch (error: any) {
            console.error('OneSignal: Error during upsert:', {
                event: 'upsert contact',
                data: userId,
                error: error?.message
            });
        }
    }

    async unsubscribeUserByExternalId(externalId: string, email: string, emailOptIn: boolean): Promise<any> {
        try {
            const user = await this.getUserByExternalId(externalId);
            if (!user?.subscriptions?.length) {
                console.log(`No active subscription found for user: ${externalId}`);
                return null;
            }

            const subscriptionId = user.subscriptions[0].id;

            const response = await axios.patch(
                `${this.baseUrl}/apps/${this.appId}/subscriptions/${subscriptionId}`,
                {
                    subscription: {
                        enabled: emailOptIn,
                        token: email
                    }
                },
                { headers: this.getHeaders() }
            );

            return response?.data;
        } catch (error: any) {
            console.error('OneSignal: Error during unsubscribe:', {
                event: 'unsubscribe contact',
                data: externalId,
                error: `Error unsubscribing OneSignal user ${externalId}: ${error.response?.data || error?.message}`
            });
        }
    }

    async updateCustomTagField(externalId: string, tags: Record<string, string>): Promise<any> {
        try {
            const user = await this.getUserByExternalId(externalId);
            if (!user) return;

            const userPayload = {
                properties: { tags: { ...tags } }
            };

            const response = await axios.patch(
                `${this.baseUrl}/apps/${this.appId}/users/by/external_id/${externalId}`,
                userPayload,
                { headers: this.getHeaders() }
            );
            return response?.data;
        } catch (error: any) {
            console.error('OneSignal: updating OneSignal user:', {
                event: 'update contact',
                data: externalId,
                error: `Error updating OneSignal user ${externalId}: ${
                    JSON.stringify(error.response?.data) || error?.message
                }`
            });
        }
    }

    async updateNameByExternalId(externalId: string, name: string): Promise<any> {
        try {
            const user = await this.getUserByExternalId(externalId);
            if (!user) return;

            const userPayload = {
                properties: { tags: { name } }
            };

            const response = await axios.patch(
                `${this.baseUrl}/apps/${this.appId}/users/by/external_id/${externalId}`,
                userPayload,
                { headers: this.getHeaders() }
            );
            return response?.data;
        } catch (error: any) {
            console.error('OneSignal: updating OneSignal user:', {
                event: 'update contact',
                data: externalId,
                error: `Error updating OneSignal user ${externalId}: ${
                    JSON.stringify(error.response?.data) || error?.message
                }`
            });
        }
    }

    async updateUserByExternalId(
        externalId: string,
        email: string,
        name: string,
        updateData: SendgridUserFields,
        emailOptIn = true,
        isGoatAcademy = false
    ): Promise<any> {
        try {
            let response;

            const oneSignalUser = await this.getUserByExternalId(externalId);
            if (!oneSignalUser) return;

            const oneSignalUserSubscriptionData = oneSignalUser?.properties?.tags?.subscription;

            if (
                (oneSignalUserSubscriptionData && GOAT_ACADEMY_SUBSCRIPTIONS.includes(oneSignalUserSubscriptionData)) ||
                isGoatAcademy
            ) {
                updateData.subscription = TRANSFORM_PRODUCT_TO_GOAT_ACADEMY_FORMAT[updateData.subscription];
            }

            if (updateData) {
                delete (updateData as SendgridUserFields)?.id;
                delete (updateData as SendgridUserFields)?.email;
                delete (updateData as SendgridUserFields)?.sub_last_paid;

                const userPayload = {
                    properties: { tags: { ...updateData, name } },
                    subscriptions: [
                        {
                            type: 'Email',
                            token: email,
                            enabled: updateData?.status !== 'canceled'
                        }
                    ]
                };

                response = await axios.patch(
                    `${this.baseUrl}/apps/${this.appId}/users/by/external_id/${externalId}`,
                    userPayload,
                    { headers: this.getHeaders() }
                );
            } else {
                await this.unsubscribeUserByExternalId(externalId, email, emailOptIn);
            }
            return response?.data;
        } catch (error: any) {
            console.error('OneSignal: updating OneSignal user:', {
                event: 'update contact',
                data: externalId,
                error: `Error updating OneSignal user ${externalId}: ${error.response?.data || error?.message}`
            });
        }
    }

    async getUserByExternalId(externalId: string): Promise<any> {
        try {
            const response = await axios.get(`${this.baseUrl}/apps/${this.appId}/users/by/external_id/${externalId}`, {
                headers: this.getHeaders()
            });
            return response.data;
        } catch (error: any) {
            console.error('OneSignal: Error fetching user:', {
                event: 'fetch contact',
                data: externalId,
                error: `Error fetching OneSignal user ${externalId}: ${error.response?.data || error?.message}`
            });
            return null;
        }
    }

    private getHeaders() {
        return {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
        };
    }

    private transformSubscriptionData(fields: Record<string, any>): Record<string, any> {
        return {
            subscription: fields.subscription || 'none',
            created: fields.created || 'none',
            sub_created_at: fields.sub_created_at || 'none',
            sub_last_updated: fields.sub_last_updated || 'none',
            expires_at: fields.expires_at || 'none',
            status: fields.status || 'none',
            prev_sub_cancelled: fields.prev_sub_cancelled || 'none',
            did_prev_cancelled: fields.did_prev_cancelled ? 'True' : 'False',
            fb_id: fields.fb_id || 'none'
        };
    }
}
