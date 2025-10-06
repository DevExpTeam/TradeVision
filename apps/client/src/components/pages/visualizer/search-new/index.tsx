// import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
// import { InputAdornment, OutlinedInput, SvgIcon } from '@mui/material';
// import { tickerNameListAggAtom } from '@optionswatch/client/atom/screener';
// import { filterAndSortTickerName } from '@optionswatch/client/atom/screener/util';
// import { localTickerAtom, tickerAtom } from '@optionswatch/client/atom/visualizer';
// import { ScreenerRecord, ScreenerTickerName } from '@optionswatch/common';
// import { useAtomValue, useSetAtom } from 'jotai';
// import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
// import FilterEmit from './filter-emit';

// import { noSearchIcon } from '@optionswatch/client/components/common/icons/no-search';
// import { queryClientAtom } from 'jotai-tanstack-query';
// import Router from 'next/router';
// import * as S from './styled';

// interface IProps {
//     onClose: () => void;
// }

// function VisualizerSearchNew({ onClose }: IProps) {
//     const { tickerNameList } = useAtomValue(tickerNameListAggAtom);
//     const ticker = useAtomValue(tickerAtom);
//     const setLocalTicker = useSetAtom(localTickerAtom);
//     const queryClient = useAtomValue(queryClientAtom);

//     const [searching, setSearching] = useState(false);
//     const [searchResults, setSearchResults] = useState<Array<ScreenerTickerName>>([]);
//     const [filterValue, setFilterValue] = useState('');
//     const inputRef = useRef<HTMLInputElement>(null);

//     const onChangeHandle = (e: ChangeEvent<HTMLInputElement>) => {
//         setFilterValue(e.target.value);
//     };

//     const onSelectTickerHandle = async (row: ScreenerTickerName) => {
//         if (row.id == ticker) {
//             onClose();
//             return;
//         }

//         Router.replace({
//             pathname: Router.pathname,
//             query: {
//                 ...Router.query,
//                 ticker: row.id
//             }
//         });

//         setLocalTicker(row.id);
//         onClose();
//     };

//     useEffect(() => {
//         if (!tickerNameList) {
//             return;
//         }
//         setSearching(true);

//         if (filterValue) {
//             const filteredByTicker: ScreenerTickerName[] = [];
//             const filteredByName: ScreenerTickerName[] = [];

//             tickerNameList.forEach((stock) => {
//                 const { ticker, name } = filterAndSortTickerName(stock as ScreenerRecord, filterValue.toUpperCase());
//                 if (ticker) {
//                     if (stock.id === filterValue.toUpperCase()) {
//                         filteredByTicker.unshift(stock);
//                     } else {
//                         filteredByTicker.push(stock);
//                     }
//                 } else if (name) {
//                     filteredByName.push(stock);
//                 }
//             });
//             setSearchResults([...filteredByTicker, ...filteredByName]);
//         } else {
//             setSearchResults([]);
//         }

//         setSearching(false);
//     }, [filterValue]);

//     useEffect(() => {
//         if (inputRef?.current) {
//             inputRef.current.focus();
//         }

//         return () => {
//             setFilterValue('');
//             FilterEmit.set('');
//         };
//     }, []);

//     const onInputKeyDown = useCallback(
//         (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//             const submitSearch = (row: ScreenerTickerName) => {
//                 setFilterValue('');
//                 FilterEmit.set('');
//                 onSelectTickerHandle(row);
//             };

//             if (filterValue && e.key === 'Enter') {
//                 // User can submit search by pressing "Enter" if there is only one search result
//                 // or in case if row id or name exactly matches search string
//                 if (searchResults.length === 1) {
//                     submitSearch(searchResults[0]);
//                 } else {
//                     searchResults.forEach((row) => {
//                         if (
//                             row.id.toLowerCase() === filterValue.toLowerCase() ||
//                             row.name?.toLowerCase() === filterValue.toLowerCase()
//                         ) {
//                             submitSearch(row);
//                         }
//                     });
//                 }
//             }
//         },
//         [filterValue, searchResults]
//     );

//     return (
//         <>
//             <S.InputWrapper>
//                 <OutlinedInput
//                     autoFocus
//                     startAdornment={
//                         <InputAdornment position="start">
//                             <SearchOutlinedIcon sx={{ color: '#6C6E78' }} fontSize="small" />
//                         </InputAdornment>
//                     }
//                     placeholder="Search"
//                     value={filterValue}
//                     onChange={onChangeHandle}
//                     onKeyDown={onInputKeyDown}
//                     inputRef={inputRef}
//                     size="small"
//                     sx={{ height: 32, fontSize: 14 }}
//                     onBlur={() => {
//                         onClose();
//                     }}
//                 />
//             </S.InputWrapper>
//             {!!filterValue && (
//                 <S.SearchBoxWrapper>
//                     <S.SearchList>
//                         {!searching && !!filterValue && !searchResults.length && (
//                             <S.Empty>
//                                 <SvgIcon>{noSearchIcon}</SvgIcon>
//                                 No search results
//                             </S.Empty>
//                         )}
//                         {searchResults?.map((row) => (
//                             <S.SearchListItem
//                                 key={row.id}
//                                 onMouseDown={(e) => e.preventDefault()} // prevent onBlur
//                                 onClick={(e) => {
//                                     onSelectTickerHandle(row);
//                                 }}
//                             >
//                                 <S.TickerId>{row.id}</S.TickerId>
//                                 <S.TickerName>{row.name}</S.TickerName>
//                             </S.SearchListItem>
//                         ))}
//                     </S.SearchList>
//                 </S.SearchBoxWrapper>
//             )}
//         </>
//     );
// }

// export default VisualizerSearchNew;
