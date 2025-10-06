// import Button from '@mui/material/Button';
// import Stack from '@mui/material/Stack';
// import { expectedMovePercentileAtom } from '@optionswatch/client/atom/visualizer';
// import { useAtom } from 'jotai';

// function ExpectedMoveSelect() {
//     const [percentileState, setPercentileState] = useAtom(expectedMovePercentileAtom);
//     return (
//         <Stack alignItems={'center'} mb={1}>
//             <Button
//                 variant={'ghost'}
//                 size={'small'}
//                 onClick={() => setPercentileState && setPercentileState('68')}
//                 sx={{ mx: 2, fontWeight: percentileState === '68' ? 700 : 400 }}
//                 color={`main${percentileState === '68' ? 'Selected' : ''}`}
//             >
//                 68%
//             </Button>
//             <Button
//                 variant={'ghost'}
//                 size={'small'}
//                 onClick={() => setPercentileState && setPercentileState('85')}
//                 sx={{ mx: 2, mt: 1, fontWeight: percentileState === '85' ? 700 : 400 }}
//                 color={`main${percentileState === '85' ? 'Selected' : ''}`}
//             >
//                 85%
//             </Button>
//         </Stack>
//     );
// }

// export default ExpectedMoveSelect;
