import api from './axios';
import { DashboardCharts, DashboardStats } from '../types';

export async function getDashboardStats() {
  return api.get<DashboardStats>('/api/dashboard/stats');
}

export async function getDashboardCharts() {
  return api.get<DashboardCharts>('/api/dashboard/charts');
}