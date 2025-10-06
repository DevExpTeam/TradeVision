import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class UserService {
    private readonly logger = new Logger(UserService.name);
    private readonly getUserUrlUrl = 'https://optionswatch-node.herokuapp.com/v1/user/get_user_by_email';

    async getUserInfoByEmail(email: string): Promise<{ isPayedUser?: boolean }> {
        let isPayedUser;
        try {
            this.logger.log(`Trying to get data by user email: ${email}`);
            const response: any = await axios.get(`${this.getUserUrlUrl}/${encodeURIComponent(email)}`, {
                headers: {
                    Accept: 'application/json'
                }
            });
            this.logger.log(`Got data by user email: ${response}`);

            if (response?.data?.subscriptions?.length) {
                isPayedUser = response.data.subscriptions[0].status === 'active';
            } else {
                isPayedUser = false;
            }
            return { isPayedUser };
        } catch (error: any) {
            this.logger.error(`Failed to get user data by email: ${email}`, error.stack);
            if (error.response) {
                this.logger.error(`API Response Status: ${error.response.status}`);
                this.logger.error(`API Response Data: ${JSON.stringify(error.response.data)}`);
            }
            return null;
        }
    }
}
