import { FC } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { ColumnSetting, ScreenerCol } from '@optionswatch/common';
import { cn } from '@optionswatch/client/utils/cn';

import { TWCheckbox, TWLabel } from '@optionswatch/client/ui';

import { GripVertical } from 'lucide-react';
import { ReactComponent as StarsIcon } from '../../../../../../public/images/stars.svg';
import { useIsMobilePhone } from '@optionswatch/client/hooks';

interface IProps {
    column: ColumnSetting;
    watchlistsAmount: number;
    handleVisibilityChange: (id: ColumnSetting['id']) => void;
}

export const ColumnRow: FC<IProps> = ({ column, watchlistsAmount, handleVisibilityChange }) => {
    const isMobilePhone = useIsMobilePhone(835);

    const { listeners, setNodeRef, transform, transition, active } = useSortable({
        id: column.id,
        disabled: !!isMobilePhone || watchlistsAmount < 2
    });

    return (
        <div
            className="flex items-center py-1 px-2 border-b border-white/12 min-h-[46px]"
            ref={setNodeRef}
            style={{ transform: CSS.Transform.toString(transform), transition }}
        >
            <GripVertical
                size={20}
                className={cn('cursor-grab mr-1', active?.id === column.id && 'cursor-grabbing')}
                {...listeners}
            />
            <div className="flex flex-1 mx-1 gap-2">
                <TWCheckbox
                    id={column.id}
                    checked={column.isVisible}
                    onCheckedChange={() => {
                        handleVisibilityChange(column.id);
                    }}
                    className="hover:ring-0"
                />
                <TWLabel htmlFor={column.id} className="text-xs cursor-pointer">
                    {column.id === ScreenerCol.TREND_ALERT_TYPE ? (
                        <span className="flex items-center gap-1 text-white">
                            <StarsIcon className="text-white" />
                            TrendsAI
                        </span>
                    ) : (
                        column.title
                    )}
                </TWLabel>
            </div>
        </div>
    );
};
