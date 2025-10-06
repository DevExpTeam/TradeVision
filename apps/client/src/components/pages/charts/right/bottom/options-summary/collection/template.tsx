export function OptionSingleSummaryTemplate({
    stringValue,
    subtitle,
    direction
}: {
    stringValue: string;
    subtitle: string;
    direction?: 'up' | 'down' | 'neutral';
}) {
    if (stringValue === null || stringValue === undefined) return null;

    return (
        <div className="text-left">
            <span
                className="block whitespace-pre-line font-medium text-sm data-[direction=up]:text-palette-green-400 data-[direction=down]:text-palette-red-400"
                data-direction={direction}
            >
                {stringValue}
            </span>
            <span className="block text-2xs text-palette-gray-500 mt-0.5">{subtitle}</span>
        </div>
    );
}
