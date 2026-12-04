import api from './axios';
import { fetchAll } from './list';

export const getUsers = () => fetchAll('/users/all', 'users');
export const addUser = (payload) => api.post('/users/add', payload);
export const updateUser = (id, payload) => api.patch(`/users/${id}`, payload);
export const deleteUser = (id) => api.delete(`/users/${id}`);
