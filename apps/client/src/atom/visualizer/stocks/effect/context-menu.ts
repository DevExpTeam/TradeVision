import { useCallback, useEffect, useState } from 'react';

export default function useContextMenu(container: HTMLElement | null, onClose: () => void) {
    const [anchorPoint, setAnchorPoint] = useState({ x: 0, y: 0 });
    const [show, setShow] = useState(false);

    const handleContextMenu = useCallback(
        (event: MouseEvent) => {
            event.preventDefault();
            setAnchorPoint({ x: event.pageX, y: event.pageY });
            setShow(true);
        },
        [setShow, setAnchorPoint]
    );

    const handleClick = useCallback(() => {
        if (!show) return;
        setShow(false);
        onClose();
    }, [show]);

    const close = () => {
        setShow(false);
        onClose();
    };

    useEffect(() => {
        if (container == null) return;
        container.addEventListener('mousedown', handleClick);
        container.addEventListener('contextmenu', handleContextMenu);
        return () => {
            container.removeEventListener('mousedown', handleClick);
            container.removeEventListener('contextmenu', handleContextMenu);
        };
    });

    return { anchorPoint, show, close };
}
