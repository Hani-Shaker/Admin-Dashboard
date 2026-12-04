import api from './axios';
import { fetchAll } from './list';

export const getAdminOrders = () => fetchAll('/orders/admin', 'orders');

export const updateOrderStatus = (id, status) => api.patch(`/orders/admin/${id}/status`, { status });
