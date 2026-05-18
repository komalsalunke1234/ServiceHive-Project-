import api from './axios'
import { DashboardCharts, DashboardStats, ILead, LeadNote, PaginatedResponse } from '../types'

export async function fetchLeads(params: Record<string, unknown>) {
  return api.get<PaginatedResponse<ILead>>('/api/leads', { params });
}

export async function createLead(data: Partial<ILead>){
  return api.post('/api/leads', data);
}

export async function updateLead(id: string, data: Partial<ILead>){
  return api.put(`/api/leads/${id}`, data);
}

export async function deleteLead(id: string){
  return api.delete(`/api/leads/${id}`);
}

export async function getLead(id: string){
  return api.get(`/api/leads/${id}`);
}

export async function assignLead(id: string, assignedTo: string){
  return api.put(`/api/leads/${id}/assign`, { assignedTo });
}

export async function addLeadNote(id: string, message: string, type: string = 'note'){
  return api.post(`/api/leads/${id}/notes`, { message, type });
}

export async function fetchLeadNotes(id: string){
  return api.get<LeadNote[]>(`/api/leads/${id}/notes`);
}

export async function scheduleFollowUp(id: string, payload: { scheduledFor: string; reminder?: string }){
  return api.post(`/api/leads/${id}/followups`, payload);
}

export async function fetchLeadStats(){
  return api.get<DashboardStats>('/api/dashboard/stats');
}

export async function fetchLeadCharts(){
  return api.get<DashboardCharts>('/api/dashboard/charts');
}

export async function exportLeads(params: Record<string, unknown> = {}){
  return api.get('/api/leads/export', { params, responseType: 'blob' });
}
