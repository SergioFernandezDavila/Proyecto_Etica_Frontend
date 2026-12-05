
import { apiClient as api } from '@/api';
import type {
  RescheduleRequest,
  RescheduleResponse,
  Visit,
} from '@/types/reschedule';

const rescheduleService = {
  async reschedule(
    visitId: string,
    payload: RescheduleRequest,
    _agentId?: string
  ): Promise<RescheduleResponse> {
    const response = await api.post<{ data: RescheduleResponse }>(
      `/visits/${visitId}/reschedule`,
      payload
    );
    return response.data.data;
  },

  async getRescheduledVisits(visitId: string): Promise<Visit[]> {
    const { data } = await api.get<Visit[]>(`/visits/${visitId}/rescheduled`);
    return data;
  },

  async getVisitById(visitId: string, _agentId?: string): Promise<Visit> {
    const { data } = await api.get<Visit>(`/visits/${visitId}`);
    return data;
  },
};

export default rescheduleService;
