import { ManualExecution, TableMeta } from '@optionswatch/common';
import { createColumnHelper } from '@tanstack/react-table';

import { ActionSelect } from './ActionSelect';
import { InputCell } from './InputCell';
import { DatePickerPopOver } from './DatePickerPopOver';

import { Trash2 } from 'lucide-react';
import { TWButton } from '@optionswatch/client/ui';

const columnHelper = createColumnHelper<ManualExecution>();

export const onKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        if (
            e.target.classList.contains('MuiSelect-select') ||
            e.target.type === 'number' ||
            (e.key === 'ArrowRight' ? e.target.selectionStart === e.target.value.length : e.target.selectionStart === 0)
        ) {
            e.preventDefault();

            const currentCell = e.target;
            const direction = e.key === 'ArrowRight' ? 'right' : 'left';
            const tdParent = currentCell.closest('td') as HTMLTableCellElement;
            const currentRow: HTMLTableRowElement = currentCell.closest('tr');

            if (!tdParent || !currentRow) {
                return false;
            }

            const cellIndex = Array.from(currentRow.cells).findIndex((cell) => cell.contains(currentCell));
            const nextTd = tdParent[direction === 'right' ? 'nextElementSibling' : 'previousElementSibling'];
            const nextInput = nextTd?.querySelector('input');

            if (nextInput) {
                e.preventDefault();
                if (nextInput.classList.contains('MuiSelect-nativeInput')) {
                    const muiInputLabel = nextInput.previousElementSibling as HTMLTableRowElement;
                    muiInputLabel.focus();
                } else {
                    nextInput.focus();
                }
            } else {
                // find last - 1 cell, since last cell is delete button
                if (cellIndex === currentRow.cells.length - 2) {
                    const nextRow = currentRow.nextElementSibling as HTMLTableRowElement;
                    if (nextRow) {
                        const nextRowFirstInput = nextRow.cells[0].querySelector('input');
                        if (nextRowFirstInput) {
                            nextRowFirstInput.focus();
                        }
                    }
                } else if (cellIndex === 0) {
                    const prevRow = currentRow.previousElementSibling as HTMLTableRowElement;
                    if (prevRow) {
                        const prevRowLastInput = prevRow.cells[prevRow.cells.length - 2].querySelector('input');
                        if (prevRowLastInput) {
                            prevRowLastInput.focus();
                        }
                    }
                }
            }
        }
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const currentCell = e.target;
        const currentRow: HTMLTableRowElement = currentCell.closest('tr');
        if (!currentRow) {
            return false;
        }
        const direction = e.key === 'ArrowDown' ? 'down' : 'up';
        const cellIndex = Array.from(currentRow.cells).findIndex((cell) => cell.contains(currentCell));
        const nextRow = currentRow[
            direction === 'down' ? 'nextElementSibling' : 'previousElementSibling'
        ] as HTMLTableRowElement;

        if (nextRow) {
            // Find the input in the same column of the next row
            const nextInput = nextRow.cells[cellIndex].querySelector('input');
            if (nextInput) {
                nextInput.focus();
            }
        }
    }
};

export const columns = [
    columnHelper.accessor('date', {
        header: 'Time (YYYY-MM-DD HH:MM:SS) *',
        cell: InputCell,
        enableColumnFilter: false,
        meta: {
            renderEndAdornment: (value, onChange) => <DatePickerPopOver value={value} onChange={onChange} />
        } as any
    }),
    columnHelper.accessor('action', {
        header: 'Action *',
        cell: ({ getValue, row, table }) => {
            const tableMeta = table.options.meta as TableMeta;

            return (
                <ActionSelect
                    id={`action_${row.original.id}`}
                    value={getValue()}
                    onKeyDown={onKeyDown}
                    onChange={(value) => tableMeta?.onCellChange(row.original.id, 'action', value)}
                />
            );
        },
        enableColumnFilter: false
    }),
    columnHelper.accessor('quantity', {
        header: 'Quantity *',
        cell: InputCell,
        enableColumnFilter: false,
        meta: {
            type: 'number'
        } as any
    }),
    columnHelper.accessor('symbol', {
        header: 'Symbol *',
        cell: InputCell,
        enableColumnFilter: false,
        meta: {
            transformValue: (value: string) => value.toUpperCase()
        } as any
    }),
    columnHelper.accessor('optionSymbol', {
        header: 'Option Symbol',
        cell: InputCell,
        enableColumnFilter: false,
        meta: {
            transformValue: (value: string) => value.toUpperCase()
        } as any
    }),
    columnHelper.accessor('price', {
        header: 'Price per *',
        cell: InputCell,
        enableColumnFilter: false,
        meta: {
            type: 'number',
            startAdornment: '$'
        } as any
    }),
    columnHelper.accessor('commission', {
        header: 'Commission',
        cell: InputCell,
        enableColumnFilter: false,
        meta: {
            type: 'number',
            startAdornment: '$'
        } as any
    }),
    columnHelper.display({
        id: 'actions',
        cell: ({ row, table }) => {
            const tableMeta = table.options.meta as TableMeta;
            return (
                <TWButton
                    variant="ghost"
                    className="flex justify-center disabled:opacity-60 stroke-gray-500 hover:bg-transparent active:bg-gray-700 hover:not-disabled:stroke-negative"
                    disabled={table.getRowCount() === 1}
                    onClick={() => {
                        tableMeta?.onRowRemove(row.original.id);
                    }}
                >
                    <Trash2 className="w-4 h-4 stroke-inherit" />
                </TWButton>
            );
        }
    })
];
