// import { GenericTable } from '@optionswatch/client/components/common/table';
// import React from 'react';
// import data from '../../../../../../public/homepage-table-data.json';
// import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
// import { columns } from './columns';
// import { TableWrapper } from './styled';

// export type Record = {
//     Symbol: string;
//     Name: string;
//     'Buy & Hold Returns': string;
//     'TrendsAI Returns': string;
//     Difference: string;
//     'Start Date': string;
//     'End Date': string;
// };

// enum Col {
//     SYMBOL = 'Symbol',
//     NAME = 'Name',
//     BUY_AND_HOLD_RETURNS = 'Buy & Hold Returns',
//     TRENDS_AI_RETURNS = 'TrendsAI Returns',
//     START_DATE = 'Start Date',
//     END_DATE = 'End Date',
//     TRENDS_AI_OUTPERFOMANCE = 'TrendsAI  Outperformance'
// }

// export const TrendsAiTable = () => {
//     const table = useReactTable({
//         data,
//         columns,
//         getCoreRowModel: getCoreRowModel()
//     });

//     return (
//         <TableWrapper className="table-wrapper">
//             <GenericTable<Record, Col>
//                 onTickerSearchChange={() => {}}
//                 setIsSearchInputActive={() => {}}
//                 isSearchInputActive={false}
//                 isFetching={false}
//                 isRefetching={false}
//                 table={table}
//                 columnsTooltips={{}}
//                 filterOptions={{}}
//                 setOpenedRow={() => {}}
//                 totalMatches={data.length}
//             />
//         </TableWrapper>
//     );
// };
