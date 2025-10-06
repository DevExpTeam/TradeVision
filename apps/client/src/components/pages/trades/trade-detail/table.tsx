import { deleteExecutionMAtom, moveExecutionsToCloseMAtom } from '@optionswatch/client/atom/trades';
import { Execution } from '@optionswatch/common';
import { Table, flexRender } from '@tanstack/react-table';
import { useAtomValue } from 'jotai';
import { useRouter } from 'next/router';
import { Dispatch, Fragment, SetStateAction, useCallback, useEffect, useMemo, useState } from 'react';
import { ExecutionRecord } from './columns';
import { Spinner, TWButton, TWCheckbox, TWModal, TWModalContent } from '@optionswatch/client/ui';
import { ChevronRight, ExternalLink, Link2, X } from 'lucide-react';

function SettlementLinkButton({ settlementId, isSubRow }: { settlementId: string; isSubRow?: boolean }) {
    const router = useRouter();

    return (
        <TWButton
            className="absolute top-0 cursor-pointer text-[9px] v-flex h-full"
            variant="ghost"
            style={{
                right: isSubRow ? '-70px' : '-17px'
            }}
            onClick={() => router.replace(`/trades/?id=${settlementId}`)}
        >
            Settlement
            <Link2 className="-mt-1" />
        </TWButton>
    );
}

export default function ExecutionsTable({
    table,
    rowsClicked,
    setRowsClicked,
    isOpen
}: {
    table: Table<ExecutionRecord>;
    rowsClicked: { [key: string]: { clicked: boolean; partOfCustom: boolean } };
    setRowsClicked: Dispatch<SetStateAction<{ [key: string]: { clicked: boolean; partOfCustom: boolean } }>>;
    isOpen: boolean;
}) {
    const rows = useMemo(() => table.getRowModel().rows, [table.getRowModel().rows]);
    const [deleteExecutionId, setDeleteExecutionId] = useState<Execution['id'] | null>(null);
    const { mutate: deleteExecution, status } = useAtomValue(deleteExecutionMAtom);
    const { mutate: moveExecutionsToClose, isSuccess, isPending } = useAtomValue(moveExecutionsToCloseMAtom);

    const [moveIsDisabled, setMoveIsDisabled] = useState(false);

    useEffect(() => {
        if (isSuccess) setMoveIsDisabled(false);
    });

    const columnHeaderCells = useMemo(() => table.getHeaderGroups(), [table.getHeaderGroups()]);

    const onModalClose = useCallback(() => {
        setDeleteExecutionId(null);
    }, []);

    return (
        <table className="border-spacing-0 border-separate w-full bg-gray-900 self-start">
            <thead style={{ backgroundColor: '#15171B' }} className="sticky top-0 z-10">
                {columnHeaderCells.map((headerGroup) => (
                    <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => {
                            return (
                                <th
                                    key={header.id}
                                    data-columnid={header.id}
                                    colSpan={header.colSpan}
                                    className={`${header.id} border-t border-b border-gray-700 py-3 relative cursor-pointer select-none min-w-[100px] first-of-type:pl-4 first-of-type:w-[300px] before:absolute before:top-3 before:right-0 before:h-5 last-of-type:w-[180px] not-last-of-type:before:w-px before:bg-gray-700`}
                                >
                                    {header.isPlaceholder ? null : (
                                        <>
                                            <div className="flex items-center px-3 h-[20px]">
                                                <span className="text-sm font-medium text-gray-500 whitespace-nowrap">
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </th>
                            );
                        })}
                    </tr>
                ))}
            </thead>
            <tbody>
                {rows.map((row, index, arr) => {
                    return (
                        <Fragment key={row.id}>
                            <tr
                                key={row.id}
                                className="group cursor-pointer hover:bg-gray-700"
                                onClick={() => row.toggleExpanded()}
                            >
                                {row.getVisibleCells().map((cell, idx, arr) => (
                                    <td
                                        key={cell.id}
                                        className={`${cell.column.id} py-2 px-3 relative first-of-type:pl-4 last-of-type:pr-4 nth-2:min-w-[228px]`}
                                    >
                                        {idx == 0 && row.original.strategy && (
                                            <div
                                                style={{
                                                    backgroundColor: 'rgba(70, 122, 254, 0.7)',
                                                    width: '4px',
                                                    height: '100%',
                                                    position: 'absolute',
                                                    // left: '444px'
                                                    left: '0px',
                                                    top: '0px'
                                                }}
                                            />
                                        )}

                                        {idx == 1 && !row.original.subRows && row.original.settlementId && (
                                            <SettlementLinkButton settlementId={row.original.settlementId} />
                                        )}

                                        {isOpen &&
                                        idx == row.getVisibleCells().length - 1 &&
                                        row.original.subRows &&
                                        row.original.realizedPNL &&
                                        !row.original.unrealizedPNL ? (
                                            <TWButton
                                                className="absolute v-flex right-0 top-0 cursor-pointer"
                                                variant="ghost"
                                                disabled={moveIsDisabled || isPending}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setMoveIsDisabled(true);
                                                    moveExecutionsToClose({
                                                        executionIds: row.original.subRows!.map((r) => r.id!)
                                                    });
                                                }}
                                            >
                                                {isPending ? (
                                                    <Spinner />
                                                ) : (
                                                    <>
                                                        <ExternalLink className="stroke-gray-400 w-4 h-4" />
                                                        <span className="text-[9px]">Move to closed</span>
                                                    </>
                                                )}
                                            </TWButton>
                                        ) : null}
                                        <div className="text-sm items-center flex gap-1">
                                            {idx == 0 && row.original.subRows && (
                                                <ChevronRight
                                                    className="data-expanded:rotate-90 transition-transform duration-100 w-4 h-4 stroke-gray-400"
                                                    data-expanded={row.getIsExpanded() || undefined}
                                                />
                                            )}

                                            {flexRender(cell.column.columnDef.cell, {
                                                ...cell.getContext()
                                            })}
                                            {idx + 1 === arr.length && !row.original.subRows && (
                                                <X
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDeleteExecutionId(cell.row.original.id);
                                                    }}
                                                    className="flex m-2 ml-auto stroke-gray-500 w-4 h-4"
                                                />
                                            )}
                                        </div>
                                    </td>
                                ))}
                            </tr>

                            {row.getIsExpanded() &&
                                row.subRows.map((subRow) => {
                                    return (
                                        <tr
                                            key={subRow.id}
                                            className="group cursor-pointer hover:bg-gray-700 translate-x-2.5"
                                        >
                                            {subRow.getVisibleCells().map((cell, idx, arr) => {
                                                if (cell.column.id == 'strategy') return <td key={cell.id} />;
                                                return (
                                                    <td
                                                        key={cell.id}
                                                        className={`${cell.column.id} py-2 px-3 relative first-of-type:pl-4 last-of-type:pr-4`}
                                                    >
                                                        <div
                                                            className="text-sm items-center flex gap-2"
                                                            style={{
                                                                paddingLeft: cell.column.id == 'ts' ? '2px' : undefined
                                                            }}
                                                        >
                                                            {idx == 0 && row.original.strategy && (
                                                                <TWCheckbox
                                                                    checked={
                                                                        !!rowsClicked[subRow.original.id!]?.clicked
                                                                    }
                                                                    onClick={() => {
                                                                        rowsClicked[subRow.original.id!] = {
                                                                            clicked:
                                                                                !rowsClicked[subRow.original.id!]
                                                                                    ?.clicked,
                                                                            partOfCustom:
                                                                                row.original.strategy!.includes('-')
                                                                        };
                                                                        setRowsClicked({ ...rowsClicked });
                                                                    }}
                                                                />
                                                            )}

                                                            {idx == 1 && subRow.original.settlementId && (
                                                                <SettlementLinkButton
                                                                    settlementId={subRow.original.settlementId}
                                                                    isSubRow
                                                                />
                                                            )}

                                                            {flexRender(cell.column.columnDef.cell, {
                                                                ...cell.getContext()
                                                            })}
                                                            {idx + 1 === arr.length && (
                                                                <X
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setDeleteExecutionId(cell.row.original.id);
                                                                    }}
                                                                    className="flex m-2 ml-auto stroke-gray-500 w-4 h-4"
                                                                />
                                                            )}
                                                        </div>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    );
                                })}
                        </Fragment>
                    );
                })}
            </tbody>
            <TWModal open={!!deleteExecutionId} onOpenChange={(v) => !v && onModalClose()}>
                <TWModalContent className="w-120 gap-7">
                    <div className="v-flex gap-2">
                        <span className="text-lg font-semibold">{`Delete execution?`}</span>
                        <span className="text-sm text-gray-400">This action cannot be undone.</span>
                    </div>
                    <div className="flex gap-4">
                        <TWButton
                            className="bg-negative/70 hover:bg-negative/50 w-28 h-9"
                            onClick={() => {
                                deleteExecution({
                                    executionId: deleteExecutionId!,
                                    onSuccess: onModalClose
                                });
                            }}
                            disabled={status === 'pending'}
                        >
                            {status === 'pending' ? <Spinner /> : <span className="text-sm">{'Yes, delete'}</span>}
                        </TWButton>

                        <TWButton
                            variant="ghost"
                            className="bg-gray-700/80 text-sm"
                            onClick={() => onModalClose()}
                            disabled={status === 'pending'}
                        >
                            Cancel
                        </TWButton>
                    </div>
                </TWModalContent>
            </TWModal>
        </table>
    );
}
