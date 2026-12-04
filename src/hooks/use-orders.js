// import { create } from "zustand";
// import { getAdminOrders } from "../api/orders";
// const orders = await getAdminOrders();
// const initialOrders = Array.isArray(orders?.orders) ? orders.orders : [];
// export const useOrders = create((set) => ({
//     orders: initialOrders,
//     total: initialOrders.length,
//     currentPage: 1,
//     totalPages: Math.max(1, Math.ceil(initialOrders.length / 8)),
//     pageSize: 8,
//     isLoading: false,
//     searchQuery: "",
//     statusFilter: "all",
//     dateFilter: "all",
//     paymentMethodFilter: "all",
//     periodFilter: "30days",

//     setOrdersResponse: (data) =>
//         set((state) => {
//             const list = Array.isArray(data?.orders) ? data.orders : [];
//             const total =
//                 typeof data?.total === "number" ? data.total : list.length;
//             const totalPages =
//                 typeof data?.totalPages === "number" && data.totalPages > 0
//                     ? data.totalPages
//                     : Math.max(1, Math.ceil(total / state.pageSize));
//             const currentPage =
//                 typeof data?.currentPage === "number" && data.currentPage > 0
//                     ? data.currentPage
//                     : 1;
//             return {
//                 orders: list,
//                 total,
//                 currentPage,
//                 totalPages,
//             };
//         }),

//     setCurrentPage: (page) => set({ currentPage: page }),
//     setPageSize: (size) => set({ pageSize: size, currentPage: 1 }),
//     setIsLoading: (isLoading) => set({ isLoading }),

//     setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
//     setStatusFilter: (status) => set({ statusFilter: status, currentPage: 1 }),
//     setDateFilter: (date) => set({ dateFilter: date, currentPage: 1 }),
//     setPaymentMethodFilter: (method) =>
//         set({ paymentMethodFilter: method, currentPage: 1 }),
//     setPeriodFilter: (period) => set({ periodFilter: period }),
//     clearAllFilters: () =>
//         set({
//             searchQuery: "",
//             statusFilter: "all",
//             dateFilter: "all",
//             paymentMethodFilter: "all",
//             currentPage: 1,
//         }),
// }));

import { create } from "zustand";

export const useOrders = create((set) => ({
    orders: [],
    total: 0,
    currentPage: 1,
    totalPages: 1,
    pageSize: 8,
    isLoading: true,
    searchQuery: "",
    statusFilter: "all",
    dateFilter: "all",
    paymentMethodFilter: "all",
    periodFilter: "30days",

    setOrdersResponse: (data) =>
        set((state) => {
            const list = Array.isArray(data?.orders) ? data.orders : [];
            const total =
                typeof data?.total === "number" ? data.total : list.length;
            const totalPages =
                typeof data?.totalPages === "number" && data.totalPages > 0
                    ? data.totalPages
                    : Math.max(1, Math.ceil(total / state.pageSize));
            const currentPage =
                typeof data?.currentPage === "number" && data.currentPage > 0
                    ? data.currentPage
                    : 1;
            return {
                orders: list,
                total,
                currentPage,
                totalPages,
            };
        }),

    // Inside useOrders = create((set) => ({ ... }))
    updateOrderStatus: async (orderId, status) => {
        const response = await fetch(`/order/admin/${orderId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                // Authorization: `Bearer ${token}`, // include if your API uses a bearer token
            },
            credentials: "include",
            body: JSON.stringify({ status }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data?.message || "Failed to update order status");
        }

        const updatedOrder = data.order || data;

        set((state) => ({
            orders: state.orders.map((order) =>
                order._id === orderId
                    ? {
                        ...order,
                        ...updatedOrder,
                        status: updatedOrder.status || status,
                        updatedAt: updatedOrder.updatedAt || new Date().toISOString(),
                    }
                    : order
            ),
        }));

        return updatedOrder;
    },

    setCurrentPage: (page) => set({ currentPage: page }),
    setPageSize: (size) => set({ pageSize: size, currentPage: 1 }),
    setIsLoading: (isLoading) => set({ isLoading }),

    setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
    setStatusFilter: (status) => set({ statusFilter: status, currentPage: 1 }),
    setDateFilter: (date) => set({ dateFilter: date, currentPage: 1 }),
    setPaymentMethodFilter: (method) =>
        set({ paymentMethodFilter: method, currentPage: 1 }),
    setPeriodFilter: (period) => set({ periodFilter: period }),
    clearAllFilters: () =>
        set({
            searchQuery: "",
            statusFilter: "all",
            dateFilter: "all",
            paymentMethodFilter: "all",
            currentPage: 1,
        }),
}));

