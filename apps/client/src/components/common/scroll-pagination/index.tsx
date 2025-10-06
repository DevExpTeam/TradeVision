import { TWButton } from '@optionswatch/client/ui';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';

const arrowSvg = (
    <svg xmlns="http://www.w3.org/2000/svg" width="8" height="20" viewBox="0 0 8 20" fill="none">
        <path
            d="M6.24806 13.0614L1.74038 10.4319C1.40963 10.239 1.40963 9.76105 1.74038 9.56811L6.24806 6.93863C6.58139 6.74419 7 6.98462 7 7.37052L7 12.6295C7 13.0154 6.58139 13.2558 6.24806 13.0614Z"
            fill="#6C6E78"
        />
    </svg>
);

export default function ScrollPagination({ children }: { children: ReactNode }) {
    const [pageNumber, setPageNumber] = useState(0);
    const [pageTotal, setPageTotal] = useState(1);
    const [pageWidth, setPageWidth] = useState(0);
    const contentRef = useRef<HTMLDivElement>(null);

    const onPreviousPage = () => {
        setPageNumber((pageNumber) => (pageNumber === 0 ? pageNumber : pageNumber - 1));
    };
    const onNextPage = () => {
        setPageNumber((pageNumber) => (pageNumber === pageTotal - 1 ? pageNumber : pageNumber + 1));
    };

    const computedPaginationParams = useCallback(() => {
        if (!contentRef.current) {
            return;
        }
        const { width: containerWidth } = (contentRef.current.parentElement as HTMLDivElement).getBoundingClientRect();
        const { width: contentWidth } = contentRef.current.getBoundingClientRect();

        const pageWidth = containerWidth - 50; // -50px to prevent some dates from being cut off

        setPageWidth(pageWidth);
        setPageTotal(contentWidth > containerWidth ? Math.ceil(contentWidth / pageWidth) : 1);
    }, [contentRef.current]);

    useEffect(() => {
        computedPaginationParams();
        window.addEventListener('resize', computedPaginationParams, false);

        return () => window.removeEventListener('resize', computedPaginationParams);
    }, [contentRef.current]);

    useEffect(() => {
        if (children) {
            computedPaginationParams();
        }
    }, [children]);

    useEffect(() => {
        // catches the case where we switch to a ticker with less dates
        if (pageNumber > pageTotal - 1) {
            setPageNumber(pageTotal - 1);
        }
    }, [pageTotal]);

    return (
        <div className="relative flex items-center w-full overflow-hidden">
            <TWButton
                className="absolute bottom-0 z-10 w-5 h-5 p-0 bg-gray-900"
                disabled={pageNumber === 0}
                onClick={onPreviousPage}
            >
                {arrowSvg}
            </TWButton>
            <div className="relative flex-auto overflow-hidden h-[52px]">
                <div
                    className="absolute top-0 left-0 flex flex-nowrap gap-[3px] transition-[left] duration-200"
                    style={{ left: -pageWidth * pageNumber }}
                    ref={contentRef}
                >
                    {children}
                </div>
            </div>
            <TWButton
                className="absolute bottom-0 right-0 z-10 w-5 h-5 p-0 bg-gray-900 [&_svg]:rotate-180"
                disabled={pageNumber === pageTotal - 1}
                onClick={onNextPage}
            >
                {arrowSvg}
            </TWButton>
        </div>
    );
}
