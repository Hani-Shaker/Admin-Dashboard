import api from './axios';

// Tolerate different response shapes: [..] / { users: [..] } / { data: [..] }
const toList = (d) =>
  Array.isArray(d) ? d : d?.users || d?.data?.users || (Array.isArray(d?.data) ? d.data : []);

export const getUsers = async () => toList((await api.get('/users/all')).data);
export const addUser = (payload) => api.post('/users/add', payload);
export const updateUser = (id, payload) => api.patch(`/users/${id}`, payload);
export const deleteUser = (id) => api.delete(`/users/${id}`);
