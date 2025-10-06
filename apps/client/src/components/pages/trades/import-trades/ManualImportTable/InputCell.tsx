import { Input as TWInput } from '@optionswatch/client/ui';
import { ColumnMeta, ManualExecution, TableMeta } from '@optionswatch/common';
import { validateField } from '@optionswatch/utils';
import { CellContext } from '@tanstack/react-table';
import { Check } from 'lucide-react';
import { FC, useCallback, useState } from 'react';
import { onKeyDown } from './columns';

export const InputCell: FC<CellContext<ManualExecution, any>> = ({ getValue, row, column, table }) => {
    const tableMeta = table.options.meta as TableMeta;
    const columnMeta = column.columnDef.meta as ColumnMeta;

    const { id } = column;
    const error = tableMeta?.errors[row.original.id]?.[id];
    const [isValid, setIsValid] = useState(!validateField(id, row.original));
    const [isTouched, setIsTouched] = useState(isValid && getValue() ? true : false);

    const onBlur = useCallback(() => {
        const err = validateField(id, row.original);
        setIsTouched(true);
        if (err) {
            tableMeta?.setExecutionErrors?.((prev) => {
                const newErrors = { ...prev };
                if (newErrors[row.original.id]) {
                    newErrors[row.original.id] = { ...newErrors[row.original.id], [id]: err };
                } else {
                    newErrors[row.original.id] = { [id]: err };
                }
                return newErrors;
            });
            setIsValid(false);
        } else {
            setIsValid(true);
        }
    }, [validateField, id, row.original, tableMeta.setExecutionErrors]);

    const onChange = useCallback(
        (e) => {
            const value = columnMeta?.transformValue?.(e.target.value) || e.target.value;

            tableMeta?.onCellChange(row.original.id, id, value);
            const err = validateField(id, row.original, value);
            setIsTouched(true);
            if (err) {
                tableMeta?.setExecutionErrors?.((prev) => {
                    const newErrors = { ...prev };
                    if (newErrors[row.original.id]) {
                        newErrors[row.original.id] = { ...newErrors[row.original.id], [id]: err };
                    } else {
                        newErrors[row.original.id] = { [id]: err };
                    }
                    return newErrors;
                });
                setIsValid(false);
            } else {
                setIsValid(true);
            }
        },
        [validateField, id, row.original, tableMeta, columnMeta]
    );

    return (
        <div
            className="v-flex items-center justify-between w-full gap-2 relative border border-transparent not-data-error:focus-within:border-branding-blue data-error:border-negative"
            data-error={!!error || undefined}
        >
            <div className="px-3 inline-flex items-center text-sm font-medium">
                {columnMeta?.startAdornment && columnMeta.startAdornment}
                <TWInput
                    key={`${row.original.id}_${id}`}
                    value={getValue()}
                    type={columnMeta?.type || 'text'}
                    onChange={onChange}
                    onBlur={onBlur}
                    onKeyDown={onKeyDown}
                    className="h-14"
                />
                <div className="flex items-center gap-4">
                    {columnMeta?.renderEndAdornment?.(getValue(), (value) => onChange({ target: { value } }))}
                    {
                        <Check
                            className="opacity-0 submitted:opacity-100 stroke-positive w-4 h-4 stroke-3 transition-opacity duration-200"
                            data-submitted={
                                getValue() !== undefined && getValue() !== null && isValid && isTouched
                                    ? true
                                    : undefined
                            }
                            style={{
                                opacity:
                                    getValue() !== undefined && getValue() !== null && isValid && isTouched ? '1' : '0'
                            }}
                        />
                    }
                </div>
            </div>
            {error && <span className="text-[10px] font-medium text-negative absolute bottom-0 left-3">{error}</span>}
        </div>
    );
};
