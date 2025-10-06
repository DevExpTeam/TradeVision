import { useEffect } from 'react';

export function useKeyHandler(handler: (e: KeyboardEvent) => void) {
    useEffect(() => {
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [handler]);

    return null;
}
