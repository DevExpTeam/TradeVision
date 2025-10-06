import { cn } from '@optionswatch/client/utils/cn';

export const NewsHeaderWrapper = ({ sectionTitle, sectionDescription = '', useBorder = true, className = '' }) => {
    return (
        <div className={cn('w-full pt-3 mb-4 sticky top-0 flex flex-col flex-start items-start', className)}>
            <h6 className="flex items-center text-xl font-semibold w-full text-palette-white p-0">{sectionTitle}</h6>
            {sectionDescription && <span className="text-xs text-palette-gray-500 mt-1">{sectionDescription}</span>}
        </div>
    );
};
