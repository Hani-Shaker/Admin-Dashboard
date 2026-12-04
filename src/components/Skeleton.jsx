export function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />;
}

const card = 'rounded-2xl border border-line bg-surface';

// Page title block
export function HeaderSkeleton() {
  return (
    <div className={`${card} p-6`}>
      <Skeleton className="mb-3 h-3 w-28" />
      <Skeleton className="h-7 w-56" />
    </div>
  );
}

export function StatCardsSkeleton({ count = 3, className = 'sm:grid-cols-2 xl:grid-cols-3' }) {
  return (
    <div className={`grid gap-4 ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`${card} p-6`}>
          <Skeleton className="mb-5 h-10 w-10 rounded-xl" />
          <Skeleton className="mb-3 h-3 w-1/2" />
          <Skeleton className="h-7 w-2/5" />
        </div>
      ))}
    </div>
  );
}

// Table rows
export function TableSkeleton({ rows = 6, cols = 4, className = '' }) {
  return (
    <div role="status" aria-label="Loading" className={`w-full p-5 ${className}`}>
      {Array.from({ length: rows }, (_, r) => (
        <div
          key={r}
          className="grid gap-5 border-b border-line py-5 last:border-b-0"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: cols }, (_, c) => (
            <Skeleton key={c} className="h-[18px] w-[85%]" />
          ))}
        </div>
      ))}
    </div>
  );
}

// A card wrapping a table skeleton
export function TableCardSkeleton(props) {
  return (
    <div className={`${card} overflow-hidden`}>
      <TableSkeleton {...props} />
    </div>
  );
}

// Card with a few text lines
export function ListCardSkeleton({ lines = 4 }) {
  return (
    <div className={`${card} p-6`}>
      <Skeleton className="mb-2 h-3 w-24" />
      <Skeleton className="mb-6 h-6 w-48" />
      <div className="space-y-3">
        {Array.from({ length: lines }, (_, i) => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}
      </div>
    </div>
  );
}

// Whole-page skeletons
export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-6">
      <HeaderSkeleton />
      <StatCardsSkeleton count={6} />
      <div className="grid gap-6 lg:grid-cols-2">
        <ListCardSkeleton lines={3} />
        <ListCardSkeleton lines={4} />
      </div>
      <ListCardSkeleton lines={4} />
    </div>
  );
}

export function OrdersSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto max-w-7xl space-y-6 p-4">
      <HeaderSkeleton />
      <div className={`${card} flex gap-4 p-4`}>
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-40" />
      </div>
      <TableCardSkeleton rows={7} cols={6} />
    </div>
  );
}

export function FormSkeleton({ fields = 6 }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-6">
      <HeaderSkeleton />
      <div className={`${card} grid gap-5 p-6 sm:grid-cols-2`}>
        {Array.from({ length: fields }, (_, i) => (
          <div key={i}>
            <Skeleton className="mb-2 h-3 w-24" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
