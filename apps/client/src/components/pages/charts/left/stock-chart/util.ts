import { MutableRefObject, RefObject, useEffect } from 'react';

export const useOutsideClick = (ref: RefObject<HTMLElement> | MutableRefObject<undefined>, callback: () => void) => {
    useEffect(() => {
        // @ts-ignore
        const handleClickOutside = ({ target }) => {
            if (ref.current && !ref.current.contains(target)) {
                callback();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [ref, callback]);
};
