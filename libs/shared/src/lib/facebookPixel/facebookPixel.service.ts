import { Injectable } from '@nestjs/common';
import * as process from 'process';
import crypto from 'crypto';
import axios from 'axios';

@Injectable()
export class FacebookPixelService {
    private readonly pixelId: string;
    private readonly accessToken: string;

    constructor() {
        this.pixelId = process.env.FACEBOOK_PIXEL_ID;
        this.accessToken = process.env.FB_PIXEL_TOKEN;
    }

    hashData(data) {
        return crypto.createHash('sha256').update(data.trim().toLowerCase()).digest('hex');
    }

    async trackEvent(
        eventName: string,
        user: { name: string; email: string; phone: string },
        fbclid: string,
        fbp: string,
        ip?: string,
        cEID?: string
    ) {
        try {
            const eventId = crypto.randomUUID();

            const userData: any = {};

            if (user.email) {
                userData.em = [this.hashData(user.email)];
            }

            if (user.name) {
                userData.fn = [this.hashData(user.name)];
            }

            if (user.phone) {
                userData.ph = [this.hashData(user.phone)];
            }

            if (fbclid) {
                userData.fbc = fbclid;
            }

            if (fbp) {
                userData.fbp = fbp;
            }

            if (ip) {
                userData.client_ip_address = ip;
            }

            const eventPayload = {
                data: [
                    {
                        event_name: eventName,
                        event_time: Math.floor(Date.now() / 1000),
                        action_source: 'website',
                        event_id: cEID ?? eventId,
                        user_data: userData,
                        event_source_url: 'https://www.tradevision.io/'
                    }
                ]
            };

            return await this.sendPixelEvent(eventPayload);
        } catch (error: any) {
            console.error('Error sending Facebook Pixel event:', {
                event: 'update contact',
                data: eventName,
                errorMessage: `Error sending Facebook Pixel event "${eventName}": ${
                    error.response?.data || error.message
                }`
            });
            return { success: false, message: 'Error' };
        }
    }

    private async sendPixelEvent(eventPayload: any): Promise<{ success: boolean; message: string }> {
        try {
            await axios.post(`https://graph.facebook.com/v22.0/${this.pixelId}/events`, eventPayload, {
                params: { access_token: this.accessToken },
                headers: { 'Content-Type': 'application/json' }
            });
            return { success: true, message: 'Success' };
        } catch (error: any) {
            console.error('Error sending Facebook Pixel event:', {
                event: 'sendPixelEvent',
                data: eventPayload.data[0].event_name,
                errorMessage: `Error sending Facebook Pixel event "${eventPayload.data[0].event_name}": ${
                    error.response?.data || error.message
                }`
            });
            return { success: false, message: 'Error' };
        }
    }
}
