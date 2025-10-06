import { EconomicsRecord } from '@optionswatch/common';
import moment from 'moment-timezone';
import ReactCountryFlag from 'react-country-flag';
import { TWButton } from '@optionswatch/client/ui';

export const EventsCard = ({ eventsToShow }: { eventsToShow?: Array<EconomicsRecord> }) => (
    <div className="v-flex gap-4 w-full h-full items-start p-4 rounded-2xl bg-gray-700/50 cursor-pointer transition-all duration-150 hover:opacity-80">
        <div className="w-full h-full gap-3 v-flex">
            <span className="flex items-center overflow-visible gap-1 font-semibold">
                <ReactCountryFlag countryCode={'US'} svg />
                Upcoming Events
                <TWButton variant="primaryNew" className="max-h-[28px] ml-auto text-xs">
                    All Events
                </TWButton>
            </span>
            {eventsToShow?.length ? (
                <ul className="v-flex list-inside h-full list-disc text-sm">
                    {eventsToShow.map(({ id, event, datetime }) => {
                        const formattedDate = new Date(datetime).toLocaleDateString('en-US', { weekday: 'short' });
                        const today = moment().tz('UTC');
                        const eventDate = moment(datetime);
                        const isThisWeek = eventDate.isSame(today, 'week');
                        const isNextWeek = eventDate.isSame(today.clone().add(1, 'week'), 'week');
                        const thisNextWeekText = isThisWeek ? 'This' : isNextWeek ? 'Next' : '';
                        const isSameDay = eventDate.isSame(today, 'day');
                        const isTomorrow = today.date() + 1 === eventDate.date();

                        return (
                            <li key={id} className="py-1 text-ellipsis overflow-hidden whitespace-nowrap">
                                <strong>{event}</strong>
                                {` (${
                                    isSameDay
                                        ? 'Today'
                                        : isTomorrow
                                        ? 'Tomorrow'
                                        : `${thisNextWeekText} ${formattedDate}`
                                })`}
                            </li>
                        );
                    })}
                </ul>
            ) : (
                'No upcoming events'
            )}
        </div>
    </div>
);
