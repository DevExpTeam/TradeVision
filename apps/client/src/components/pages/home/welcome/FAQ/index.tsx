import { TWButton, TWCollapsible, TWCollapsibleContent, TWCollapsibleTrigger } from '@optionswatch/client/ui';
import { useState } from 'react';
import { ReactComponent as ChevronIcon } from '../../../../../../public/images/chevron.svg';

const faqConfig = [
    // {
    //     id: '1',
    //     question: 'Is there a free version?',
    //     answer: 'Yes and a 30-day free trial is also available ! Our Basic Tier is free to use and has some of the features that are available in the Premium Tier. The key difference is the paid tier provides real-time options data and chance of profit estimates of an options trade that are not available in the basic tier.'
    // },
    {
        id: '2',
        question: 'Can I cancel my subscription?',
        answer: `You can cancel your subscription whenever you want. Just make sure to cancel at least a day before your next payment is due to avoid any charges. If you've already been charged for the month, you'll still have access until your current period ends, but we can't automatically refund that payment. That said, if you change your mind within 14 days of being charged, just reach out to our support team at help@tradevision.io and they'll help you cancel and refund your payment.`
    },
    {
        id: '3',
        question: 'Can I place a trade using the platform?',
        answer: 'Not for now. Our platform helps you find trades and understand metrics related to your trades. We are not an options broker and cannot place trades for you. We have plans to provide connections to brokerages and make it possible for you to directly place trades on our platform via your brokerage.'
    },
    {
        id: '4',
        question: 'What is IV percentile and why is it important for options trading?',
        answer: 'Implied Volatility (IV) is the market’s expectation of how much the price of an equity will move (up or down) in the near future. The higher the IV, the bigger the expected move is. IV percentile tells us what level of IV is high (compared to its historical values). It ranges from 0 to 100. If IV percentile is 50, that means 50% of the IV values seen in the last year is higher (or lower) than the current IV value. There are a lot of considerations in finding a good trade, but generally one would consider higher IV equities when selling options and vice versa.'
    },
    {
        id: '5',
        question: 'What does the chance of profit mean and how accurate is it?',
        answer: 'Chance of profit is the probability of making at least a $0.01 profit on your trade (not including commission fees). It reflects what the market is currently expecting and is subjected to change based on market conditions. It is a useful reference and other considerations should be taken into account.'
    },
    {
        id: '6',
        question: 'I have an issue with the platform. What should I do?',
        answer: 'There is a chat icon on the bottom left corner of the page and feel free to contact us. If we are not online then we will get back to you if you leave an email.'
    }
];

export default function FAQ() {
    const [openId, setOpenId] = useState<string | null>(null);
    return (
        <div className="relative flex flex-col items-center w-full max-w-[800px] gap-3 md:mt-10 mt-8">
            {faqConfig.map(({ id, question, answer }) => (
                <TWCollapsible
                    key={id}
                    className={
                        'flex flex-col w-full bg-palette-black light:bg-white border border-palette-gray-700 light:border-palette-gray-100 rounded-2xl data-[state=open]:[&_svg]:rotate-180 cursor-pointer'
                    }
                    onClick={() => setOpenId(openId === id ? null : id)}
                    open={openId === id}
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
            ))}
        </div>
    );
}
