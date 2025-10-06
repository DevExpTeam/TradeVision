// import { FC } from 'react';
// import { CircularProgress, Typography } from '@mui/material';

// import { EmptyResults, SearchRow, SearchWrapper, TickerLabel } from './styled';
// import { ScreenerTickerName } from '@optionswatch/common';

// import { ReactComponent as NoResultsIcon } from '../../../../../public/images/no-results.svg';

// interface IProps {
//     searching: boolean;
//     searchResults: Array<ScreenerTickerName>;
//     filterValue: string;
//     onClose: () => void;
//     onSearchRowClick: (id: ScreenerTickerName['id']) => void;
//     visible?: boolean;
// }

// export const SearchComponent: FC<IProps> = ({
//     filterValue,
//     searchResults,
//     searching,
//     onClose,
//     onSearchRowClick,
//     visible = true
// }) => {
//     return filterValue && visible ? (
//         <SearchWrapper>
//             {searching ? (
//                 <CircularProgress sx={{ margin: 'auto' }} size={24} />
//             ) : searchResults?.length ? (
//                 searchResults?.map(({ id, name }) => (
//                     <SearchRow
//                         key={id}
//                         onClick={() => {
//                             onSearchRowClick(id);
//                             onClose();
//                         }}
//                     >
//                         <TickerLabel>
//                             <Typography variant="caption">{id}</Typography>
//                         </TickerLabel>
//                         <Typography variant="caption" title={name}>
//                             {name}
//                         </Typography>
//                     </SearchRow>
//                 ))
//             ) : (
//                 <EmptyResults>
//                     <NoResultsIcon />
//                     <Typography variant="body1">No results found</Typography>
//                     <Typography variant="caption">
//                         Try adjusting your filters or entering a different company name or ticker.
//                     </Typography>
//                 </EmptyResults>
//             )}
//         </SearchWrapper>
//     ) : null;
// };
