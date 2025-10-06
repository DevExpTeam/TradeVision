import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { OneSignalService } from '@optionswatch/shared';
import { UserService } from '@optionswatch/shared';
import { createObjectCsvWriter } from 'csv-writer';
import fs from 'fs';
import Papa from 'papaparse';
import { TRANSFORM_PRODUCT_TO_GOAT_ACADEMY_FORMAT } from '@optionswatch/common';

const readCSVFile = async (filePath: string) => {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    return new Promise<any[]>((resolve, reject) => {
        Papa.parse(fileContent, {
            header: true,
            complete: (results) => resolve(results.data),
            error: (error) => reject(error)
        });
    });
};

function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const usersService = app.get<UserService>(UserService);
    const oneSignalService = app.get<OneSignalService>(OneSignalService);

    const command = process.argv[2];
    switch (command) {
        case 'run-one-signal-update-tag-script':
            const invalidCsvCsvData = [];
            const validCsvCsvData = [];
            const userCsvCsvData = [];
            let userWithNameCount = 0;
            let totalUpdatedUser = 0;

            const invalidCsvWriter = createObjectCsvWriter({
                path: '/Users/yaroslav/work/optionsWatch/main/apps/server/invalid_user_info.csv',
                header: [
                    { id: 'userId', title: 'USER_ID' },
                    { id: 'email', title: 'EMAIL' }
                ]
            });

            const validCsvWriter = createObjectCsvWriter({
                path: '/Users/yaroslav/work/optionsWatch/main/apps/server/valid_user_info.csv',
                header: [
                    { id: 'userId', title: 'USER_ID' },
                    { id: 'email', title: 'EMAIL' }
                ]
            });

            const userCsvWriter = createObjectCsvWriter({
                path: '/Users/yaroslav/work/optionsWatch/main/apps/server/user_info.csv',
                header: [
                    { id: 'userId', title: 'USER_ID' },
                    { id: 'email', title: 'EMAIL' },
                    { id: 'name', title: 'NAME' }
                ]
            });

            const users = await usersService.getAllUsersDays(8);
            console.log(`Total users: ${users.length}`);

            const batchSize = 10;
            let finalUpdatedUser = 0;

            for (let i = 0; i < users.length; i += batchSize) {
                const batch = users.slice(i, i + batchSize);
                console.log(`Processing batch ${i / batchSize + 1}`);

                try {
                    await delay(1500);

                    const batchResults = await Promise.all(
                        batch.map((user) => oneSignalService.getUserByExternalId(user.id))
                    );
                    await delay(1500);

                    const validUsers = batch
                        .map((user, index) => ({ user, result: batchResults[index] }))
                        .filter(({ result }) => !!result?.properties?.tags);

                    const inValidUsers = batch
                        .map((user, index) => ({ user, result: batchResults[index] }))
                        .filter(({ result }) => result === null);

                    const usersWithName = validUsers.filter(({ user }) => !!user.name);

                    userWithNameCount = userWithNameCount + usersWithName.length;

                    validUsers.forEach((data) => {
                        validCsvCsvData.push({
                            userId: data.user.id,
                            email: data.user.email
                        });
                    });

                    inValidUsers.forEach((data) => {
                        invalidCsvCsvData.push({
                            userId: data.user.id,
                            email: data.user.email
                        });
                    });

                    usersWithName.forEach((data) => {
                        userCsvCsvData.push({
                            userId: data.user.id,
                            email: data.user.email,
                            name: data.user.name
                        });
                    });

                    finalUpdatedUser += validUsers.length;

                    await Promise.all(
                        validUsers.map(({ user }) =>
                            oneSignalService.updateCustomTagField(user.id, { sub_last_paid: null })
                        )
                    );

                    await delay(1500);

                    await Promise.all(
                        validUsers.map(({ user }) =>
                            oneSignalService.updateNameByExternalId(user.id, user.name || 'none')
                        )
                    );

                    totalUpdatedUser = totalUpdatedUser + validUsers.length;

                    console.log(`Batch ${i / batchSize + 1} processed successfully.`);
                } catch (error) {
                    console.error(`Error processing batch ${i / batchSize + 1}:`, error);
                }
                console.log('totalUpdatedUser', totalUpdatedUser);
                console.log('preFinalUpdatedUser', finalUpdatedUser);
            }

            try {
                await validCsvWriter.writeRecords(validCsvCsvData);
                await invalidCsvWriter.writeRecords(invalidCsvCsvData);
                await userCsvWriter.writeRecords(userCsvCsvData);
                console.log('CSV file has been written successfully.');
            } catch (err) {
                console.error('Error writing CSV:', err);
            }

            console.log('finalUpdatedUser', finalUpdatedUser);
            console.log('userWithNameCount', userWithNameCount);

            process.exit(0);
            break;
        case 'run-one-signal-got-academy-validation-script':
            const addedUsersWriter = createObjectCsvWriter({
                path: '/Users/yaroslav/work/optionsWatch/main/apps/server/added_user_info.csv',
                header: [
                    { id: 'userId', title: 'USER_ID' },
                    { id: 'email', title: 'EMAIL' },
                    { id: 'name', title: 'Name' }
                ]
            });

            const updatedUsersWriter = createObjectCsvWriter({
                path: '/Users/yaroslav/work/optionsWatch/main/apps/server/updated_user_info.csv',
                header: [
                    { id: 'userId', title: 'USER_ID' },
                    { id: 'email', title: 'EMAIL' },
                    { id: 'name', title: 'Name' }
                ]
            });

            const addedUsersCsvData = [];
            const updatedUsersCsvData = [];

            const csvData = await readCSVFile(
                '/Users/yaroslav/work/optionsWatch/main/apps/server/studentslist_202502241502.csv'
            );
            const extractedData = csvData
                .map((user) => ({
                    name: user.name,
                    email: user.email
                }))
                .filter(({ email }) => !!email);

            const amountExistsUsers = [];
            const amountExistsUsersOneSignal = [];

            for (const { name, email } of extractedData) {
                const user = await usersService.getUserByEmail(email, ['subscriptions']);
                const userId = user?.id;
                if (userId) {
                    const userSubscriptions = user?.subscriptions;
                    amountExistsUsers.push({ email, name, userId });
                    await delay(1500);
                    const data = await oneSignalService.getUserByExternalId(userId);

                    await delay(1500);

                    if (data && user.subscriptions.length) {
                        const subscriptionData = await usersService.mapUserWithSubscriptionData(user as any);
                        await oneSignalService.updateUserByExternalId(
                            userId,
                            email,
                            name,
                            subscriptionData,
                            true,
                            true
                        );
                        updatedUsersCsvData.push({ email, name, userId });
                        amountExistsUsersOneSignal.push({ email, name, userId });
                    } else if (!data) {
                        const recentSubscription = userSubscriptions?.length
                            ? userSubscriptions.sort(
                                  (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                              )[0]
                            : null;
                        await oneSignalService.upsertUser(
                            userId,
                            email,
                            recentSubscription
                                ? recentSubscription
                                : {
                                      subscription: TRANSFORM_PRODUCT_TO_GOAT_ACADEMY_FORMAT.Default,
                                      created: 'none',
                                      sub_created_at: 'none',
                                      sub_last_updated: 'none',
                                      expires_at: 'none',
                                      status: 'none',
                                      prev_sub_cancelled: 'none',
                                      did_prev_cancelled: 'none'
                                  },
                            true,
                            name
                        );
                        addedUsersCsvData.push({ email, name, userId });
                    }

                    console.log('Amount', amountExistsUsers.length + amountExistsUsersOneSignal.length);
                }
            }

            await addedUsersWriter.writeRecords(addedUsersCsvData);
            await updatedUsersWriter.writeRecords(updatedUsersCsvData);

            console.log('finalAmount', amountExistsUsers.length);
            console.log('finalAmountOneSignal', amountExistsUsersOneSignal.length);

            process.exit(0);
            break;
        default:
            console.log('Command not found');
            process.exit(1);
    }
}

bootstrap();
