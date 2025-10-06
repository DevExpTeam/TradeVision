import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { Stripe } from 'stripe';
import { l, LogType } from '@optionswatch/common';
import { MailService } from '@optionswatch/shared';
import { WebClient } from '@slack/web-api';
import { vatRates } from '@optionswatch/common';

@Injectable()
export class TaxInfoCronJob {
    private readonly stripe: Stripe;
    private readonly slackClient: WebClient;
    constructor(private readonly mailService: MailService) {
        this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY_PROD as string, {
            apiVersion: '2022-11-15'
        });
        this.slackClient = new WebClient(process.env.SLACK_BOT_TOKEN);
    }

    // Run every Day at the end
    @Cron('0 0 * * *')
    async getTaxInfo() {
        let moreCustomersToFetch = true;
        let lastCustomerId: string | undefined = undefined;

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
        const unTaxableInvoices: string[] = [];

        while (moreCustomersToFetch) {
            const options: Stripe.CustomerListParams = {
                limit: 100,
                expand: ['data.subscriptions']
            };

            customerAmount++;

            if (lastCustomerId) {
                options.starting_after = lastCustomerId;
            }

            l(LogType.STRIPE, `Fetching batch of customers, batch number: ${customerAmount}`);

            let response;
            try {
                response = await this.stripe.customers.list(options);
            } catch (err) {
                l(LogType.STRIPE, `Error fetching customers: ${err}`);
                continue;
            }

            await Promise.all(
                response.data.map(async (customer) => {
                    try {
                        const invoices = await this.stripe.invoices.list({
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
                                    invoice.tax || invoice.lines.data.some((line) => line.description === 'Tax');
                                if (!hasTaxApplied) {
                                    unTaxableInvoices.push(invoice.id);
                                }
                                const totalAmountExcludingTax = invoice.total_excluding_tax;
                                const vatRate = vatRates[countryCode].tax;
                                const taxThatShouldHaveBeenPaid = (totalAmountExcludingTax * vatRate) / 100;

                                if (hasTaxApplied) {
                                    amountWithTaxes += taxThatShouldHaveBeenPaid;
                                    totalAmountTaxes += taxThatShouldHaveBeenPaid;
                                    invoicesWithTax++;
                                } else {
                                    amountWithoutTaxes += taxThatShouldHaveBeenPaid;
                                    totalAmountTaxes += taxThatShouldHaveBeenPaid;
                                }
                            }
                        });
                    } catch (err) {
                        l(LogType.STRIPE, `Error fetching invoices for customer ${customer.id}: ${err}`);
                    }
                })
            );

            moreCustomersToFetch = response.has_more;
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

        const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
        const startOfWeekFormatted = startOfWeek.toLocaleDateString(undefined, options);
        const endOfWeekFormatted = endOfWeek.toLocaleDateString(undefined, options);

        const message = `
*📊 Tax Update (${new Date().toLocaleString()})*

*Date Range:* ${startOfWeekFormatted} - ${endOfWeekFormatted}
*Total Invoices:* ${totalInvoices}
*Invoices with Tax:* ${invoicesWithTax} (${percentageWithTax.toFixed(2)}%)
*Invoices without Tax:* ${totalInvoices - invoicesWithTax} (${percentageWithoutTax.toFixed(2)}%)
*Amount Paid Taxes:* ${(amountWithTaxes / 100).toFixed(2)}
*Amount Not Paid Taxes:* ${(amountWithoutTaxes / 100).toFixed(2)}
*Total Amount Taxes:* ${(totalAmountTaxes / 100).toFixed(2)}
${unTaxableInvoices.length > 0 ? '*Untaxable Invoices:*\n' + unTaxableInvoices.join('\n') : ''}
`;

        try {
            await this.slackClient.chat.postMessage({
                channel: process.env.SLACK_CHANNEL_ID,
                text: message
            });
            l(LogType.SLACK, 'Successfully posted tax update to Slack.');
        } catch (error: any) {
            l(LogType.SLACK, `Failed to post tax update to Slack: ${error.message}`);
        }
    }
}
