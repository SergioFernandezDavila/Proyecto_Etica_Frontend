import { apiClient as api } from '@/api';
import type { ApiResponse } from '@/api/types';

export type AccessType = 'MAC' | 'RBAC' | 'DAC';
export type ScopeType = 'ANY' | 'OWN' | 'ASSIGNED' | 'MATCHED';

export interface ModuleInfo {
  code: string;
  name: string;
  description: string;
  category: string;
}

export interface AccessTypeDefinition {
  code: AccessType;
  name: string;
  theoreticalDefinition: string;
  description: string;
}

export interface RoleMatrixModuleAccess {
  resource: string;
  accessType: AccessType;
  actions: string[];
  scope?: ScopeType;
}

export interface RoleMatrixRow {
  roleId: string;
  roleCode: string;
  roleName: string;
  roleDescription: string;
  roleType: 'SYSTEM' | 'CUSTOM';
  active: boolean;
  moduleAccess: Record<string, RoleMatrixModuleAccess>;
}

export interface RoleMatrixData {
  modules: ModuleInfo[];
  availableActions: string[];
  accessTypes: AccessTypeDefinition[];
  roles: RoleMatrixRow[];
}

export interface RoleModuleAccessUpdate {
  resource: string;
  accessType: AccessType;
  actions: string[];
  scope?: ScopeType;
}

export interface RoleMatrixRowUpdate {
  roleId: string;
  modules: RoleModuleAccessUpdate[];
}

export interface RoleMatrixBatchUpdatePayload {
  updates: RoleMatrixRowUpdate[];
}

export interface PermissionEntry {
  resource: string;
  action: string;
  scope?: ScopeType;
  accessType?: AccessType;
}

export interface RoleItem {
  id: string;
  code: string;
  name: string;
  description: string;
  type: 'SYSTEM' | 'CUSTOM';
  active: boolean;
  permissions?: PermissionEntry[];
  version?: number;
}

export interface CreateRolePayload {
  code: string;
  name: string;
  description: string;
  permissions?: PermissionEntry[];
}

export interface UpdateRolePayload {
  name?: string;
  description?: string;
  active?: boolean;
  permissions?: PermissionEntry[];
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
  status?: string;
  category?: string;
  sequenceNumber?: number;
  previousHash?: string;
  hash?: string;
}

export interface AccessControlAuditFilters {
  roleId?: string;
  roleCode?: string;
  action?: string;
  status?: string;
  category?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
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

export const accessControlService = {
  /**
   * Obtiene la matriz completa de roles, módulos, acciones y tipos de acceso (MAC/RBAC/DAC)
   */
  async getMatrix(): Promise<RoleMatrixData> {
    const response = await api.get<ApiResponse<RoleMatrixData>>('/roles/matrix');
    return response.data.data;
  },

  /**
   * Guarda de forma atómica la matriz de roles y permisos con sus tipos de acceso
   */
  async updateMatrix(payload: RoleMatrixBatchUpdatePayload): Promise<RoleMatrixData> {
    const response = await api.put<ApiResponse<RoleMatrixData>>('/roles/matrix', payload, {
      headers: { 'X-Confirm-Sensitive-Action': 'CONFIRMED' },
    });
    return response.data.data;
  },

  /**
   * Obtiene la lista paginada de roles
   */
  async getRoles(page = 0, pageSize = 50): Promise<ApiResponse<RoleItem[]>> {
    const response = await api.get<ApiResponse<RoleItem[]>>('/roles', {
      params: { page, pageSize },
    });
    return response.data;
  },

  /**
   * Obtiene un rol por su ID
   */
  async getRoleById(id: string): Promise<RoleItem> {
    const response = await api.get<ApiResponse<RoleItem>>(`/roles/${id}`);
    return response.data.data;
  },

  /**
   * Crea un nuevo rol en el sistema
   */
  async createRole(payload: CreateRolePayload): Promise<RoleItem> {
    const response = await api.post<ApiResponse<RoleItem>>('/roles', payload);
    return response.data.data;
  },

  /**
   * Actualiza los datos y/o permisos de un rol específico
   */
  async updateRole(id: string, payload: UpdateRolePayload): Promise<RoleItem> {
    const response = await api.patch<ApiResponse<RoleItem>>(`/roles/${id}`, payload);
    return response.data.data;
  },

  /**
   * Asigna un permiso individual a un rol
   */
  async assignPermission(roleId: string, permission: PermissionEntry): Promise<RoleItem> {
    const response = await api.post<ApiResponse<RoleItem>>(
      `/roles/${roleId}/permissions`,
      permission
    );
    return response.data.data;
  },

  /**
   * Revoca un permiso individual de un rol
   */
  async revokePermission(roleId: string, permission: PermissionEntry): Promise<RoleItem> {
    const response = await api.delete<ApiResponse<RoleItem>>(`/roles/${roleId}/permissions`, {
      params: {
        resource: permission.resource,
        action: permission.action,
        ...(permission.scope ? { scope: permission.scope } : {}),
      },
    });
    return response.data.data;
  },

  /**
   * Elimina un rol personalizado del sistema
   */
  async deleteRole(id: string): Promise<void> {
    await api.delete<ApiResponse<void>>(`/roles/${id}`, {
      headers: { 'X-Confirm-Sensitive-Action': 'CONFIRMED' },
    });
  },

  /**
   * Obtiene los logs de auditoría de control de acceso
   */
  async getAuditLogs(
    filters: AccessControlAuditFilters = {}
  ): Promise<ApiResponse<AccessControlAuditLog[]>> {
    const response = await api.get<ApiResponse<AccessControlAuditLog[]>>('/roles/audit', {
      params: filters,
    });
    return response.data;
  },

  /**
   * Verifica la integridad de la cadena HMAC-SHA256 de los logs de control de acceso
   */
  async verifyAuditIntegrity(): Promise<ApiResponse<AuditIntegrityResponse>> {
    const response = await api.get<ApiResponse<AuditIntegrityResponse>>('/roles/audit/verify');
    return response.data;
  },

  /**
   * Exporta los logs filtrados de control de acceso a CSV
   */
  async exportAuditCsv(filters: AccessControlAuditFilters = {}): Promise<Blob> {
    const response = await api.get('/roles/audit/export', {
      params: filters,
      responseType: 'blob',
    });
    return response.data as Blob;
  },

  /**
   * Obtiene las alertas de seguridad generadas en control de acceso
   */
  async getSecurityAlerts(page = 0, pageSize = 20): Promise<ApiResponse<SecurityAlert[]>> {
    const response = await api.get<ApiResponse<SecurityAlert[]>>('/roles/audit/alerts', {
      params: { page, pageSize },
    });
    return response.data;
  },

  /**
   * Obtiene el catálogo general de permisos
   */
  async getPermissionsCatalog(page = 0, pageSize = 100): Promise<unknown[]> {
    const response = await api.get<ApiResponse<unknown[]>>('/permissions', {
      params: { page, pageSize },
    });
    return response.data.data;
  },
};
