import api from './axios';
import { Employee } from '../types';

export async function fetchUsers() {
  return api.get<Employee[]>('/api/users');
}

export async function createUser(data: Partial<Employee> & { password: string }) {
  return api.post('/api/users', data);
}

export async function updateUser(id: string, data: Partial<Employee> & { password?: string }) {
  return api.put(`/api/users/${id}`, data);
}

export async function deleteUser(id: string) {
  return api.delete(`/api/users/${id}`);
}