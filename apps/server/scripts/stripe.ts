import { NestFactory } from '@nestjs/core';
import { l, LogType, SubscriptionStatus } from '@optionswatch/common';
import { AppModule } from '../src/app.module';
import { config, MailService } from '@optionswatch/shared';
import { UserService } from '@optionswatch/shared';
import { StripeService } from '@optionswatch/shared';
import { createObjectCsvWriter } from 'csv-writer';
import Stripe from 'stripe';
import fs from 'fs';
import Papa from 'papaparse';

import { vatRates } from '@optionswatch/common';

const envConfig = config();

const notAllowedCountries = ['AE', 'VN', 'CL', 'TR', 'HR', 'MX', 'KZ', 'BH', 'KE', 'SA', 'CO'];

const readCSVFile = async (filePath: string) => {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    return new Promise((resolve, reject) => {
        Papa.parse(fileContent, {
            header: true,
            complete: (results) => resolve(results.data),
            error: (error) => reject(error)
        });
    });
};

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const stripe = new Stripe(envConfig.stripeSecretKey as string, {
        apiVersion: '2022-11-15'
    });
    const usersService = app.get<UserService>(UserService);
    const stripeService = app.get<StripeService>(StripeService);
    const mailService = app.get<MailService>(MailService);
    const users = await usersService.getUsersWithSubscriptionExist();

    const command = process.argv[2];
    switch (command) {
        case 'download-churned-users':
            const startTimestamp = Math.floor(new Date('2024-09-08').getTime() / 1000);
            const endTimestamp = Math.floor(new Date('2024-09-15').getTime() / 1000);

            let hasMoreCurrent = true;
            let startingAfterCurrent: string | undefined = undefined;
            const records = [];

            while (hasMoreCurrent) {
                const response = await stripe.subscriptions.list({
                    limit: 100,
                    status: 'canceled',
                    created: { gte: startTimestamp, lte: endTimestamp },
                    expand: ['data'],
                    starting_after: startingAfterCurrent
                });

                for (const subscription of response.data) {
                    const customer = subscription.customer as Stripe.Customer | Stripe.DeletedCustomer | string;
                    let email = 'No email available';

                    if (typeof customer !== 'string' && 'email' in customer) {
                        email = customer.email ?? 'No email available';
                    }

                    records.push({
                        email: email,
                        id: subscription.id,
                        canceled_at: new Date(subscription.canceled_at * 1000)
                            .toISOString()
                            .replace('T', ' ')
                            .substring(0, 19)
                    });
                }

                hasMoreCurrent = response.has_more;
                startingAfterCurrent = response.data[response.data.length - 1]?.id;
            }

            const csvWriterCurrent = createObjectCsvWriter({
                path: 'churned_users_2024-09-08_to_2024-09-15.csv',
                header: [
                    { id: 'email', title: 'EMAIL' },
                    { id: 'id', title: 'SUBSCRIPTION ID' },
                    { id: 'canceled_at', title: 'CANCELED AT' }
                ]
            });

            await csvWriterCurrent
                .writeRecords(records)
                .then(() => {
                    console.log('CSV file has been written successfully.');
                })
                .catch((err) => {
                    console.error('Error writing CSV:', err);
                });

            break;
        case 'block-stripe-subscriptions':
            try {
                const filePath = 'use your filePath';
                const data = (await readCSVFile(filePath)) as any;
                const emails = data.map((person) => person.EMAIL).filter((email) => email);

                for (const person of data) {
                    if (!person.EMAIL) {
                        continue;
                    }

                    const customers = await stripe.customers.list({
                        email: person.EMAIL,
                        limit: 1
                    });

                    if (customers.data.length) {
                        const customerId = customers.data[0].id;
                        console.log('Processing customerId:', customerId);

                        const subscriptions = await stripe.subscriptions.list({
                            customer: customerId,
                            status: 'active',
                            expand: ['data']
                        });

                        const trialingSubscriptions = await stripe.subscriptions.list({
                            customer: customerId,
                            status: 'trialing',
                            expand: ['data']
                        });

                        const allRelevantSubscriptions = [...subscriptions.data, ...trialingSubscriptions.data];
                        for (const subscription of allRelevantSubscriptions) {
                            if (subscription.schedule) {
                                try {
                                    const schedule = await stripe.subscriptionSchedules.retrieve(
                                        subscription.schedule as string
                                    );
                                    await stripe.subscriptionSchedules.update(schedule.id, {
                                        end_behavior: 'cancel'
                                    });
                                    console.log(
                                        `Subscription schedule ${schedule.id} for ${person.EMAIL} updated to cancel at period end.`
                                    );
                                } catch (error: any) {
                                    console.error(
                                        `Failed to update subscription schedule for ${person.EMAIL}: ${error.message}`
                                    );
                                }
                            } else {
                                try {
                                    await stripe.subscriptions.update(subscription.id, { cancel_at_period_end: true });
                                    console.log(
                                        `Subscription ${subscription.id} for ${person.EMAIL} will be canceled at period end.`
                                    );
                                } catch (error: any) {
                                    console.error(
                                        `Failed to update subscription for ${person.EMAIL}: ${error.message}`
                                    );
                                }
                            }
                        }
                    } else {
                        console.log(`No customer found with the email: ${person.EMAIL}`);
                    }
                }
                await mailService.sendBlockEmail({ toEmailArray: [...emails, 'yarbond2401@gmail.com'] });
            } catch (error) {
                console.error('Error occurred:', error);
            } finally {
                console.log('Exiting the process.');
                process.exit(0);
            }
            break;
        case 'tax-info':
            let moreCustomersToFetch = true;
            let lastCustomerId: string | undefined = undefined;
            const taxCsvData = [];
            let amountUsers = 0;

            const taxCsvWriter = createObjectCsvWriter({
                path: '/Users/yaroslav/work/optionsWatch/main/apps/server/tax_info.csv',
                header: [
                    { id: 'country', title: 'COUNTRY' },
                    { id: 'customerId', title: 'CUSTOMER_ID' },
                    { id: 'invoiceId', title: 'INVOICE_ID' },
                    { id: 'amountExcludingTax', title: 'AMOUNT_EXCLUDING_TAX' },
                    { id: 'taxAmount', title: 'TAX_AMOUNT' },
                    { id: 'totalAmount', title: 'TOTAL_AMOUNT' },
                    { id: 'taxApplied', title: 'TAX_APPLIED' }
                ]
            });

            const currentDate = new Date();
            const currentDayOfWeek = currentDate.getDay();

            const startOfWeek = new Date(currentDate);
            startOfWeek.setDate(currentDate.getDate() - currentDayOfWeek + (currentDayOfWeek === 0 ? -6 : 1));
            startOfWeek.setHours(0, 0, 0, 0);

            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate() + 6);
            endOfWeek.setHours(23, 59, 59, 999);

            const startDate = Math.floor(startOfWeek.getTime() / 1000);
            const endDate = Math.floor(endOfWeek.getTime() / 1000);

            let totalInvoices = 0;
            let invoicesWithTax = 0;
            let customerAmount = 0;
            let amountWithTaxes = 0;
            let amountWithoutTaxes = 0;
            let totalAmountTaxes = 0;

            while (moreCustomersToFetch) {
                const options: Stripe.CustomerListParams = {
                    limit: 100,
                    expand: ['data.subscriptions']
                };

                amountUsers += 100;

                console.log('Amount of users', amountUsers);

                customerAmount++;

                if (lastCustomerId) {
                    options.starting_after = lastCustomerId;
                }

                l(LogType.STRIPE, `Fetching batch of customers, batch number: ${customerAmount}`);

                let response;
                try {
                    response = await stripe.customers.list(options);
                } catch (err) {
                    l(LogType.STRIPE, `Error fetching customers: ${err}`);
                    continue;
                }

                await Promise.all(
                    response.data.map(async (customer) => {
                        try {
                            const invoices = await stripe.invoices.list({
                                customer: customer.id,
                                limit: 100,
                                created: {
                                    gte: startDate,
                                    lte: endDate
                                }
                            });

                            invoices.data.forEach((invoice) => {
                                const countryCode = customer.address?.country;

                                if (vatRates[countryCode]) {
                                    if (invoice.total === 0) {
                                        return; // Skip free trial invoices
                                    }

                                    totalInvoices++;

                                    const hasTaxApplied =
                                        invoice.lines.data.some((line) => line.description === 'Tax') || invoice.tax;
                                    const totalAmountExcludingTax = invoice.total_excluding_tax;
                                    const vatRate = vatRates[countryCode].tax;
                                    const taxThatShouldHaveBeenPaid = (totalAmountExcludingTax * vatRate) / 100;

                                    if (hasTaxApplied) {
                                        amountWithTaxes += taxThatShouldHaveBeenPaid;
                                        invoicesWithTax++;
                                    } else {
                                        amountWithoutTaxes += taxThatShouldHaveBeenPaid;
                                    }
                                    totalAmountTaxes += taxThatShouldHaveBeenPaid;

                                    taxCsvData.push({
                                        country: vatRates[countryCode].name,
                                        customerId: customer.id,
                                        invoiceId: invoice.id,
                                        amountExcludingTax: (totalAmountExcludingTax / 100).toFixed(2),
                                        taxAmount: (taxThatShouldHaveBeenPaid / 100).toFixed(2),
                                        totalAmount:
                                            (totalAmountExcludingTax / 100).toFixed(2) +
                                            (taxThatShouldHaveBeenPaid / 100).toFixed(2),
                                        taxApplied: hasTaxApplied ? 'Yes' : 'No'
                                    });
                                }
                            });
                        } catch (err) {
                            l(LogType.STRIPE, `Error fetching invoices for customer ${customer.id}: ${err}`);
                        }
                    })
                );

                if (customerAmount >= 2000) {
                    moreCustomersToFetch = false;
                } else {
                    moreCustomersToFetch = response.has_more;
                }
                lastCustomerId = response.data.length ? response.data[response.data.length - 1].id : null;
            }

            const percentageWithTax = (invoicesWithTax / totalInvoices) * 100;
            const percentageWithoutTax = 100 - percentageWithTax;

            l(LogType.STRIPE, `Total Invoices: ${totalInvoices}`);
            l(LogType.STRIPE, `Invoices with Tax: ${invoicesWithTax}`);
            l(LogType.STRIPE, `Percentage with Tax: ${percentageWithTax.toFixed(2)}%`);
            l(LogType.STRIPE, `Percentage without Tax: ${percentageWithoutTax.toFixed(2)}%`);
            l(LogType.STRIPE, `Amount Payed Taxes: ${(amountWithTaxes / 100).toFixed(2)}`);
            l(LogType.STRIPE, `Amount Not Payed Taxes: ${(amountWithoutTaxes / 100).toFixed(2)}`);
            l(LogType.STRIPE, `Total Amount Taxes: ${(totalAmountTaxes / 100).toFixed(2)}`);

            if (taxCsvData.length > 0) {
                await taxCsvWriter
                    .writeRecords(taxCsvData)
                    .then(() => {
                        console.log('Invoice summary CSV file was written successfully');
                    })
                    .catch((err) => {
                        console.error('Error writing invoice summary CSV file', err);
                    });
            }
            process.exit(0);
            break;
        case 'get-stripe-customers-count-by-region':
            let hasMore = true;
            let startingAfter: string | undefined = undefined;
            let customers = [];
            const allSubscriptions = {};
            while (hasMore) {
                const options: Stripe.CustomerListParams = {
                    limit: 100, // Stripe allows up to 100 customers per request
                    expand: ['data.subscriptions']
                };

                if (startingAfter) {
                    options.starting_after = startingAfter;
                }
                let response;
                try {
                    response = await stripe.customers.list(options);
                    console.log('customers', customers.length);
                } catch (err) {
                    console.log('err', err);
                }

                customers = customers.concat(response.data);
                response.data.forEach((customer) => {
                    allSubscriptions[customer.id] = customer.subscriptions?.data.map((sub) => {
                        return { type: sub.plan.product, status: sub.status }; // Assuming plan.product gives us the type of subscription
                    });
                });
                hasMore = response.has_more;
                startingAfter = response.data.length ? response.data[response.data.length - 1].id : null;
            }

            const customersByRegion = customers.reduce((acc, customer) => {
                console.log('customer', customer);
                const region = customer.address?.country || 'Unknown';
                const email = customer.email || 'No email provided';
                const name = customer.name || 'No name provided';
                const subscriptions =
                    allSubscriptions[customer.id]?.map((sub) => `${sub.type} (${sub.status})`).join(', ') ||
                    'No subscriptions';

                if (!acc[region]) {
                    acc[region] = [];
                }
                acc[region].push({ email, name, subscriptions });

                return acc;
            }, {});

            const csvWriter = createObjectCsvWriter({
                path: '/Users/yaroslav/work/optionsWatch/main/apps/server/customers_by_region.csv',
                header: [
                    { id: 'region', title: 'REGION' },
                    { id: 'email', title: 'EMAIL' },
                    { id: 'name', title: 'NAME' },
                    { id: 'subscriptions', title: 'SUBSCRIPTIONS' }
                ]
            });

            const csvData = [];
            notAllowedCountries.forEach((country) => {
                if (customersByRegion[country]) {
                    customersByRegion[country].forEach((item) => {
                        csvData.push({
                            region: country,
                            email: item.email,
                            name: item.name,
                            subscriptions: item.subscriptions
                        });
                    });
                }
            });

            if (csvData.length > 0) {
                await csvWriter
                    .writeRecords(csvData)
                    .then(() => {
                        console.log('CSV file for selected countries was written successfully');
                    })
                    .catch((err) => {
                        console.error('Error writing CSV file for selected countries', err);
                    });
            } else {
                console.log('No customers found in selected countries');
            }

            process.exit(0);
            break;
        case 'get-stripe-customers-count-by-region-sub':
            const upcomingDays = 1;
            const now = Math.floor(Date.now() / 1000);
            const upcomingTimestamp = now + upcomingDays * 86400;
            let hasCurrentMore = true;
            let startingCurrentAfter: string | undefined = undefined;
            let currentcustomers = [];
            const allCurrentSubscriptions = {};
            while (hasCurrentMore) {
                const options: Stripe.CustomerListParams = {
                    limit: 100, // Stripe allows up to 100 customers per request
                    expand: ['data.subscriptions']
                };

                if (startingCurrentAfter) {
                    options.starting_after = startingCurrentAfter;
                }
                let response;
                try {
                    response = await stripe.customers.list(options);
                } catch (err) {
                    console.log('Error:', err);
                    break; // Exit the loop on error
                }

                currentcustomers = currentcustomers.concat(
                    response.data.filter((customer) =>
                        customer.subscriptions?.data.some(
                            (sub) =>
                                ['trialing', 'active'].includes(sub.status) &&
                                sub.current_period_end <= upcomingTimestamp &&
                                sub.current_period_end > now
                        )
                    )
                );

                for (const customer of response.data) {
                    allCurrentSubscriptions[customer.id] = await Promise.all(
                        customer.subscriptions?.data
                            .filter((sub) => ['trialing', 'active'].includes(sub.status))
                            .map(async (sub) => {
                                try {
                                    console.log('sub', sub);
                                    const amount = sub.plan.amount;
                                    if (!amount) throw new Error('Amount is missing');

                                    const taxAmount = (amount / 100) * 0.2;

                                    return {
                                        type: sub.plan.product,
                                        status: sub.status,
                                        price: amount / 100,
                                        currency: sub.plan.currency.toUpperCase(),
                                        taxAmount: taxAmount.toFixed(2)
                                    };
                                } catch (error) {
                                    console.error('Error fetching price details:', error);
                                    return null;
                                }
                            })
                    );
                }

                console.log('currentcustomers', currentcustomers.length);

                hasCurrentMore = response.has_more;
                startingCurrentAfter = response.data.length ? response.data[response.data.length - 1].id : null;
            }

            const customersCurrentByRegion = currentcustomers.reduce((acc, customer) => {
                const region = customer.address?.country || 'Unknown';
                const email = customer.email || 'No email provided';
                const name = customer.name || 'No name provided';
                const subscriptions = allCurrentSubscriptions[customer.id].map((sub) => {
                    return {
                        type: sub.type,
                        status: sub.status,
                        price: sub.price,
                        taxAmount: sub.taxAmount
                    };
                });

                const subscriptionsJson = JSON.stringify(subscriptions);

                if (!acc[region]) {
                    acc[region] = [];
                }
                acc[region].push({ email, name, subscriptions: subscriptionsJson || 'No subscriptions' });

                return acc;
            }, {});

            const csvCurrentWriter = createObjectCsvWriter({
                path: '/Users/yaroslav/work/optionsWatch/main/apps/server/customers_by_region.csv',
                header: [
                    { id: 'region', title: 'REGION' },
                    { id: 'email', title: 'EMAIL' },
                    { id: 'name', title: 'NAME' },
                    { id: 'subscriptions', title: 'SUBSCRIPTIONS' }
                ]
            });

            const targetRegions = ['GB'];
            const csvCurrentData = [];
            targetRegions.forEach((region) => {
                if (customersCurrentByRegion[region]) {
                    customersCurrentByRegion[region].forEach((item) => {
                        csvCurrentData.push({
                            region: region,
                            email: item.email,
                            name: item.name,
                            subscriptions: item.subscriptions
                        });
                    });
                }
            });

            if (csvCurrentData.length > 0) {
                await csvCurrentWriter
                    .writeRecords(csvCurrentData)
                    .then(() => {
                        console.log('CSV file for selected regions was written successfully');
                    })
                    .catch((err) => {
                        console.error('Error writing CSV file for selected regions', err);
                    });
            } else {
                console.log('No customers found in selected regions');
            }

            process.exit(0);
            break;
        case 'notify-tax-changes':
            try {
                const filePath = 'customers_by_region.csv';
                const data = (await readCSVFile(filePath)) as any;
                const emails = data.map((person) => person.EMAIL).filter((email) => email);

                console.log('emails', emails);

                await mailService.sendTaxUpdateEmails({
                    toEmailArray: ['yarbond2401@gmail.com', 'jeffrey.tang09@gmail.com'],
                    region: 'United Kingdom',
                    regionSymbol: 'UK',
                    taxRate: '20%'
                });
            } catch (error) {
                console.error('Error occurred:', error);
            } finally {
                console.log('Exiting the process.');
                process.exit(0);
            }
            break;
        case 'update-stripe-subscriptions':
            console.log(`Total users: ${users.length}`);

            for (const user of users) {
                const { subscriptions } = await usersService.getUser(user.id);
                for (const subscription of subscriptions) {
                    console.log(`${user.email} - ${subscriptions.length}`);

                    if (subscription.id.includes('_sched_')) continue;
                    if (subscription.id === 'admin') continue;
                    const stripeSub = await stripe.subscriptions.retrieve(subscription.id);

                    if (subscription.status !== stripeSub.status) {
                        const isCancelledIssue =
                            subscription.status === SubscriptionStatus.ACTIVE &&
                            stripeSub.status === SubscriptionStatus.CANCELED;

                        const isFailedissue =
                            (subscription.status === SubscriptionStatus.ACTIVE &&
                                stripeSub.status === (SubscriptionStatus.FAILED as string)) ||
                            (subscription.status === SubscriptionStatus.FAILED &&
                                stripeSub.status === (SubscriptionStatus.ACTIVE as string));

                        const isToBeCanceledIssue =
                            subscription.status === SubscriptionStatus.TO_BE_CANCELED &&
                            stripeSub.status === SubscriptionStatus.CANCELED;

                        const isFailedCancelledIssue =
                            subscription.status === SubscriptionStatus.FAILED &&
                            stripeSub.status === SubscriptionStatus.CANCELED;

                        const isActivePastDueIssue =
                            subscription.status === SubscriptionStatus.ACTIVE && stripeSub.status === 'past_due';
                        const trailing =
                            subscription.status === SubscriptionStatus.TRIALING &&
                            stripeSub.status === SubscriptionStatus.ACTIVE;
                        const trailingPastDue =
                            subscription.status === SubscriptionStatus.TRIALING && stripeSub.status === 'past_due';

                        const isFailedPastDue =
                            subscription.status === SubscriptionStatus.FAILED && stripeSub.status === 'past_due';
                        const toBeCancelledActive =
                            subscription.status === SubscriptionStatus.TO_BE_CANCELED &&
                            stripeSub.status === SubscriptionStatus.ACTIVE;
                        const toBeCancelledTrailing =
                            subscription.status === SubscriptionStatus.TO_BE_CANCELED &&
                            stripeSub.status === SubscriptionStatus.TRIALING;
                        const toBeCancelledPastDue =
                            subscription.status === SubscriptionStatus.TO_BE_CANCELED &&
                            stripeSub.status === 'past_due';

                        if (isFailedPastDue || toBeCancelledActive || toBeCancelledTrailing || toBeCancelledPastDue) {
                            continue;
                        }
                        if (
                            isCancelledIssue ||
                            isFailedissue ||
                            isToBeCanceledIssue ||
                            isFailedCancelledIssue ||
                            isActivePastDueIssue ||
                            trailing ||
                            trailingPastDue
                        ) {
                            const status =
                                stripeSub.status === 'past_due'
                                    ? SubscriptionStatus.FAILED
                                    : (stripeSub.status as SubscriptionStatus);

                            await stripeService.updateSubscriptionStatus(subscription.id, status);
                        } else {
                            console.log(`Not handled difference in ${subscription.id}`);
                            console.log(`${subscription.status} - ${stripeSub.status}`);
                        }

                        console.log();
                    }
                }
            }

            process.exit(0);
            break;
        case 'remove-auto-tax-subscriptions':
            let hasMoreCurrentSubs = true;
            const currentRecords = [];
            let coveredUsers = 0;
            let totalUsers = 0;
            let currentStartingAfterCurrent: string | undefined = undefined;

            while (hasMoreCurrentSubs) {
                const response = await stripe.subscriptions.list({
                    status: 'active',
                    limit: 100,
                    expand: ['data'],
                    starting_after: currentStartingAfterCurrent
                });
                coveredUsers += 100;

                console.log(`Total users: ${totalUsers}, coveredUsers: ${coveredUsers}`);

                for (const subscription of response.data) {
                    if (subscription.automatic_tax && subscription.automatic_tax.enabled) {
                        currentRecords.push({
                            id: subscription.id,
                            auto_tax_enabled: subscription.automatic_tax.enabled
                        });

                        totalUsers++;
                    }
                }

                hasMoreCurrentSubs = response.has_more;
                currentStartingAfterCurrent = response.data[response.data.length - 1]?.id;
            }

            if (currentRecords.length > 0) {
                for (const record of currentRecords) {
                    try {
                        await stripe.subscriptions.update(record.id, {
                            automatic_tax: { enabled: false }
                        });
                        console.log(`Updated subscription ID: ${record.id}, Auto tax disabled`);
                    } catch (error) {
                        console.error(`Failed to update subscription ID: ${record.id}`, error);
                    }
                }
            }
            console.log(`Total users: ${totalUsers}`);

            process.exit(0);
            break;
        // eslint-disable-next-line no-fallthrough
        default:
            console.log('Command not found');
            process.exit(1);
    }
}

bootstrap();
