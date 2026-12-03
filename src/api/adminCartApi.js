import api from './axios';

export const getAdminCarts = async (page = 1) => {
  const { data } = await api.get('/orders/admin/carts', {
    params: { page }
  });

  return data;
};