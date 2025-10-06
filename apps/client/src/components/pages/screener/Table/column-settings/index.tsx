import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { DndContext, DragEndEvent } from '@dnd-kit/core';

import { screenerColumnsAtom, trendsAiVersionAtom } from '@optionswatch/client/atom/screener/settings';
import { ColumnSetting, ScreenerCol } from '@optionswatch/common';
import { getColumns } from '../../columns';

import { TWCheckbox, TWLabel, TWTooltip, TWTooltipContent, TWTooltipTrigger } from '@optionswatch/client/ui';
import { ColumnRow } from './ColumnRow';

import { Columns3, GripVertical, RotateCw } from 'lucide-react';

export const ColumnSettings = () => {
    const trendsAiVersion = useAtomValue(trendsAiVersionAtom);
    const defaultColumns = useMemo(
        () =>
            getColumns(trendsAiVersion).map((column) => ({
                id: column.accessorKey as string,
                title: column.header as string,
                isVisible: true
            })),
        [trendsAiVersion]
    );
    const [columns, setColumns] = useState<ColumnSetting[]>(defaultColumns);
    const [savedColumns, setSavedColumns] = useAtom(screenerColumnsAtom);

    useEffect(() => {
        if (!defaultColumns.length) return;

        if (!savedColumns.length) {
            setColumns(defaultColumns.map((col) => ({ ...col, isVisible: true })));
            return;
        }

        const savedSettingsMap = new Map(savedColumns.map((col) => [col.id, col]));
        const defaultColumnsMap = new Map(defaultColumns.map((col) => [col.id, col]));

        const updatedColumns = savedColumns.map((savedCol) => {
            const defaultCol = defaultColumnsMap.get(savedCol.id);
            return defaultCol ? { ...defaultCol, isVisible: savedCol.isVisible } : savedCol;
        });

        defaultColumns.forEach((defaultCol) => {
            if (!savedSettingsMap.has(defaultCol.id)) {
                updatedColumns.push({ ...defaultCol, isVisible: true });
            }
        });

        setColumns(updatedColumns);
    }, [defaultColumns, savedColumns]);

    const handleVisibilityChange = useCallback(
        (columnId: string) => {
            const newColumns = columns.map((col) =>
                col.id === columnId ? { ...col, isVisible: !col.isVisible } : col
            );
            setColumns(newColumns);
            setSavedColumns(newColumns);
        },
        [columns, setColumns, setSavedColumns]
    );

    const handleReset = useCallback(() => {
        const resetColumns = defaultColumns.map((col) => ({
            ...col,
            isVisible: true
        }));
        setColumns(resetColumns);
        setSavedColumns(resetColumns);
    }, [defaultColumns, setColumns, setSavedColumns]);

    const onDragEndHandle = useCallback(
        (e: DragEndEvent) => {
            const { active, over } = e;
            if (!columns) return;
            if (active.id !== over?.id) {
                const oldIndex = columns.findIndex((c) => c.id === active.id);
                const newIndex = columns.findIndex((c) => c.id === over?.id);
                const newSet = arrayMove(columns, oldIndex, newIndex);
                setColumns(newSet);
                setSavedColumns(newSet);
            }
        },
        [columns, arrayMove, setColumns, setSavedColumns]
    );

    const tickerColumn = useMemo(() => columns.find((col) => col.id === ScreenerCol.ID), [columns]);
    const reorderableColumns = useMemo(() => columns.filter((col) => col.id !== ScreenerCol.ID), [columns]);

    return (
        <>
            <div className="flex items-center gap-2 mt-2">
                <Columns3 size={20} />
                <p className="text-sm/normal font-semibold">Columns</p>
                <TWTooltip>
                    <TWTooltipTrigger>
                        <div className="hover-transition cursor-pointer hover:opacity-80">
                            <RotateCw size={18} onClick={handleReset} />
                        </div>
                    </TWTooltipTrigger>
                    <TWTooltipContent>
                        <p className="text-xs/4 font-semibold">Reset column settings to default</p>
                    </TWTooltipContent>
                </TWTooltip>
            </div>
            <p className="text-xs/4 text-gray-500 my-2">
                Drag columns to reorder them and use checkboxes to show/hide columns.
            </p>

            {/* Fixed Ticker Column */}
            {tickerColumn && (
                <div className="flex min-h-[46px] items-center py-1 px-2 border-b border-white/12">
                    <GripVertical size={20} className="cursor-not-allowed mr-1" />
                    <div className="flex flex-1 mx-1 gap-2">
                        <TWCheckbox id="ticker" checked={false} disabled className="!opacity-40 hover:ring-0" />
                        <TWLabel htmlFor="ticker" className="text-xs !opacity-40">
                            {tickerColumn.title}
                        </TWLabel>
                    </div>
                </div>
            )}

            {/* Reorderable Columns */}
            <DndContext onDragEnd={onDragEndHandle}>
                {reorderableColumns?.map((column) => (
                    <SortableContext
                        key={column.id}
                        items={reorderableColumns.map((r) => r.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        <ColumnRow
                            column={column}
                            watchlistsAmount={reorderableColumns.length ?? 0}
                            handleVisibilityChange={handleVisibilityChange}
                        />
                    </SortableContext>
                ))}
            </DndContext>
        </>
    );
};
