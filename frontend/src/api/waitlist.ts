import client from './client';
import { WaitlistRequest, WaitlistResponse } from '../types/waitlist';

export const waitlistApi = {
  join: (data: WaitlistRequest) => client.post<WaitlistResponse>('/api/waitlist', data),
  leave: (id: number) => client.delete(`/api/waitlist/${id}`),
  getMyWaitlist: () => client.get<WaitlistResponse[]>('/api/waitlist'),
};
