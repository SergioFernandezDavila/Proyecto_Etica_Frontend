import { apiClient as api } from '@/api';

export interface RegisterResultadoPayload {
  resultado: 'INTERESADO' | 'NO_INTERESADO' | 'PENDIENTE';
  observaciones?: string;
  mileage?: number;
}

export async function registerVisitResult(
  visitId: string,
  payload: RegisterResultadoPayload,
  _agentId?: string
) {
  const response = await api.patch(`/visits/${visitId}/resultado`, payload);
  return response.data.data; // Devuelve la visita actualizada
}
