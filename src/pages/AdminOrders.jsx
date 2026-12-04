import { useEffect , useMemo} from 'react';
import { OrdersTable } from '../components/orders/OrdersTable';
import { useOrders } from '../hooks/use-orders';
import { getAdminOrders } from '../api/orders';
import { getErrorMessage } from '../api/axios';
import { OrdersCounter } from '../components/Orders/OrdersCounter';

export default function AdminOrders() {
    const { orders, filters, isLoading } = useOrders();

    const currentPage = useOrders((state) => state.currentPage);
    const pageSize = useOrders((state) => state.pageSize);
    const searchQuery = useOrders((state) => state.searchQuery);
    const statusFilter = useOrders((state) => state.statusFilter);
    const paymentMethodFilter = useOrders((state) => state.paymentMethodFilter);
    const setOrdersResponse = useOrders((state) => state.setOrdersResponse);
    const setIsLoading = useOrders((state) => state.setIsLoading);

    useEffect(() => {
        async function fetchAdminOrders() {
            setIsLoading(true);
            try {
                const params = new URLSearchParams({
                    page: String(currentPage),
                    limit: String(pageSize),
                });
                if (searchQuery) params.set('search', searchQuery);
                if (statusFilter !== 'all') params.set('status', statusFilter);
                if (paymentMethodFilter !== 'all') {
                    params.set('paymentMethod', paymentMethodFilter);
                }

                const data = await getAdminOrders(params);
                if (data.success) {
                    setOrdersResponse(data);
                }
            } catch (error) {
                const errorMessage = getErrorMessage(error);
                console.error('Error fetching admin orders:', errorMessage);
            } finally {
                setIsLoading(false);
            }
        }

        fetchAdminOrders();
    }, [
        currentPage,
        pageSize,
        searchQuery,
        statusFilter,
        paymentMethodFilter,
        setOrdersResponse,
        setIsLoading,
    ]);

    // check if there is any active filterapplied
    const hasActiveFilters = Boolean(
        filters?.search?.trim() ||
        (filters?.status && filters.status !== "all") ||
        filters?.dateFrom ||
        filters?.dateTo
    );

    // optional: sum of filtered orders' total price
    const filteredRevenue = useMemo(
        () =>
            orders.reduce(
                (sum, order) => sum + Number(order.totalPrice ?? order.total ?? 0),
                0
            ),
        [orders]
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-medium tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                        Admin Management
                    </span>
                    <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-neutral-100">
                        Orders
                    </h1>
                </div>

                <OrdersCounter
                    totalOrders={orders.length}
                    totalRevenue={filteredRevenue}
                    hasActiveFilters={hasActiveFilters}
                    isLoading={isLoading}
                    className="w-full sm:w-auto sm:min-w-[260px]"
                />
            </div>

            <OrdersTable />
        </div>
    );
}
