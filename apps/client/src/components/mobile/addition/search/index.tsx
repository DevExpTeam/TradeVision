// import { vizDrawerOpenAtom } from '@optionswatch/client/atom/screener/settings';
// import { screenerRowAtom } from '@optionswatch/client/atom/visualizer';
// // import VisualizerSearch from '@optionswatch/client/components/pages/visualizer/search';
// // import { InputSimulate, SearchWrapper } from '@optionswatch/client/components/pages/visualizer/search/styled';
// import { useAtom, useAtomValue } from 'jotai';
// import { Fragment } from 'react';

// interface MobileSearchProps {
//     mini?: boolean;
// }

// function MobileSearch(props: MobileSearchProps) {
//     const { mini } = props;
//     const [visualizerSearchDrawerOpen, setVisualizerSearchDrawerOpen] = useAtom(vizDrawerOpenAtom);
//     const selectedScreenerRow = useAtomValue(screenerRowAtom);

//     return (
//         <Fragment>
//             {/* <InputSimulate
//                 hasInput={!!selectedScreenerRow}
//                 mini={mini}
//                 onClick={() => setVisualizerSearchDrawerOpen(true)}
//             >
//                 {!mini && <SearchOutlinedIcon fontSize="small" />}
//                 {mini && selectedScreenerRow ? selectedScreenerRow.id : 'Search'}
//             </InputSimulate>

//             <Drawer open={visualizerSearchDrawerOpen} anchor="top" onClose={() => setVisualizerSearchDrawerOpen(false)}>
//                 <SearchWrapper>
//                     <VisualizerSearch useBackButton closeSearchBox={() => setVisualizerSearchDrawerOpen(false)} />
//                 </SearchWrapper>
//             </Drawer> */}
//         </Fragment>
//     );
// }

// export default MobileSearch;
