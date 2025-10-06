import { eventsSettingsAtom } from '@optionswatch/client/atom/events/settings';
import { TWCheckbox, TWLabel } from '@optionswatch/client/ui';
import { useAtom } from 'jotai';
import moment from 'moment';

export const LocalTimezoneCheckbox = () => {
    const [eventsSettings, setEventsSettings] = useAtom(eventsSettingsAtom);
    const userTz = moment.tz.guess();
    return (
        <div className="flex items-center gap-2 mt-4 cursor-pointer">
            <TWCheckbox
                checked={eventsSettings.useLocalTimezone}
                name="local-timezone"
                className="p-0 ring-0 hover:ring-0"
                onCheckedChange={(value) => {
                    setEventsSettings({ ...eventsSettings, useLocalTimezone: !!value });
                    console.log(value);
                }}
            />
            <TWLabel htmlFor="local-timezone" className="text-xs">
                {`Use local timezone ${userTz ? `(${userTz})` : null}`}
            </TWLabel>
        </div>
    );
};
