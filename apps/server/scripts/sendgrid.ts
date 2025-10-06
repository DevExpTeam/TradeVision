import { NestFactory } from '@nestjs/core';
import { SendgridUserFields } from '@optionswatch/entities';
import { config, MailService, UserService } from '@optionswatch/shared';
import sgClient from '@sendgrid/client';
import { createObjectCsvWriter } from 'csv-writer';
import fs, { createWriteStream } from 'fs';
import { get } from 'https';
import Papa from 'papaparse';
import { pipeline } from 'stream';
import { promisify } from 'util';
import zlib from 'zlib';
import { AppModule } from '../src/app.module';

const pipelineAsync = promisify(pipeline);

const envConfig = config();

async function initiateExport() {
    try {
        const requestPayload = {
            file_type: 'csv'
        };

        const [_, body] = await sgClient.request({
            url: '/v3/marketing/contacts/exports',
            method: 'POST',
            body: requestPayload
        });

        return body.id;
    } catch (error) {
        console.error('Error initiating export:', error);
    }
}

async function checkExportStatus(jobId: string) {
    try {
        const [_, body] = await sgClient.request({
            url: `/v3/marketing/contacts/exports/${jobId}`,
            method: 'GET'
        });

        if (body.status === 'ready') {
            const downloadUrl = body.urls[0];
            console.log('Export completed. Download URL:', downloadUrl);
            return downloadUrl;
        } else if (body.status === 'processing') {
            console.log('Export is still processing...');
            return null;
        } else {
            console.log('Export failed or encountered an issue.');
            return null;
        }
    } catch (error) {
        console.error('Error checking export status:', error);
        return null;
    }
}

async function downloadAndDecompressCSV(url: string, outputFilePath: string): Promise<void> {
    const file = createWriteStream(outputFilePath);

    return new Promise<void>((resolve, reject) => {
        get(url, function (response) {
            const gunzip = zlib.createGunzip();

            pipelineAsync(response, gunzip, file)
                .then(() => {
                    console.log('CSV file downloaded and decompressed.');
                    resolve();
                })
                .catch(reject);
        }).on('error', reject);
    });
}

async function readAndProcessCSV(filePath: string): Promise<any[]> {
    const fileContent = await promisify(fs.readFile)(filePath, 'utf8');

    return new Promise<any[]>((resolve, reject) => {
        Papa.parse(fileContent, {
            header: true,
            complete: function (results) {
                console.log(`Parsed ${results.data.length} contacts.`);
                resolve(results.data);
            },
            error: function (error) {
                console.error('Error parsing CSV file:', error);
                reject(error);
            }
        });
    });
}

async function processContactsInBatches(contacts: any[], batchSize: number, usersService: any) {
    let totalUsers = 0;
    let totalUpdated = 0;
    const statusChangeCounts: Record<string, number> = {};
    const updatesLog: any[] = [];

    const csvWriter = createObjectCsvWriter({
        path: 'updates_log.csv',
        header: [
            { id: 'email', title: 'EMAIL' },
            { id: 'previousStatus', title: 'PREVIOUS STATUS' },
            { id: 'newStatus', title: 'NEW STATUS' }
        ]
    });

    for (let i = 0; i < contacts.length; i += batchSize) {
        const batch = contacts.slice(i, i + batchSize);

        const updateRequests = await Promise.all(
            batch.map(async (contact) => {
                const email = contact.EMAIL;

                try {
                    const userInfo = await usersService.getUserByEmail(email, ['subscriptions']);
                    let latestSubscriptionStatus = '';

                    if (userInfo?.subscriptions) {
                        const latestSubscription = userInfo.subscriptions?.sort(
                            (a, b) => b.expires_at - a.expires_at
                        )[0];
                        latestSubscriptionStatus = latestSubscription ? latestSubscription.status : '';
                    }

                    if (contact.status !== latestSubscriptionStatus) {
                        if (!statusChangeCounts[latestSubscriptionStatus]) {
                            statusChangeCounts[latestSubscriptionStatus] = 0;
                        }
                        statusChangeCounts[latestSubscriptionStatus] += 1;

                        updatesLog.push({
                            email: email,
                            previousStatus: contact.status || '',
                            newStatus: latestSubscriptionStatus || ''
                        });

                        return {
                            email: email,
                            statusFromCSV: contact.status,
                            latestSubscriptionStatus: latestSubscriptionStatus || ''
                        };
                    } else {
                        console.log(`No update needed for ${email}`);
                        return null;
                    }
                } catch (error) {
                    console.error(`Error fetching user info for ${email}:`, error);
                    return null;
                }
            })
        );

        const finalRes = updateRequests.filter((dta) => !!dta);

        const updatesToApply = updateRequests.filter((data) => !!data);

        totalUsers += batch.length;
        totalUpdated += updatesToApply.length;

        if (updatesToApply.length > 0) {
            try {
                const updateContacts = updatesToApply.map((update) => ({
                    email: update.email,
                    custom_fields: {
                        e15_T: update.latestSubscriptionStatus
                    }
                }));

                const data = {
                    contacts: updateContacts
                };

                await sgClient.request({
                    url: '/v3/marketing/contacts',
                    method: 'PUT',
                    body: data
                });

                console.log(`Batch updated successfully with ${updatesToApply.length} contacts.`);
            } catch (updateError) {
                console.error('Error updating contacts:', updateError);
            }
        } else {
            console.log(`No updates needed for batch ${i / batchSize + 1}`);
        }
        console.log('updateRequests', finalRes);
    }

    if (updatesLog.length > 0) {
        await csvWriter
            .writeRecords(updatesLog)
            .then(() => console.log('Updates log written to updates_log.csv'))
            .catch((err) => console.error('Error writing updates log:', err));
    }

    console.log(`----------------------------------`);
    console.log(`Processing batch users totalUsers`, totalUsers);
    console.log(`Processing batch users totalUpdated`, totalUpdated);
    console.log(`statusChangeCounts`, statusChangeCounts);
    console.log(`----------------------------------`);
}

async function updateTheField(contacts: any[], batchSize: number, fieldId: string, value: string) {
    let totalUsers = 0;

    for (let i = 0; i < contacts.length; i += batchSize) {
        const batch = contacts.slice(i, i + batchSize);
        totalUsers += batch.length;

        console.log('totalUsers', totalUsers);

        try {
            const updateContacts = batch.map((update) => ({
                email: update.EMAIL,
                custom_fields: {
                    [fieldId]: value
                }
            }));

            const data = {
                contacts: updateContacts.filter((contact) => !!contact.email)
            };

            await sgClient.request({
                url: '/v3/marketing/contacts',
                method: 'PUT',
                body: data
            });
        } catch (updateError) {
            console.error('Error updating contacts:', updateError);
        }
    }
}

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const command = process.argv[2];
    sgClient.setApiKey(envConfig.sendGridApiKey);
    const usersService = app.get<UserService>(UserService);
    switch (command) {
        case 'update-sendgrid':
            const userService = app.get<UserService>(UserService);
            const mailService = app.get<MailService>(MailService);
            // Get users not imported to sendgrid
            // const users = await userService.getAllUsersWithSubs();
            const users = await userService.getAllUsersWithSubs();
            console.log(`Total users to import: ${users.length}`);

            const usersSubscriptionInfos: SendgridUserFields[] = users.map(
                userService.mapUserWithSubscriptionData.bind(userService)
            );
            console.log('Fetched users subscription data');

            const upsertData = usersSubscriptionInfos.map((u) => ({
                email: u.email,
                custom_fields: mailService.transformSubscriptionData(u)
            }));

            console.log('Created upsert data');

            await mailService.upsertManyContacts(upsertData);
            console.log('Called sendgrid API');

            process.exit(0);
            break;
        // eslint-disable-next-line no-fallthrough
        case 'update-users-sendgrid':
            try {
                const jobId = await initiateExport();

                if (!jobId) {
                    console.error('Failed to initiate export.');
                    return;
                }

                let downloadUrl = null;
                while (!downloadUrl) {
                    downloadUrl = await checkExportStatus(jobId);

                    if (!downloadUrl) {
                        await new Promise((resolve) => setTimeout(resolve, 10000));
                    }
                }

                await downloadAndDecompressCSV(downloadUrl, 'contacts.csv');

                const contacts = await readAndProcessCSV('contacts.csv');

                await processContactsInBatches(contacts, 100, usersService);
            } catch (error) {
                console.error('Error exporting contacts:', error);
            } finally {
                process.exit(0);
            }
            break;
        case 'update-field-sendgrid':
            try {
                const jobId = await initiateExport();

                if (!jobId) {
                    console.error('Failed to initiate export.');
                    return;
                }

                let downloadUrl = null;
                while (!downloadUrl) {
                    downloadUrl = await checkExportStatus(jobId);

                    if (!downloadUrl) {
                        await new Promise((resolve) => setTimeout(resolve, 10000));
                    }
                }

                await downloadAndDecompressCSV(downloadUrl, 'contacts.csv');

                const contacts = await readAndProcessCSV('contacts.csv');

                await updateTheField(contacts, 100, 'e21_T', 'false');
            } catch (error) {
                console.error('Error exporting contacts:', error);
            } finally {
                process.exit(0);
            }
        // eslint-disable-next-line no-fallthrough
        default:
            console.log('Command not found');
            process.exit(1);
    }
}

bootstrap();
