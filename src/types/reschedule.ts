
import type { EventType, EventStatus } from './visitCalendar';

export type { EventType, EventStatus };

export interface ReassignmentHistory {
  requestId: string;
  previousAgentId: string;
  newAgentId: string;
  reason: string;
  reassignedAt?: string;
}

export interface ReschedulingHistory {
  newVisitId: string;
  previousStartTime: string;
  previousEndTime: string;
  newStartTime: string;
  newEndTime: string;
  rescheduledByAgentId: string;
  rescheduledAt?: string;
}

export interface Visit {
  id: string;

  propertyId: string;

  propertyName: string;

  propertyAddress?: string;

  clientId?: string;

  clientName?: string;

  agentId: string;

  agentName: string;

  vehicleId?: string;

  startTime: string;

  endTime: string;

  travelTimeGo?: number;

  travelTimeBack?: number;

  type: EventType;

  status: EventStatus;

  notes?: string;

  ownEvent: boolean;

  createdAt: string;

  reassignmentHistory?: ReassignmentHistory[];

  originVisitId?: string;

  reschedulingHistory?: ReschedulingHistory[];

  resultado?: 'INTERESADO' | 'NO_INTERESADO' | 'PENDIENTE';
  observaciones?: string;
  fechaRegistroResultado?: string;
}

export interface RescheduleRequest {
  newStartTime: string;

  newEndTime: string;

  notes?: string;
}

export interface RescheduleResponse {
  newVisitId: string;

  propertyId: string;

  propertyName: string;

  propertyAddress?: string;

  clientId?: string;

  clientName?: string;

  agentId: string;

  agentName: string;

  startTime: string;

  endTime: string;

  type: EventType;

  status: EventStatus;

  notes?: string;

  ownEvent?: boolean;

  createdAt: string;

  originVisitId: string;

  message: string;
}

export interface AvailabilityError {
  error: string;
}
