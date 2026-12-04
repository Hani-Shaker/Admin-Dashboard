import * as React from 'react';

import { cn } from '../../../utils/helper';

const AvatarContext = React.createContext(null);

function Avatar({ className, children, ...props }) {
    const [imageLoadingStatus, setImageLoadingStatus] = React.useState('idle');

    return (
        <AvatarContext.Provider
            value={{ imageLoadingStatus, setImageLoadingStatus }}
        >
            <span
                data-slot="avatar"
                className={cn(
                    'relative flex size-8 shrink-0 overflow-hidden rounded-full',
                    className
                )}
                {...props}
            >
                {children}
            </span>
        </AvatarContext.Provider>
    );
}

function AvatarImage({ className, src, onLoadingStatusChange, ...props }) {
    const context = React.useContext(AvatarContext);
    const [status, setStatus] = React.useState('idle');

    React.useLayoutEffect(() => {
        if (!src) {
            setStatus('error');
            context?.setImageLoadingStatus('error');
            onLoadingStatusChange?.('error');
            return;
        }

        let isMounted = true;
        const image = new window.Image();

        const updateStatus = (nextStatus) => {
            if (!isMounted) return;
            setStatus(nextStatus);
            context?.setImageLoadingStatus(nextStatus);
            onLoadingStatusChange?.(nextStatus);
        };

        updateStatus('loading');
        image.onload = () => updateStatus('loaded');
        image.onerror = () => updateStatus('error');
        image.src = src;

        return () => {
            isMounted = false;
        };
    }, [src]);

    if (status !== 'loaded') return null;

    return (
        <img
            data-slot="avatar-image"
            src={src}
            className={cn('aspect-square size-full', className)}
            {...props}
        />
    );
}

function AvatarFallback({ className, delayMs, children, ...props }) {
    const context = React.useContext(AvatarContext);
    const [canRender, setCanRender] = React.useState(delayMs === undefined);

    React.useEffect(() => {
        if (delayMs === undefined) return;
        const timer = setTimeout(() => setCanRender(true), delayMs);
        return () => clearTimeout(timer);
    }, [delayMs]);

    if (!canRender || context?.imageLoadingStatus === 'loaded') {
        return null;
    }

    return (
        <span
            data-slot="avatar-fallback"
            className={cn(
                'bg-muted flex size-full items-center justify-center rounded-full',
                className
            )}
            {...props}
        >
            {children}
        </span>
    );
}

export { Avatar, AvatarImage, AvatarFallback };
