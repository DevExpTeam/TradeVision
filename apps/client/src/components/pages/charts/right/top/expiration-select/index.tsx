import { expirationDateAtom, expirationDateOptionsAtom } from '@optionswatch/client/atom/visualizer';
import ScrollPagination from '@optionswatch/client/components/common/scroll-pagination';
import { TWButton } from '@optionswatch/client/ui';
import { getDayOfWeek } from '@optionswatch/utils';
import { useAtom, useAtomValue } from 'jotai';

function ExpirationDateSelect() {
    // const isMobile = useAtomValue(isMobileAtom);
    // const [showMobileExpDateSelect, setShowMobileExpDateSelect] = useAtom(showMobileExpDateSelectAtom);
    // const closePopupSelect = () => setShowMobileExpDateSelect(false);
    const [expirationDate, setExpirationDate] = useAtom(expirationDateAtom);
    const expirationDateOptions = useAtomValue(expirationDateOptionsAtom);

    const updateExpirationDateHandler = (expirationDate: string) => {
        setExpirationDate(expirationDate);
    };

    // if (isMobile) {
    //     return (
    //         <MobilePopup open={showMobileExpDateSelect} onOpenChange={closePopupSelect}>
    //             <MobilePopupBox>
    //                 <MobilePopupTitle>Expiration Date</MobilePopupTitle>
    //                 {expirationDateOptions?.map(({ month, year, dates }, key) => (
    //                     <Fragment key={key}>
    //                         {dates.map((date) => {
    //                             const expirationDays = getDTE(date);

    //                             return (
    //                                 <MobileSelector
    //                                     key={date}
    //                                     selected={expirationDate === date}
    //                                     onClick={() => {
    //                                         closePopupSelect();
    //                                         updateExpirationDateHandler(date);
    //                                     }}
    //                                 >
    //                                     <Box>{date.replace(/-/g, '/')}</Box>
    //                                     <Box>
    //                                         {expirationDays && expirationDays < 5
    //                                             ? roundTo(expirationDays, 1)
    //                                             : Math.ceil(expirationDays ?? -1)}
    //                                         D
    //                                     </Box>
    //                                 </MobileSelector>
    //                             );
    //                         })}
    //                     </Fragment>
    //                 ))}
    //             </MobilePopupBox>
    //         </MobilePopup>
    //     );
    // }

    return (
        <ScrollPagination>
            {expirationDateOptions?.map(({ month, year, dates }, key) => {
                return (
                    <div key={key} className="flex flex-col items-center flex-1 whitespace-nowrap">
                        <span className="w-full py-1 bg-palette-gray-800 text-palette-gray-500 text-center text-[11px] rounded-sm leading-4">
                            {`${month}'${year.slice(-2)}`}
                        </span>
                        <div className="flex pt-2 px-5">
                            {dates.map((date: string) => {
                                const isFriday = getDayOfWeek(date) === 'Fri';
                                const isSelected = expirationDate === date;
                                return (
                                    <TWButton
                                        key={date}
                                        className="px-[10px] py-[2px] rounded-sm text-[11px] leading-4 bg-transparent text-palette-gray-500 data-selected:text-palette-white data-selected:bg-palette-gray-700 hover:opacity-80"
                                        data-selected={isSelected || undefined}
                                        onClick={() => updateExpirationDateHandler(date)}
                                        title={`${new Date(date).getUTCDate()}'${month}'${year.slice(-2)}`}
                                    >
                                        {new Date(date).getUTCDate()}
                                    </TWButton>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </ScrollPagination>
    );
}

export default ExpirationDateSelect;
