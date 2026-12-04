import { cn } from "../../../utils/helper";

function Table({ className, ...props }) {
    return (
        <div
            data-slot="table-container"
            className="relative w-full overflow-x-auto"
        >
            <table
                data-slot="table"
                className={cn(
                    "w-full caption-bottom text-sm text-neutral-900 dark:text-neutral-100",
                    className
                )}
                {...props}
            />
        </div>
    );
}

function TableHeader({ className, ...props }) {
    return (
        <thead
            data-slot="table-header"
            className={cn(
                "bg-neutral-50/80 dark:bg-neutral-900/60 [&_tr]:border-b [&_tr]:border-neutral-200 dark:[&_tr]:border-neutral-800",
                className
            )}
            {...props}
        />
    );
}

function TableBody({ className, ...props }) {
    return (
        <tbody
            data-slot="table-body"
            className={cn("[&_tr:last-child]:border-0", className)}
            {...props}
        />
    );
}

function TableFooter({ className, ...props }) {
    return (
        <tfoot
            data-slot="table-footer"
            className={cn(
                "border-t border-neutral-200 bg-neutral-50 font-medium text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-100 [&>tr]:last:border-b-0",
                className
            )}
            {...props}
        />
    );
}

function TableRow({ className, ...props }) {
    return (
        <tr
            data-slot="table-row"
            className={cn(
                "border-b border-neutral-200 transition-colors hover:bg-neutral-100/80 dark:border-neutral-800 dark:hover:bg-neutral-800/60 data-[state=selected]:bg-neutral-100 dark:data-[state=selected]:bg-neutral-800/90 [&:has([aria-expanded='true'])]:bg-neutral-100/80 dark:[&:has([aria-expanded='true'])]:bg-neutral-800/60",
                className
            )}
            {...props}
        />
    );
}

function TableHead({ className, ...props }) {
    return (
        <th
            data-slot="table-head"
            className={cn(
                "h-10 px-3 text-left align-middle text-xs font-semibold tracking-wider text-neutral-500 uppercase whitespace-nowrap dark:text-neutral-400 [&:has([role=checkbox])]:pr-0",
                className
            )}
            {...props}
        />
    );
}

function TableCell({ className, ...props }) {
    return (
        <td
            data-slot="table-cell"
            className={cn(
                "p-3 align-middle whitespace-nowrap text-neutral-700 dark:text-neutral-300 [&:has([role=checkbox])]:pr-0",
                className
            )}
            {...props}
        />
    );
}

function TableCaption({ className, ...props }) {
    return (
        <caption
            data-slot="table-caption"
            className={cn(
                "mt-4 text-sm text-neutral-500 dark:text-neutral-400",
                className
            )}
            {...props}
        />
    );
}

export {
    Table,
    TableHeader,
    TableBody,
    TableFooter,
    TableHead,
    TableRow,
    TableCell,
    TableCaption,
};