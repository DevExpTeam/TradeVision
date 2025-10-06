import { type CustomBaseEntity } from '@optionswatch/entities';

export const getLastUpdatedAt = <T extends CustomBaseEntity>(record: T) => {
    return (record?.updatedAt ?? 0) > 0 ? record.updatedAt : record.createdAt ?? 0;
};

export function checkEnvConfig(
    envConfig: any,
    requiredKeys: {
        key: string;
        type: 'string' | 'object' | 'array:string' | 'number';
    }[]
) {
    requiredKeys.forEach(({ key, type }) => {
        if (type.startsWith('array')) {
            const arrayType = type.split(':')[1];
            if (!Array.isArray(envConfig[key])) {
                throw new Error(`Invalid env config for key: ${key}. Expected type: ${type}`);
            }
            const array = envConfig[key] as Array<any>;
            array.forEach((item) => {
                if (typeof item !== arrayType) {
                    throw new Error(`Invalid env config for key: ${key}. Expected type: ${type}`);
                }
            });
            return envConfig;
        }
        if (typeof envConfig[key] !== type) {
            throw new Error(`Invalid env config for key: ${key}. Expected type: ${type}`);
        }
    });
    return envConfig;
}
