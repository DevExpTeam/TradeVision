import * as Mixpanel from 'mixpanel';
import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { MixpanelSubStatus } from '@optionswatch/common';

@Injectable()
export class MixpanelService {
    private mixpanel: any;

    constructor() {
        if (process.env.NODE_ENV === 'test') return;
        this.mixpanel = Mixpanel.init(process.env.MIXPANEL_PROJECT_ID, {
            debug: false
        });
    }

    public async track(eventName: string, action: any = {}): Promise<void> {
        try {
            await this.mixpanel.track(eventName, { Environment: process.env.NODE_ENV, ...action });
        } catch (e: any) {
            console.error('Fallback: Log event data locally or to another service:', {
                event: eventName,
                data: action,
                error: e?.message
            });
        }
    }

    public async sendAnalytics(eventName: string, email: string, name?: string): Promise<void> {
        if (process.env.NODE_ENV === 'production') {
            try {
                await axios.post('https://hook.eu1.make.com/madxb3jusvb91lxnar0aenidacm6p3ts', {
                    eventName,
                    email,
                    name
                });
            } catch (e: any) {
                console.error('Fallback: Log event data locally or to another service:', {
                    event: eventName,
                    data: { email, name },
                    error: e?.message
                });
            }
        }
    }

    public async setPeople(
        userId: string,
        userData: Partial<{ $email: string; $name: string; subscription_status?: MixpanelSubStatus }>
    ): Promise<void> {
        try {
            await this.mixpanel.people.set(userId, { Environment: process.env.NODE_ENV, ...userData });
        } catch (e: any) {
            console.error('Mixpanel user indetify error', {
                data: { userId, ...userData },
                error: e?.message
            });
        }
    }
}
