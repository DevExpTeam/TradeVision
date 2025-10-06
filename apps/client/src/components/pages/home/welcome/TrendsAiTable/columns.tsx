// import { createColumnHelper } from '@tanstack/react-table';

// import { ReactComponent as StarsIcon } from '../../../../../../public/images/stars.svg';
// import { Record } from '.';
// import Image from 'next/image';
// import { SymbolCellWrapper, SymbolIconWrapper, TrendsThWrapper } from './styled';

// const columnHelper = createColumnHelper<Partial<Record>>();

// export const columns = [
//     columnHelper.accessor('Symbol', {
//         header: 'Symbol',
//         cell: ({ getValue, row }) => {
//             const symbol = row.original.Symbol as string;
//             return (
//                 <SymbolCellWrapper>
//                     <SymbolIconWrapper>
//                         <Image src={`/images/sp-500/${symbol}.svg`} width={40} height={40} alt={symbol} />
//                     </SymbolIconWrapper>
//                     {getValue()}
//                 </SymbolCellWrapper>
//             );
//         },
//         enableColumnFilter: false
//     }),
//     columnHelper.accessor('Buy & Hold Returns', {
//         header: 'Buy & Hold',
//         cell: ({ getValue }) => {
//             const isPositive = Number(getValue()?.slice(0, -1)) > 0;
//             return <span style={{ color: isPositive ? '#1EB668' : '#FF2A2A' }}>{getValue()}</span>;
//         },
//         enableColumnFilter: false
//     }),
//     columnHelper.accessor('TrendsAI Returns', {
//         header: () => {
//             return (
//                 <TrendsThWrapper as="span">
//                     <StarsIcon />
//                     TrendsAI
//                 </TrendsThWrapper>
//             );
//         },
//         cell: ({ getValue }) => {
//             const isPositive = Number(getValue()?.slice(0, -1)) > 0;
//             return <span style={{ color: isPositive ? '#1EB668' : '#FF2A2A' }}>{getValue()}</span>;
//         },
//         enableColumnFilter: false
//     }),
//     columnHelper.accessor('Difference', {
//         header: 'Difference',
//         cell: ({ getValue }) => {
//             const isPositive = Number(getValue()?.slice(0, -1)) > 0;
//             return <span style={{ color: isPositive ? '#1EB668' : '#FF2A2A' }}>{getValue()}</span>;
//         },
//         enableColumnFilter: false
//     })
// ];
