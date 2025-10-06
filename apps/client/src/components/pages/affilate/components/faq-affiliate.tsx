import React, { FC } from 'react';
import { ReactComponent as ChevronIcon } from '../../../../../public/images/chevron.svg';
import { faqAffiliateConfig } from '@optionswatch/client/components/pages/affilate/constants';
import { TWButton, TWCollapsible, TWCollapsibleContent, TWCollapsibleTrigger } from '@optionswatch/client/ui';

interface IProps {
    question: string;
    answer: string;
}

const Row: FC<IProps> = ({ question, answer }) => {
    return (
        <TWCollapsible
            className={
                'flex flex-col w-full bg-palette-black light:bg-white border border-palette-gray-700 light:border-palette-gray-100 rounded-2xl data-[state=open]:[&_svg]:rotate-180 cursor-pointer'
            }
        >
            <div className="flex flex-col items-center justify-between m-[1px] px-4 py-3.5 md:px-6 md:py-5 rounded-2xl font-rethink-sans">
                <div className="flex justify-between items-center w-full text-md font-semibold md:text-xl text-palette-gray-400 light:text-palette-gray-600">
                    {question}
                    <TWCollapsibleTrigger asChild>
                        <TWButton
                            variant={'secondaryNew'}
                            size="icon"
                            className="rounded-full bg-palette-gray-700 light:bg-palette-gray-100"
                        >
                            <ChevronIcon className="transition-transform duration-200" />
                        </TWButton>
                    </TWCollapsibleTrigger>
                </div>
                <TWCollapsibleContent className="md:text-base text-sm mt-3 text-palette-gray-400 light:text-palette-gray-600">
                    {answer}
                </TWCollapsibleContent>
            </div>
        </TWCollapsible>
    );
};
const FaqAffiliate = () => {
    return (
        <div className="v-flex items-center gap-4 w-[752px] mt-10 mb-36 relative max-md:w-full">
            {faqAffiliateConfig.map(({ id, ...data }) => (
                <Row key={id} {...data} />
            ))}
        </div>
    );
};

export default FaqAffiliate;
