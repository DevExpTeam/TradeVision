import { cn } from '../../../utils/cn';

export const makeRedGreenCell = (args: {
    content: any;
    showRedBelowLimit: boolean;
    limit: number;
    showPercent?: boolean;
}) => {
    if (!args.content) {
        return <span className="text-xs text-palette-white">{args.content ?? '-'}</span>;
    }
    const numericValue = args.content as number;

    const finalVal = args.showPercent ? `${args.content}%` : args.content;
    if (numericValue < args.limit) {
        return (
            <span
                className={cn(
                    'text-xs text-palette-white',
                    args.showRedBelowLimit ? 'text-palette-red-400' : 'text-palette-green-400'
                )}
            >
                {finalVal}
            </span>
        );
    } else {
        return (
            <span
                className={cn(
                    'text-xs text-palette-white',
                    !args.showRedBelowLimit ? 'text-palette-red-400' : 'text-palette-green-400'
                )}
            >
                {finalVal}
            </span>
        );
    }
};

export const convertToNumberString = (str: string | null): string | null => {
    if (!str) return str;
    const numberRegex = /^(\d+\.?\d*|\.\d+)([kKMmBbTt])?$/;
    const match = str.match(numberRegex);

    if (!match) {
        return str;
    }

    const value = parseFloat(match[1]);
    const unit = match[2]?.toLowerCase();

    switch (unit) {
        case 'k':
            return (value * 1000).toString();
        case 'm':
            return (value * 1000000).toString();
        case 'b':
            return (value * 1000000000).toString();
        case 't':
            return (value * 1000000000000).toString();
        default:
            return value.toString();
    }
};
