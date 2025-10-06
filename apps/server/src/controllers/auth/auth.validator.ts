import { Request } from 'express';
import { config } from '@optionswatch/shared';

export const validateAdmin = async (req: Request) => {
    const envConfig = config();
    try {
        const authPassword = envConfig.adminPassword;

        if (req.headers.password !== authPassword) {
            return false;
        }

        return true;
    } catch (err: any) {
        return false;
    }
};
