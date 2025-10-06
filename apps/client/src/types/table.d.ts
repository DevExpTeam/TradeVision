import { TrendsAiVersion } from '@optionswatch/common';
import '@tanstack/react-table';

declare module '@tanstack/react-table' {
    interface ColumnMeta<TData extends RowData, TValue> {
        cellSearch?: boolean;
    }

    interface CellContext<TData extends RowData, TValue> {
        trendsAiVersion?: TrendsAiVersion;
    }
}
