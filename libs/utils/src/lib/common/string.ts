import { NA_VALUE } from '@optionswatch/common';

export function standardizeEmail(email: string) {
    if (!email) return email;
    try {
        const reg = /\+[^)]*@/;
        return email.trim().toLowerCase().replace(reg, '@');
    } catch {
        console.log(`error email: ${email}`);
        return email;
    }
}

export const formatPercentageValue = (value: number | undefined) => {
    const val = Number((value ?? 0) * 100);

    if (val >= 0 && val <= 1) {
        return '< 1%';
    } else if (val > 1) {
        return `${Math.ceil(val)}%`;
    } else if (val >= -1 && val < 0) {
        return '< -1%';
    } else if (val < -1) {
        return `${Math.floor(val)}%`;
    }
};

export const cleanString = (args: { value: string | null; naValueArray?: Array<string>; replaceComma?: boolean }) => {
    if (!args.value) return null;
    if (args.naValueArray && args.naValueArray.includes(args.value)) return null;
    const valueWithoutComma = args.replaceComma ? args.value.replaceAll(',', '') : args.value;
    return valueWithoutComma.replaceAll('%', '').trim();
};
export const floatOrNull = (value: string | null, naValueArray?: Array<string>) => {
    const s = cleanString({ value, naValueArray, replaceComma: true });
    return s ? parseFloat(s) : null;
};

export const parseStringToType = (value: string) => {
    // check if a string only contains number or .
    const isFloat = /^\d*\.\d*$/.test(value);
    if (isFloat) {
        return parseFloat(value);
    }
    const isInt = /^\d*$/.test(value);
    if (isInt) {
        return parseInt(value);
    }
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
};

export const intOrNull = (value: string | null, naValueArray: Array<string>) => {
    const s = cleanString({ value, naValueArray, replaceComma: true });
    return s ? parseInt(s) : null;
};

export const blankToNull = (value: string) => {
    return value.trim() === '' ? null : value;
};

export const nFormatter = (content: any, digits: number): string => {
    const num = content && content > 0 ? content : NA_VALUE;

    const lookup = [
        { value: 1, symbol: '' },
        { value: 1e3, symbol: 'k' },
        { value: 1e6, symbol: 'M' },
        { value: 1e9, symbol: 'G' },
        { value: 1e12, symbol: 'T' },
        { value: 1e15, symbol: 'P' },
        { value: 1e18, symbol: 'E' }
    ];
    const rx = /\.0+$|(\.[0-9]*[1-9])0+$/;
    const item = lookup
        .slice()
        .reverse()
        .find(function (item) {
            return num >= item.value;
        });
    return item ? (num / item.value).toFixed(digits).replace(rx, '$1') + item.symbol : '0';
};

export function encodeString(inputObjectOrString: string | object) {
    const inputString =
        typeof inputObjectOrString === 'string' ? inputObjectOrString : JSON.stringify(inputObjectOrString);
    return Buffer.from(inputString).toString('base64');
}

export function decodeString(inputString: string) {
    return Buffer.from(inputString, 'base64').toString();
}

export function getUUID(n: number) {
    const s = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    return Array.from(Array(n))
        .map(() => s[Math.floor(Math.random() * s.length)])
        .join('');
}

export function generatePassword() {
    const length = 8;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let password = '';

    // Ensure there is at least one uppercase letter
    const uppercaseCharset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    password += uppercaseCharset[Math.floor(Math.random() * uppercaseCharset.length)];

    // Fill the rest of the password length
    for (let i = 1; i < length; i++) {
        password += charset[Math.floor(Math.random() * charset.length)];
    }

    // Shuffle the password to mix the uppercase letter
    password = password
        .split('')
        .sort(() => 0.5 - Math.random())
        .join('');

    return password;
}

export const snakeCaseToTitle = (str: string) =>
    str.replace(/^[-_]*(.)/, (_, c) => c.toUpperCase()).replace(/[-_]+(.)/g, (_, c) => ' ' + c);

export const readableFileSize = (fileSize: number) => {
    const sizeInKb = fileSize / 1024;

    if (sizeInKb > 1024) {
        return `${(sizeInKb / 1024).toFixed(2)} mb`;
    } else {
        return `${sizeInKb.toFixed(2)} kb`;
    }
};
