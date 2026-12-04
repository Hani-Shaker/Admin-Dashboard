import api from './axios';

export const cancelOrder = async (orderId) => {
    const { data } = await api.post(`/orders/cancel/${orderId}`);
    return data;
};

export const getAdminOrders = async (params = {}) => {
    const { data } = await api.get('/orders/admin', { params });
    return data;
}

export const getAdminOrder = async (orderId) => {
    const { data } = await api.get(`/orders/admin/${orderId}`);
    return data;
}