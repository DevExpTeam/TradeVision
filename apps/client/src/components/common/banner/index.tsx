import React, { FC, ReactNode } from 'react';
import Link from 'next/link';
import { TWButton } from '@optionswatch/client/ui';

export type BannerVariant = 'primary' | 'warning';
interface IProps {
    variant: BannerVariant;
    Icon?: ReactNode;
    content?: ReactNode;
    buttonLink?: string;
    buttonText?: string;
    onClick?: () => void;
    children?: ReactNode;
}

export const Banner: FC<IProps> = ({ variant, Icon, content, buttonLink, buttonText, onClick, children }) => {
    return (
        <div
            className="flex h-12 items-center gap-1 w-[calc(100%+24px)] rounded-lg px-3 -mr-8 mb-4 -ml-4 data-[variant=primary]:bg-lemon data-[variant=warning]:bg-warning-orange text-black max-md:mb-4 max-md:mt-2 max-md:items-center max-md:w-full max-md:ml-0 max-md:h-24"
            data-variant={variant}
        >
            {children || (
                <>
                    {Icon}
                    <div className="ml-1 flex flex-1 items-center justify-between w-full gap-2 max-md:flex-col max-md:items-start">
                        <span className="font-medium text-sm max-md:text-xs">{content}</span>
                        {buttonLink ? (
                            <Link href={buttonLink}>
                                <TWButton
                                    className="bg-white border-2 border-black box-border hover:bg-white/80 active:bg-white/60 text-xs py-1.5 font-semibold"
                                    onClick={onClick}
                                >
                                    {buttonText}
                                </TWButton>
                            </Link>
                        ) : (
                            <TWButton onClick={onClick}>{buttonText}</TWButton>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};
