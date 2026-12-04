import { Package, Filter } from "lucide-react";
import { cn } from "../../../utils/helper";
import { Skeleton } from "../ui/skeleton";

export function OrdersCounter({
    totalOrders = 0,
    totalRevenue,
    hasActiveFilters = false,
    isLoading = false,
    className,
}) {
    return (
        <div
            data-slot="orders-summary-card"
            className={cn(
                "flex items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-xs transition-colors dark:border-neutral-800 dark:bg-neutral-900",
                className
            )}
        >
            <div className="space-y-1">
                <div className="flex items-center gap-2">
                    {hasActiveFilters && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                            <Filter className="size-2.5" />
                            Filtered
                        </span>
                    )}
                </div>

                {isLoading ? (
                    <Skeleton className="h-8 w-24" />
                ) : (
                    <div className="flex items-baseline gap-2">
                        <p className="text-2xl font-bold tracking-tight text-neutral-900 tabular-nums dark:text-neutral-100">
                            {totalOrders.toLocaleString()}
                        </p>
                        <span className="text-xs text-neutral-500 dark:text-neutral-400">
                            {totalOrders === 1 ? "order" : "orders"}
                        </span>
                    </div>
                )}

                {typeof totalRevenue === "number" && !isLoading && (
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Total value:{" "}
                        <span className="font-semibold text-neutral-800 tabular-nums dark:text-neutral-200">
                            ${totalRevenue.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}
                        </span>
                    </p>
                )}
            </div>

            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-800/80 dark:text-neutral-300">
                <Package className="size-5" />
            </div>
        </div>
    );
}