import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as process from 'node:process';

@Injectable()
export class AnrokService {
    private readonly anrokApiKey: string;

    constructor() {
        this.anrokApiKey = process.env.ANROK_API_KEY;
    }

    async calculateTax(country: string, zipCode: string, stripeProductId: string, stripeAmount: string) {
        const amountInCents = Math.round(parseFloat(stripeAmount) * 100);
        try {
            const response = await axios.post(
                'https://api.anrok.com/v1/seller/transactions/createEphemeral',
                {
                    accountingDate: new Date().toISOString().split('T')[0],
                    currencyCode: 'USD',
                    lineItems: [{ productExternalId: stripeProductId, amount: amountInCents }],
                    customerAddress: {
                        country: country,
                        line1: '',
                        city: '',
                        state: '',
                        zipCode: zipCode
                    }
                },
                {
                    headers: {
                        Authorization: `Bearer ${this.anrokApiKey}`
                    }
                }
            );
            return response.data;
        } catch (error: any) {
            console.error('Error calling Anrok API:', error.response?.data || error.message);
            throw error;
        }
    }
}
