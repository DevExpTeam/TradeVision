import { useEffect, useState } from 'react';

/**
 *  Returns a copy of the value that will update after the delay or after the event loop finishes animations
 *  Good for state updates that cause compute, but also need to update the UI immediately
 */
export function useDebouncedState(value: any, delay?: number) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}
