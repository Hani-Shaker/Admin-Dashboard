import { useMemo, useState } from 'react';
import {
    ArrowUpDown,
    Calendar,
    CheckCircle,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    CircleDot,
    Clock,
    Loader2,
    MoreHorizontal,
    Search,
    Upload,
    Download,
    XCircle,
    Truck,
} from 'lucide-react';

import { toast } from 'react-toastify';

import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import { Skeleton } from '../ui/skeleton';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { OrderDetailModal } from './OrderDetailsModal';
// import { OrderEditModal } from './orders/OrderEditModal';
import { Input } from '../ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../ui/table';
import { cn } from '../../../utils/helper';
import { useOrders } from '../../hooks/use-orders';

const dateFilterLabels = {
    all: 'All Dates',
    today: 'Today',
    yesterday: 'Yesterday',
    last7days: 'Last 7 days',
    last30days: 'Last 30 days',
};

const paymentMethodLabels = {
    cash: 'Cash',
    card: 'Card',
    wallet: 'Wallet',
    bank_transfer: 'Bank Transfer',
};

const paymentStatusStyles = {
    paid: 'text-emerald-600',
    pending: 'text-amber-600',
    failed: 'text-red-600',
    refunded: 'text-muted-foreground',
};

const statusConfig = {
    confirmed: {
        label: 'Confirmed',
        icon: CheckCircle2,
        className: 'text-emerald-600',
        bgClass:
            'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800',
    },
    pending: {
        label: 'Pending',
        icon: Clock,
        className: 'text-amber-600',
        bgClass:
            'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800',
    },
    processing: {
        label: 'Processing',
        icon: Loader2,
        className: 'text-blue-600',
        bgClass:
            'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800',
    },
    cancelled: {
        label: 'Cancelled',
        icon: XCircle,
        className: 'text-red-600',
        bgClass: 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800',
    },
    shipped: {
        label: 'Shipped',
        icon: Truck,
        className: 'text-cyan-600',
        bgClass:
            'bg-cyan-50 dark:bg-cyan-950/30 border-cyan-200 dark:border-cyan-800',
    },
    delivered: {
        label: 'Delivered',
        icon: CheckCircle,
        className: 'text-emerald-600',
        bgClass:
            'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800',
    },
    returned: {
        label: 'Returned',
        icon: ChevronLeft,
        className: 'text-rose-600',
        bgClass:
            'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800',
    },
};

function getInitials(name = '') {
    const parts = name.trim().split(/\s+/);
    if (!parts[0]) return '?';
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function formatOrderDate(isoString) {
    if (!isoString) return '-';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
    });
}

function getItemsCount(items) {
    if (!Array.isArray(items)) return 0;
    return items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

function getVisiblePages(current, total) {
    if (total <= 5) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }
    if (current <= 3) {
        return [1, 2, 3, 4, '...', total];
    }
    if (current >= total - 2) {
        return [1, '...', total - 3, total - 2, total - 1, total];
    }
    return [1, '...', current - 1, current, current + 1, '...', total];
}

export function OrdersTable({
    showFilters = true,
    onPageChange,
    onPageSizeChange,
}) {
    const allOrders = useOrders((state) => state.orders);

    // for cancelling and order
    const cancelOrder = useOrders((state) => state.cancelOrder);
    const [selectedOrder, setSelectedOrder] = useState(null);

    //for editing Order's status
    const [editingOrder, setEditingOrder] = useState(null);

    const totalFromStore = useOrders((state) => state.total);
    const currentPage = useOrders((state) => state.currentPage);
    const totalPagesFromStore = useOrders((state) => state.totalPages);
    const pageSize = useOrders((state) => state.pageSize);

    const isLoading = useOrders((state) => state.isLoading);

    const setCurrentPage = useOrders((state) => state.setCurrentPage);
    const setPageSize = useOrders((state) => state.setPageSize);

    // filtering by search
    const searchQuery = useOrders((state) => state.searchQuery);
    const setSearchQuery = useOrders((state) => state.setSearchQuery);

    // filtering by status
    const statusFilter = useOrders((state) => state.statusFilter);
    const setStatusFilter = useOrders((state) => state.setStatusFilter);

    // filtering by date
    const dateFilter = useOrders((state) => state.dateFilter);
    const setDateFilter = useOrders((state) => state.setDateFilter);

    // filtering by payment method
    const paymentMethodFilter = useOrders((state) => state.paymentMethodFilter);
    const setPaymentMethodFilter = useOrders(
        (state) => state.setPaymentMethodFilter
    );

    // clearing filters
    const clearAllFilters = useOrders((state) => state.clearAllFilters);

    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [selectedRows, setSelectedRows] = useState({});

    // detect whether paginating `orders` or sent the full dataset
    const isServerPaginated = totalFromStore > allOrders.length;

    const filteredOrders = useMemo(() => {
        const now = Date.now();
        const day = 24 * 60 * 60 * 1000;
        const query = searchQuery.trim().toLowerCase();

        return allOrders.filter((order) => {
            const customerName = order.shippingAddress?.fullName || '';
            const phone = order.shippingAddress?.phone || '';
            const city = order.shippingAddress?.city || '';

            const matchesSearch =
                query === '' ||
                order._id?.toLowerCase().includes(query) ||
                order.transactionId?.toLowerCase().includes(query) ||
                customerName.toLowerCase().includes(query) ||
                phone.toLowerCase().includes(query) ||
                city.toLowerCase().includes(query) ||
                order.items?.some((item) => item.name?.toLowerCase().includes(query));

            const matchesStatus =
                statusFilter === 'all' ||
                order.status?.toLowerCase() === statusFilter.toLowerCase();

            const matchesPaymentMethod =
                paymentMethodFilter === 'all' ||
                order.paymentMethod?.toLowerCase() ===
                paymentMethodFilter.toLowerCase();

            let matchesDate = true;
            if (dateFilter !== 'all') {
                const timestamp = order.createdAt
                    ? new Date(order.createdAt).getTime()
                    : NaN;

                if (Number.isNaN(timestamp)) {
                    matchesDate = false;
                } else {
                    const startOfToday = new Date().setHours(0, 0, 0, 0);
                    const startOfYesterday = startOfToday - day;

                    switch (dateFilter) {
                        case 'today':
                            matchesDate = timestamp >= startOfToday;
                            break;
                        case 'yesterday':
                            matchesDate =
                                timestamp >= startOfYesterday && timestamp < startOfToday;
                            break;
                        case 'last7days':
                            matchesDate = timestamp >= now - 7 * day;
                            break;
                        case 'last30days':
                            matchesDate = timestamp >= now - 30 * day;
                            break;
                    }
                }
            }

            return (
                matchesSearch && matchesStatus && matchesPaymentMethod && matchesDate
            );
        });
    }, [allOrders, searchQuery, statusFilter, paymentMethodFilter, dateFilter]);

    const sortedOrders = useMemo(() => {
        if (!sortConfig.key) return filteredOrders;

        return [...filteredOrders].sort((a, b) => {
            let aVal;
            let bVal;

            if (sortConfig.key === 'createdAt') {
                aVal = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                bVal = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            } else if (sortConfig.key === 'itemsCount') {
                aVal = getItemsCount(a.items);
                bVal = getItemsCount(b.items);
            } else {
                aVal = a[sortConfig.key];
                bVal = b[sortConfig.key];
            }

            if (aVal == null) return 1;
            if (bVal == null) return -1;

            if (typeof aVal === 'number' && typeof bVal === 'number') {
                return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
            }

            const comparison = String(aVal).localeCompare(String(bVal));
            return sortConfig.direction === 'asc' ? comparison : -comparison;
        });
    }, [filteredOrders, sortConfig]);

    const totalEntries = isServerPaginated ? totalFromStore : sortedOrders.length;
    const pageCount = isServerPaginated
        ? Math.max(1, totalPagesFromStore)
        : Math.max(1, Math.ceil(sortedOrders.length / pageSize));
    const safePage = Math.min(Math.max(1, currentPage), pageCount);

    const visibleOrders = useMemo(() => {
        if (isServerPaginated) return sortedOrders;
        const start = (safePage - 1) * pageSize;
        return sortedOrders.slice(start, start + pageSize);
    }, [isServerPaginated, sortedOrders, safePage, pageSize]);

    const handlePageSelect = (nextPage) => {
        const clamped = Math.min(Math.max(1, nextPage), pageCount);
        setCurrentPage(clamped);
        onPageChange?.(clamped);
    };

    const handlePageSizeSelect = (nextSize) => {
        setPageSize(nextSize);
        onPageSizeChange?.(nextSize);
    };

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }));
    };

    const allPageSelected =
        visibleOrders.length > 0 &&
        visibleOrders.every((order) => !!selectedRows[order._id]);

    const toggleAllPageRows = (checked) => {
        setSelectedRows((prev) => {
            const next = { ...prev };
            visibleOrders.forEach((order) => {
                if (checked) {
                    next[order._id] = true;
                } else {
                    delete next[order._id];
                }
            });
            return next;
        });
    };

    const toggleRow = (id, checked) => {
        setSelectedRows((prev) => {
            const next = { ...prev };
            if (checked) {
                next[id] = true;
            } else {
                delete next[id];
            }
            return next;
        });
    };

    const canPreviousPage = safePage > 1;
    const canNextPage = safePage < pageCount;
    const startEntry = totalEntries === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const endEntry = Math.min(safePage * pageSize, totalEntries);
    const visiblePages = getVisiblePages(safePage, pageCount);

    return (
        <div className="rounded-xl border border-border bg-card w-full overflow-hidden">
            {showFilters && (
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-b border-border p-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative w-full md:w-auto">
                            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Search ID, customer, item..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-8 h-9 w-full md:w-[220px]"
                            />
                        </div>

                        {/* Calender dropdown menu */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" className="h-9 gap-2">
                                    <Calendar className="size-4" />
                                    {dateFilterLabels[dateFilter]}
                                    <ChevronDown className="size-4 text-muted-foreground" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                {Object.keys(dateFilterLabels).map((key) => (
                                    <DropdownMenuCheckboxItem
                                        key={key}
                                        checked={dateFilter === key}
                                        onCheckedChange={() => setDateFilter(key)}
                                    >
                                        {dateFilterLabels[key]}
                                    </DropdownMenuCheckboxItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Status dropdown menu */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" className="h-9 gap-2">
                                    <CircleDot className="size-4" />
                                    {statusFilter === 'all'
                                        ? 'All Status'
                                        : statusConfig[statusFilter]?.label || statusFilter}
                                    <ChevronDown className="size-4 text-muted-foreground" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                <DropdownMenuCheckboxItem
                                    checked={statusFilter === 'all'}
                                    onCheckedChange={() => setStatusFilter('all')}
                                >
                                    All Status
                                </DropdownMenuCheckboxItem>
                                <DropdownMenuSeparator />
                                {Object.entries(statusConfig).map(([key, config]) => {
                                    const StatusIcon = config.icon;
                                    return (
                                        <DropdownMenuCheckboxItem
                                            key={key}
                                            checked={statusFilter === key}
                                            onCheckedChange={() => setStatusFilter(key)}
                                        >
                                            <div className="flex items-center gap-2">
                                                <StatusIcon
                                                    className={cn('size-3.5', config.className)}
                                                />
                                                {config.label}
                                            </div>
                                        </DropdownMenuCheckboxItem>
                                    );
                                })}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Payment methods dropdown menu */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" className="h-9 gap-2">
                                    {paymentMethodFilter === 'all'
                                        ? 'Payment'
                                        : paymentMethodLabels[paymentMethodFilter] ||
                                        paymentMethodFilter}
                                    <ChevronDown className="size-4 text-muted-foreground" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                <DropdownMenuGroup>
                                    <DropdownMenuLabel className="text-xs">
                                        Payment Method
                                    </DropdownMenuLabel>
                                </DropdownMenuGroup>
                                <DropdownMenuSeparator />
                                <DropdownMenuCheckboxItem
                                    checked={paymentMethodFilter === 'all'}
                                    onCheckedChange={() => setPaymentMethodFilter('all')}
                                >
                                    All Methods
                                </DropdownMenuCheckboxItem>
                                {Object.entries(paymentMethodLabels).map(([value, label]) => (
                                    <DropdownMenuCheckboxItem
                                        key={value}
                                        checked={paymentMethodFilter === value}
                                        onCheckedChange={() => setPaymentMethodFilter(value)}
                                    >
                                        {label}
                                    </DropdownMenuCheckboxItem>
                                ))}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={clearAllFilters}>
                                    Clear all filters
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    {/* import & Export buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" size="sm" className="h-9 gap-2">
                            <Upload className="size-4" />
                            Import
                        </Button>

                        <Button variant="outline" size="sm" className="h-9 gap-2">
                            <Download className="size-4" />
                            Export
                        </Button>
                    </div>
                </div>
            )}

            {/* Main Table contetn */}
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50">
                            <TableHead className="w-10">
                                <Checkbox
                                    checked={allPageSelected}
                                    onCheckedChange={(value) => toggleAllPageRows(!!value)}
                                    aria-label="Select all"
                                />
                            </TableHead>
                            <TableHead className="text-muted-foreground font-medium">
                                <button
                                    type="button"
                                    onClick={() => handleSort('_id')}
                                    className="inline-flex items-center gap-1 hover:text-foreground"
                                >
                                    Order ID
                                    <ArrowUpDown className="size-3.5" />
                                </button>
                            </TableHead>
                            <TableHead className="text-muted-foreground font-medium">
                                Customer
                            </TableHead>
                            <TableHead className="text-muted-foreground font-medium">
                                <button
                                    type="button"
                                    onClick={() => handleSort('itemsCount')}
                                    className="inline-flex items-center gap-1 hover:text-foreground"
                                >
                                    Items
                                    <ArrowUpDown className="size-3.5" />
                                </button>
                            </TableHead>
                            <TableHead className="text-muted-foreground font-medium">
                                <button
                                    type="button"
                                    onClick={() => handleSort('totalPrice')}
                                    className="inline-flex items-center gap-1 hover:text-foreground"
                                >
                                    Total Price
                                    <ArrowUpDown className="size-3.5" />
                                </button>
                            </TableHead>
                            <TableHead className="text-muted-foreground font-medium">
                                Payment
                            </TableHead>
                            <TableHead className="text-muted-foreground font-medium">
                                <button
                                    type="button"
                                    onClick={() => handleSort('createdAt')}
                                    className="inline-flex items-center gap-1 hover:text-foreground"
                                >
                                    Created At
                                    <ArrowUpDown className="size-3.5" />
                                </button>
                            </TableHead>
                            <TableHead className="text-muted-foreground font-medium">
                                Status
                            </TableHead>
                            <TableHead className="w-12 text-right" />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            Array.from({ length: pageSize }).map((_, idx) => (
                                <TableRow key={idx}>
                                    <TableCell>
                                        <Skeleton className="size-4" />
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton className="h-4 w-20" />
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2.5">
                                            <Skeleton className="size-7 rounded-full" />
                                            <div className="space-y-1">
                                                <Skeleton className="h-3.5 w-24" />
                                                <Skeleton className="h-3 w-14" />
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton className="h-4 w-16" />
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton className="h-4 w-16" />
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton className="h-5 w-24" />
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton className="h-4 w-24" />
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton className="h-5 w-20" />
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton className="ml-auto size-7" />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : visibleOrders.length > 0 ? (
                            visibleOrders.map((order) => {
                                const isSelected = !!selectedRows[order._id];
                                const fullName =
                                    order.shippingAddress?.fullName || 'Unknown Customer';
                                const city = order.shippingAddress?.city;
                                const firstItemImage = order.items?.[0]?.image;
                                const itemsCount = getItemsCount(order.items);
                                const statusKey = order.status?.toLowerCase();
                                const config = statusConfig[statusKey] || {
                                    label: order.status || 'Unknown',
                                    icon: CircleDot,
                                    className: 'text-muted-foreground',
                                    bgClass: 'bg-muted border-border',
                                };
                                const StatusIcon = config.icon;
                                const methodKey = order.paymentMethod?.toLowerCase();
                                const methodLabel =
                                    paymentMethodLabels[methodKey] || order.paymentMethod || '-';
                                const payStatusKey = order.paymentStatus?.toLowerCase();

                                return (
                                    <TableRow
                                        key={order._id}
                                        data-state={isSelected ? 'selected' : undefined}
                                    >
                                        <TableCell>
                                            <Checkbox
                                                checked={isSelected}
                                                onCheckedChange={(value) =>
                                                    toggleRow(order._id, !!value)
                                                }
                                                aria-label={`Select order ${order._id}`}
                                            />
                                        </TableCell>

                                        <TableCell>
                                            <span
                                                title={order._id}
                                                className="font-mono text-xs font-medium text-muted-foreground"
                                            >
                                                #{order._id?.slice(-8).toUpperCase()}
                                            </span>
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex items-center gap-2.5">
                                                <Avatar className="size-7">
                                                    <AvatarFallback className="text-xs bg-gray-300">
                                                        {getInitials(fullName)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-medium leading-tight">
                                                        {fullName}
                                                    </span>
                                                    {city && (
                                                        <span className="text-xs text-muted-foreground">
                                                            {city}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                {firstItemImage && (
                                                    <Avatar className="size-6 rounded">
                                                        <AvatarImage
                                                            src={firstItemImage}
                                                            alt={order.items?.[0]?.name || 'Product'}
                                                        />
                                                        <AvatarFallback className="rounded text-[10px]">
                                                            {itemsCount}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                )}
                                                <span className="text-sm text-muted-foreground">
                                                    {itemsCount} {itemsCount === 1 ? 'item' : 'items'}
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                <span className="text-muted-foreground">$</span>
                                                <span className="text-sm font-medium">
                                                    {Number(order.totalPrice || 0).toLocaleString(
                                                        undefined,
                                                        {
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2,
                                                        }
                                                    )}
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <span className="inline-flex px-2 py-0.5 text-xs font-medium capitalize bg-muted rounded text-muted-foreground">
                                                    {methodLabel}
                                                </span>
                                                {order.paymentStatus && (
                                                    <span
                                                        className={cn(
                                                            'text-xs capitalize font-medium',
                                                            paymentStatusStyles[payStatusKey] ||
                                                            'text-muted-foreground'
                                                        )}
                                                    >
                                                        {order.paymentStatus}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <span className="text-sm text-muted-foreground">
                                                {formatOrderDate(order.createdAt)}
                                            </span>
                                        </TableCell>

                                        <TableCell>
                                            <div
                                                className={cn(
                                                    'inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-xs font-medium',
                                                    config.bgClass
                                                )}
                                            >
                                                <StatusIcon
                                                    className={cn('size-3.5', config.className)}
                                                />
                                                <span className={config.className}>{config.label}</span>
                                            </div>
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                        <span className="sr-only">Open menu</span>
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuGroup>
                                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    </DropdownMenuGroup>
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            navigator.clipboard.writeText(order._id)
                                                        }
                                                    >
                                                        Copy Order ID
                                                    </DropdownMenuItem>
                                                    {order.transactionId && (
                                                        <DropdownMenuItem
                                                            onClick={() =>
                                                                navigator.clipboard.writeText(
                                                                    order.transactionId
                                                                )
                                                            }
                                                        >
                                                            Copy Transaction ID
                                                        </DropdownMenuItem>
                                                    )}
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={() => setSelectedOrder(order)}
                                                    >
                                                        View Details
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        variant="destructive"
                                                        onClick={() => cancelOrder?.(order._id)}
                                                    >
                                                        Cancel Order
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={9} className="h-24 text-center">
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border p-4">
                <div className="flex items-center gap-4">
                    <Button
                        variant="outline"
                        size="icon"
                        className="size-8"
                        onClick={() => handlePageSelect(1)}
                        disabled={!canPreviousPage || isLoading}
                    >
                        <ChevronsLeft className="size-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        className="size-8"
                        onClick={() => handlePageSelect(safePage - 1)}
                        disabled={!canPreviousPage || isLoading}
                    >
                        <ChevronLeft className="size-4" />
                    </Button>

                    <div className="flex items-center gap-1">
                        {visiblePages.map((page, index) =>
                            page === '...' ? (
                                <span
                                    key={`ellipsis-${index}`}
                                    className="px-2 text-muted-foreground"
                                >
                                    ...
                                </span>
                            ) : (
                                <button
                                    key={page}
                                    type="button"
                                    disabled={isLoading}
                                    onClick={() => handlePageSelect(page)}
                                    className={cn(
                                        'size-8 rounded-lg text-sm font-semibold',
                                        safePage === page
                                            ? 'bg-muted text-foreground'
                                            : 'text-foreground hover:bg-muted'
                                    )}
                                >
                                    {page}
                                </button>
                            )
                        )}
                    </div>

                    <Button
                        variant="outline"
                        size="icon"
                        className="size-8"
                        onClick={() => handlePageSelect(safePage + 1)}
                        disabled={!canNextPage || isLoading}
                    >
                        <ChevronRight className="size-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        className="size-8"
                        onClick={() => handlePageSelect(pageCount)}
                        disabled={!canNextPage || isLoading}
                    >
                        <ChevronsRight className="size-4" />
                    </Button>
                </div>

                <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">
                        Showing {startEntry} to {endEntry} of {totalEntries} entries
                    </span>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="h-8 gap-2">
                                Show {pageSize}
                                <ChevronDown className="size-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            {[5, 8, 10, 20, 50].map((size) => (
                                <DropdownMenuItem
                                    key={size}
                                    onClick={() => handlePageSizeSelect(size)}
                                >
                                    Show {size}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            <OrderDetailModal
                selectedOrder={selectedOrder}
                onClose={() => setSelectedOrder(null)}
                onCancelOrder={(orderId) => cancelOrder?.(orderId)}
                onStatusUpdated={(updatedOrder) =>
                    setSelectedOrder((prev) =>
                        prev?._id === updatedOrder._id ? { ...prev, ...updatedOrder } : prev
                    )
                }
            />
        </div>
    );
}
