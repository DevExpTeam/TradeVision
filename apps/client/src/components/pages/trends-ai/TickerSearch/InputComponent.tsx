// import { FC, useCallback, useState } from 'react';
// import { useAtom, useSetAtom } from 'jotai';

// import {
//     isSidebarExpandedAtom,
//     trendsWidgetActiveTickerAtom,
//     trendsWidgetActiveTickerEAtom,
//     trendsWidgetSearchedTickerAtom
// } from '@optionswatch/client/atom/trends-ai';

// import { TickerSearchInput } from '@optionswatch/client/components/common/ticker-search-input';
// import { SearchComponent } from './SearchComponent';
// import { InputWrapper, TickerInput } from './styled';

// import { ReactComponent as SearchIcon } from '../../../../../public/images/search.svg';

// interface IProps {
//     useAutoFocus: boolean;
//     onRowClick?: () => void;
// }

// export const InputComponent: FC<IProps> = ({ useAutoFocus, onRowClick }) => {
//     const setActiveTicker = useSetAtom(trendsWidgetActiveTickerAtom);
//     const setSearchedTicker = useSetAtom(trendsWidgetSearchedTickerAtom);
//     const [isSidebarExpanded] = useAtom(isSidebarExpandedAtom);

//     const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

//     const submitSearch = useCallback(
//         (ticker: string) => {
//             setSearchedTicker(ticker);
//             setActiveTicker(ticker);
//             onRowClick?.();
//         },
//         [setSearchedTicker, setActiveTicker, onRowClick]
//     );

//     useAtom(trendsWidgetActiveTickerEAtom);

//     return (
//         <InputWrapper
//             ref={(node) => {
//                 setAnchorEl(node as HTMLElement);
//             }}
//             sx={{
//                 zIndex: isSidebarExpanded ? '100' : '-5'
//             }}
//         >
//             <TickerSearchInput
//                 sx={{
//                     opacity: isSidebarExpanded ? '1' : '0'
//                 }}
//                 InputComponent={(props) => (
//                     <TickerInput
//                         type="text"
//                         startAdornment={<SearchIcon />}
//                         name="ticker"
//                         placeholder="Search for a ticker"
//                         disableUnderline
//                         autoComplete="off"
//                         {...props}
//                     />
//                 )}
//                 SearchComponent={(props) => {
//                     return anchorEl ? <SearchComponent onSearchRowClick={submitSearch} {...props} /> : null;
//                 }}
//                 useAutoFocus={useAutoFocus}
//                 resetSearchAfterResultClick={false}
//                 onInputClear={() => setSearchedTicker(undefined)}
//                 onSubmitSearch={(row) => {
//                     submitSearch(row.id);
//                     setAnchorEl(null);
//                 }}
//                 clearFilterValueOnSubmit={false}
//                 closeSearchBoxOnSubmit
//             />
//         </InputWrapper>
//     );
// };
