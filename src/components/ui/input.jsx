import * as React from 'react';

import { cn } from '../../../utils/helper';

function Input({ className, type, ...props }) {
    return (
        <input
            type={type}
            data-slot="input"
            className={cn(
                "flex h-9 w-full min-w-0 rounded-md border border-neutral-200 bg-white px-3 py-1 text-base text-neutral-900 shadow-xs transition-[color,box-shadow] outline-none placeholder:text-neutral-400 selection:bg-neutral-900 selection:text-white file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-neutral-900 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:selection:bg-neutral-100 dark:selection:text-neutral-900 dark:file:text-neutral-100",
                "focus-visible:border-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-400/30 dark:focus-visible:border-neutral-600 dark:focus-visible:ring-neutral-600/30",
                "aria-invalid:border-red-500 aria-invalid:ring-2 aria-invalid:ring-red-500/20 dark:aria-invalid:border-red-500 dark:aria-invalid:ring-red-400/20",
                className
            )}
            {...props}
        />
    );
}

export { Input };
