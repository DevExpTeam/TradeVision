import { FC, ReactNode, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import { readableFileSize } from '@optionswatch/utils';
import { Spinner } from '@optionswatch/client/ui';
import { CloudUpload } from 'lucide-react';
import { cn } from '@optionswatch/client/utils/cn';

interface IProps {
    onDrop: (files: File[]) => void;
    title: string;
    description?: ReactNode;
    className?: string;
    height?: number;
    accept?: string;
    isLoading: boolean;
    filename?: string;
}

export const FileDropzone: FC<IProps> = ({ onDrop, title, description, className, accept, isLoading }) => {
    const { getRootProps, getInputProps, inputRef, acceptedFiles, ...rest } = useDropzone({
        onDrop
    });

    const fileData = useMemo(() => {
        if (acceptedFiles.length) {
            if (acceptedFiles[0]) {
                const sizeString = readableFileSize(acceptedFiles[0].size);
                return { sizeString, filename: acceptedFiles[0].name };
            }
        }
    }, [acceptedFiles]);

    return (
        <div
            {...getRootProps()}
            className={cn(
                'v-flex items-center justify-center rounded-xl bg-gray-900 h-full cursor-pointer gap-3 p-4 w-full',
                className
            )}
        >
            <input {...getInputProps()} accept={accept} />

            <div className="w-8 h-8 rounded-2xl  bg-gray-700 flex items-center justify-center">
                <CloudUpload className="w-4 h-4" />
            </div>
            {!isLoading ? (
                <>
                    <span className="text-sm font-medium">{title}</span>
                    {description || (
                        <span className="text-sm text-gray-500">
                            Drag and drop file here or{' '}
                            <span className="text-branding-blue-light font-medium">click to upload</span>
                        </span>
                    )}
                </>
            ) : (
                <>
                    <div className="v-flex gap-1 items-center">
                        <span className="text-sm font-medium">{fileData?.filename || 'Uploading'}</span>
                        <span className="text-xs font-medium text-gray-500">{fileData?.sizeString}</span>
                    </div>
                    <Spinner />
                </>
            )}
        </div>
    );
};
