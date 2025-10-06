import { NestFactory } from '@nestjs/core';
import { SubscriptionEntity } from '@optionswatch/entities';
import { AppModule } from '../src/app.module';
import Stripe from 'stripe';
import { fetchSyncSubscriptions, syncStripeAndDB } from '@optionswatch/shared';
import { config } from '@optionswatch/shared';
import { UserService } from '@optionswatch/shared';
import { StripeService } from '@optionswatch/shared';

const envConfig = config();

const stripe = new Stripe(envConfig.stripeSecretKey, {
    apiVersion: '2022-11-15'
});

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const command = process.argv[2];
    const prefixes = process.argv.slice(3);
    const options = {
        // Add all active/trailing subscriptions that are apsent
        insert: prefixes.includes('--insert') || prefixes.includes('-i'),
        // Sync all existing in DB
        sync: prefixes.includes('--sync-existing') || prefixes.includes('-s'),
        // To update one user only
        email: prefixes.find((i) => i.includes('--email'))?.split('=')?.[1]
    };
    console.log(options);

    switch (command) {
        case 'sync-subs':
            try {
                const usersService = app.get<UserService>(UserService);
                const stripeService = app.get<StripeService>(StripeService);
                const { activeSubs, stripeSubscriptions, trailingSubs } = await fetchSyncSubscriptions(stripe);
                if (options.insert) {
                    const checkInsert = [...activeSubs, ...trailingSubs];
                    console.log(`Total active subs in stripe: ${checkInsert.length}`);
                    for (const stripeSub of checkInsert) {
                        const subInDb = await stripeService.getSubscriptionFromDb(stripeSub.id);

                        if (subInDb) {
                            console.log(`Subscription ${stripeSub.id} already exists`);
                            continue;
                        }
                        const customer = await stripe.customers.retrieve(stripeSub.customer as string);

                        if (customer.deleted) {
                            console.log('Customer is deleted for this sub');
                            continue;
                        } else {
                            const user = await usersService.getUserByEmail((customer as any).email);
                            if (!user) continue;
                            const data = await stripeService.stripeSubscriptionToDb(stripeSub, user.id);
                            console.log(`Subscription ${data.id} (${data.status}) is added to DB`);

                            await stripeService.saveSubscription(data as SubscriptionEntity);
                        }
                    }
                }

                if (options.sync) {
                    const dbSubscriptions = await stripeService.getAllSubscriptions();
                    await syncStripeAndDB(dbSubscriptions, stripeSubscriptions, stripeService, stripe);
                }

                process.exit(0);
            } catch (e: any) {
                console.log(e.message);
                process.exit(1);
            }
            break;
        case 'sync-user':
            if (!options.email) throw new Error('Provide email');
            const usersService = app.get<UserService>(UserService);
            const stripeService = app.get<StripeService>(StripeService);
            const {
                data: [customer]
            } = await stripe.customers.list({
                email: options.email
            });
            const { activeSubs, trailingSubs, stripeSubscriptions } = await fetchSyncSubscriptions(stripe, customer);
            const user = await usersService.getUserByEmail(options.email);
            const checkInsert = [...activeSubs, ...trailingSubs];
            console.log(`Total active subs in stripe: ${checkInsert.length}`);
            for (const stripeSub of checkInsert) {
                const subInDb = await stripeService.getSubscriptionFromDb(stripeSub.id);

                if (subInDb) {
                    console.log(`Subscription ${stripeSub.id} already exists`);
                    continue;
                }
                const customer = await stripe.customers.retrieve(stripeSub.customer as string);

                if (customer.deleted) {
                    console.log('Customer is deleted for this sub');
                    continue;
                } else {
                    const user = await usersService.getUserByEmail((customer as any).email);
                    if (!user) continue;
                    const data = await stripeService.stripeSubscriptionToDb(stripeSub, user.id);
                    console.log(`Subscription ${data.id} (${data.status}) is added to DB`);

                    await stripeService.saveSubscription(data as SubscriptionEntity);
                }
            }
            const dbSubs = await stripeService.getAllSubscriptions(user.id);
            await syncStripeAndDB(dbSubs, stripeSubscriptions, stripeService, stripe);
            break;
        default:
            console.log('Command not found');
            process.exit(1);
    }
}

bootstrap();
