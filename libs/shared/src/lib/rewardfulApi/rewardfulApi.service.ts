import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class RewardfulApiService {
    private readonly rewardfulApiUrl = 'https://api.getrewardful.com/v1/affiliates';

    private async makeRequest<T>(method: 'get' | 'post', url: string, data?: any): Promise<T> {
        try {
            const response = await axios({
                method,
                url,
                data,
                headers: { Authorization: `Bearer ${process.env.REWARDFUL_API_KEY}` }
            });
            return response.data;
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Rewardful API request failed');
        }
    }

    async getAffiliateByEmail(email: string): Promise<any> {
        const url = `${this.rewardfulApiUrl}?email=${email}`;
        return this.makeRequest('get', url);
    }

    async getAffiliateById(referId: string): Promise<any> {
        const url = `${this.rewardfulApiUrl}/${referId}`;
        return this.makeRequest('get', url);
    }

    async createAffiliate(firstName: string, lastName: string, email: string, stripeCustomerId: string): Promise<any> {
        return this.makeRequest('post', this.rewardfulApiUrl, {
            first_name: firstName,
            last_name: lastName,
            email,
            stripe_customer_id: stripeCustomerId
        });
    }
}
