import { apiClient as api } from '@/api';
import type { ApiResponse } from '@/api/types';

export interface AuditChange {
  field: string;
  oldValue?: string | null;
  newValue?: string | null;
}

export interface BaseAuditLog {
  id: string;
  action: string;
  userId?: string;
  timestamp: string;
  details?: string;
  changes?: AuditChange[];
}

export interface IdentityAuditLog extends BaseAuditLog {
  userEmail?: string;
  performedBy?: string;
  performedByEmail?: string;
  performedByName?: string;
  ipAddress?: string;
  status?: string; // "SUCCESS" | "FAILURE"
  category?: string;
  sequenceNumber?: number;
  previousHash?: string;
  hash?: string;
}

export interface AuditIntegrityIssue {
  auditLogId: string;
  sequenceNumber?: number;
  reason: string;
}

export interface AuditIntegrityResponse {
  valid: boolean;
  totalRecords: number;
  verifiedRecords: number;
  issues: AuditIntegrityIssue[];
  verifiedAt: string;
  message: string;
}

export interface SecurityAlert {
  id: string;
  alertType: string;
  severity: string;
  message: string;
  action?: string;
  performedBy?: string;
  ipAddress?: string;
  auditLogId?: string;
  createdAt: string;
  dispatched: boolean;
}

export interface PropertyAuditLog extends BaseAuditLog {
  propertyId: string;
  previousValue?: string | null;
  newValue?: string | null;
}

export interface ProfileAuditLog extends BaseAuditLog {
  personId: string;
  changedBy?: string;
}

export interface AccessControlAuditLog {
  id: string;
  action: string;
  roleId: string;
  roleCode: string;
  performedBy: string;
  performedByEmail?: string;
  performedByName?: string;
  timestamp: string;
  details?: string;
  ipAddress?: string;
}

export const auditService = {
  /**
   * Identity Audit Logs (Formerly /audit/logs)
   */
  async getIdentityAudit(filters: {
    userId?: string;
    action?: string;
    status?: string;
    category?: string;
    from?: string;
    to?: string;
    page?: number;
    pageSize?: number;
  }): Promise<ApiResponse<IdentityAuditLog[]>> {
    const response = await api.get<ApiResponse<IdentityAuditLog[]>>('/users/audit', {
      params: filters,
    });
    return response.data;
  },

  async verifyIdentityAuditIntegrity(): Promise<ApiResponse<AuditIntegrityResponse>> {
    const response = await api.get<ApiResponse<AuditIntegrityResponse>>('/users/audit/verify');
    return response.data;
  },

  async exportIdentityAuditCsv(filters: {
    userId?: string;
    action?: string;
    status?: string;
    category?: string;
    from?: string;
    to?: string;
  }): Promise<Blob> {
    const response = await api.get('/users/audit/export', {
      params: filters,
      responseType: 'blob',
    });
    return response.data as Blob;
  },

  async getIdentitySecurityAlerts(
    page = 0,
    pageSize = 20
  ): Promise<ApiResponse<SecurityAlert[]>> {
    const response = await api.get<ApiResponse<SecurityAlert[]>>('/users/audit/alerts', {
      params: { page, pageSize },
    });
    return response.data;
  },

  /**
   * Property Audit Logs
   */
  async getPropertyAudit(filters: {
    propertyId?: string;
    userId?: string;
    action?: string;
    from?: string;
    to?: string;
    page?: number;
    pageSize?: number;
  }): Promise<ApiResponse<PropertyAuditLog[]>> {
    const response = await api.get<ApiResponse<PropertyAuditLog[]>>('/properties/audit', {
      params: filters,
    });
    return response.data;
  },

  /**
   * Profile Audit Logs (Formerly /audit-logs)
   */
  async getProfileAudit(filters: {
    personId?: string;
    changedBy?: string;
    action?: string;
    from?: string;
    to?: string;
    page?: number;
    pageSize?: number;
  }): Promise<ApiResponse<ProfileAuditLog[]>> {
    const response = await api.get<ApiResponse<ProfileAuditLog[]>>('/persons/audit', {
      params: filters,
    });
    return response.data;
  },

  /**
   * Access Control Audit Logs (/roles/audit)
   */
  async getAccessControlAudit(filters: {
    roleId?: string;
    roleCode?: string;
    action?: string;
    category?: string;
    from?: string;
    to?: string;
    page?: number;
    pageSize?: number;
  }): Promise<ApiResponse<AccessControlAuditLog[]>> {
    const response = await api.get<ApiResponse<AccessControlAuditLog[]>>('/roles/audit', {
      params: filters,
    });
    return response.data;
  },
};
