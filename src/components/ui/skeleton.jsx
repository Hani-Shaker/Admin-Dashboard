import { cn } from '../../../utils/helper';

function Skeleton({ className, ...props }) {
    return (
        <div
            data-slot="skeleton"
            className={cn(
                "animate-pulse rounded-md bg-neutral-200 dark:bg-neutral-800",
                className
            )}
            {...props}
        />
    );
}
export { Skeleton };
