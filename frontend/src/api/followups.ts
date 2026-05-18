import api from './axios';
import { FollowUp } from '../types';

export async function fetchTodaysFollowUps() {
  return api.get<FollowUp[]>('/api/followups/today');
}

export async function fetchUpcomingFollowUps() {
  return api.get<FollowUp[]>('/api/followups/upcoming');
}