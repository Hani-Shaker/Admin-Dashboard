import * as React from 'react';
import { CheckIcon } from 'lucide-react';

import { cn } from '../../../utils/helper';

function Checkbox({
    className,
    checked: controlledChecked,
    defaultChecked = false,
    onCheckedChange,
    disabled = false,
    onClick,
    ...props
}) {
    const [uncontrolledChecked, setUncontrolledChecked] =
        React.useState(defaultChecked);

    const isControlled = controlledChecked !== undefined;
    const checked = isControlled ? controlledChecked : uncontrolledChecked;
    const isChecked = checked === true;

    const handleClick = (e) => {
        if (disabled) return;
        onClick?.(e);
        const nextChecked = !isChecked;
        if (!isControlled) {
            setUncontrolledChecked(nextChecked);
        }
        onCheckedChange?.(nextChecked);
    };

    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={isChecked}
            data-slot="checkbox"
            data-state={isChecked ? "checked" : "unchecked"}
            data-disabled={disabled ? "" : undefined}
            disabled={disabled}
            onClick={handleClick}
            className={cn(
                "peer inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-neutral-300 bg-white text-transparent shadow-xs transition-colors outline-none hover:border-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-400 data-[state=checked]:border-neutral-900 data-[state=checked]:bg-neutral-900 data-[state=checked]:text-white dark:border-neutral-700 dark:bg-neutral-900 dark:hover:border-neutral-600 dark:focus-visible:ring-neutral-600 dark:data-[state=checked]:border-neutral-100 dark:data-[state=checked]:bg-neutral-100 dark:data-[state=checked]:text-neutral-900 aria-invalid:border-red-500 aria-invalid:ring-2 aria-invalid:ring-red-500/20 disabled:cursor-not-allowed disabled:opacity-50",
                className
            )}
            {...props}
        >
            {isChecked && (
                <span
                    data-slot="checkbox-indicator"
                    data-state="checked"
                    className="flex items-center justify-center text-current"
                >
                    <CheckIcon className="size-3 stroke-[3]" />
                </span>
            )}
        </button>
    );
}

export { Checkbox };
