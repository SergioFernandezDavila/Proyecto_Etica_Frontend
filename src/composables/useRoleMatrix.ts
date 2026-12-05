import { ref, computed } from 'vue';
import { useAuthStore } from '@/modules/auth';
import { handleApiError } from '@/api/errorHandler';
import {
  accessControlService,
  type RoleMatrixData,
  type AccessType,
  type ScopeType,
  type RoleMatrixRow,
  type RoleModuleAccessUpdate,
  type ModuleInfo,
  type RoleMatrixBatchUpdatePayload,
} from '@/services/accessControlService';

export const VALID_ACTIONS = ['create', 'read', 'update', 'delete'] as const;
const VALID_ACTION_SET = new Set<string>(VALID_ACTIONS);

export const defaultModules: ModuleInfo[] = [
  { code: 'users', name: 'Agentes y Usuarios', description: 'Gestión de usuarios, empleados, propietarios y clientes', category: 'Administración' },
  { code: 'roles', name: 'Roles y Permisos', description: 'Administración de roles, permisos y matriz de acceso', category: 'Gobernanza' },
  { code: 'properties', name: 'Propiedades e Inventario', description: 'Catálogo, fichas técnicas y estados de inmuebles', category: 'Inmobiliaria' },
  { code: 'visits', name: 'Calendario y Visitas', description: 'Agendamiento, disponibilidad y confirmación de visitas', category: 'Operaciones' },
  { code: 'operations', name: 'Operaciones y Ventas', description: 'Transacciones comerciales, alquileres y compras', category: 'Operaciones' },
  { code: 'contracts', name: 'Contratos Legales', description: 'Generación y control de versiones de contratos', category: 'Legal' },
  { code: 'vehicles', name: 'Gestión Vehicular', description: 'Flota vehicular corporativa y registros de uso', category: 'Logística' },
  { code: 'audit', name: 'Auditoría y Trazabilidad', description: 'Registro inmutable de acciones y eventos del sistema', category: 'Gobernanza' },
  { code: 'reports', name: 'Reportes y Métricas', description: 'Estadísticas, rankings y reportes gerenciales', category: 'Inteligencia' },
  { code: 'notifications', name: 'Notificaciones y Alertas', description: 'Centro de notificaciones y configuración de alertas', category: 'Comunicación' },
];

export const actionLabels: Record<string, string> = {
  create: 'Crear',
  read: 'Leer / Consultar',
  update: 'Editar / Modificar',
  delete: 'Eliminar / Baja',
};

export const actionShortLabels: Record<string, string> = {
  create: 'Crear',
  read: 'Leer',
  update: 'Editar',
  delete: 'Borrar',
};

function normalizeActions(actions?: string[]): string[] {
  if (!actions?.length) return [];
  return Array.from(
    new Set(
      actions
        .map((action) => action.trim().toLowerCase())
        .filter((action) => VALID_ACTION_SET.has(action))
    )
  );
}

function buildNormalizedModuleUpdates(role: RoleMatrixRow): RoleModuleAccessUpdate[] {
  const defaultAccessType: AccessType = role.roleCode === 'ADMIN' ? 'MAC' : 'RBAC';
  const byResource = new Map<string, RoleModuleAccessUpdate>();

  for (const [rawResource, access] of Object.entries(role.moduleAccess || {})) {
    const resource = (access.resource || rawResource).trim().toLowerCase();
    if (!resource) continue;

    const existing = byResource.get(resource);
    const normalizedActions = normalizeActions(access.actions);
    const mergedActions = existing
      ? Array.from(new Set([...existing.actions, ...normalizedActions]))
      : normalizedActions;

    byResource.set(resource, {
      resource,
      accessType: access.accessType || existing?.accessType || defaultAccessType,
      actions: mergedActions,
      scope: (access.scope as ScopeType) || existing?.scope || 'ANY',
    });
  }

  return Array.from(byResource.values());
}

function serializeRoleModulesForDiff(modules: RoleModuleAccessUpdate[]): string {
  const canonical = [...modules]
    .sort((a, b) => a.resource.localeCompare(b.resource))
    .map((mod) => ({
      resource: mod.resource,
      accessType: mod.accessType,
      scope: mod.scope ?? 'ANY',
      actions: [...mod.actions].sort(),
    }));
  return JSON.stringify(canonical);
}

export function useRoleMatrix() {
  const authStore = useAuthStore();
  const loading = ref(true);
  const saving = ref(false);
  const searchQuery = ref('');
  const viewMode = ref<'role' | 'matrix'>('role');
  const isDirty = ref(false);

  const matrixData = ref<RoleMatrixData | null>(null);
  const originalState = ref<string>('');
  const selectedRoleCode = ref('ADMIN');

  const toast = ref<{ visible: boolean; message: string; type: 'success' | 'error' }>({
    visible: false,
    message: '',
    type: 'success',
  });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    toast.value = { visible: true, message, type };
    setTimeout(() => {
      toast.value.visible = false;
    }, 5000);
  };

  const availableActions = computed<string[]>(() => {
    const raw = matrixData.value?.availableActions ?? [...VALID_ACTIONS];
    const normalized = normalizeActions(raw);
    return normalized.length > 0 ? normalized : [...VALID_ACTIONS];
  });

  const rolesList = computed(() => {
    return matrixData.value?.roles || [];
  });

  const currentRole = computed(() => {
    return rolesList.value.find((r) => r.roleCode === selectedRoleCode.value) || rolesList.value[0];
  });

  const allModules = computed<ModuleInfo[]>(() => {
    return matrixData.value?.modules?.length ? matrixData.value.modules : defaultModules;
  });

  const filteredModules = computed(() => {
    const query = searchQuery.value.trim().toLowerCase();
    if (!query) return allModules.value;
    return allModules.value.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        m.code.toLowerCase().includes(query) ||
        m.description.toLowerCase().includes(query)
    );
  });

  const createDefaultMatrixState = (): RoleMatrixData => {
    return {
      modules: defaultModules,
      availableActions: ['create', 'read', 'update', 'delete'],
      accessTypes: [
        { code: 'MAC', name: 'MAC (Mandatory Access Control)', theoreticalDefinition: 'Función / Área general', description: 'Control de acceso obligatorio y centralizado' },
        { code: 'RBAC', name: 'RBAC (Role-Based Access Control)', theoreticalDefinition: 'Segregación / Restricción de funciones', description: 'Control de acceso basado en roles' },
        { code: 'DAC', name: 'DAC (Discretionary Access Control)', theoreticalDefinition: 'Temporal / Puntual', description: 'Control de acceso discrecional y temporal' },
      ],
      roles: [
        {
          roleId: 'rol_admin',
          roleCode: 'ADMIN',
          roleName: 'Administrador General',
          roleDescription: 'Acceso de gobierno general del sistema (MAC)',
          roleType: 'SYSTEM',
          active: true,
          moduleAccess: defaultModules.reduce((acc, mod) => {
            acc[mod.code] = {
              resource: mod.code,
              accessType: 'MAC',
              actions: ['create', 'read', 'update', 'delete'],
              scope: 'ANY',
            };
            return acc;
          }, {} as Record<string, { resource: string; accessType: AccessType; actions: string[]; scope?: ScopeType }>),
        },
        {
          roleId: 'rol_agent',
          roleCode: 'AGENT',
          roleName: 'Agente Inmobiliario',
          roleDescription: 'Gestión operativa y visitas de propiedades (RBAC)',
          roleType: 'SYSTEM',
          active: true,
          moduleAccess: {
            properties: { resource: 'properties', accessType: 'RBAC', actions: ['create', 'read', 'update'], scope: 'ANY' },
            visits: { resource: 'visits', accessType: 'RBAC', actions: ['create', 'read', 'update'], scope: 'ASSIGNED' },
            users: { resource: 'users', accessType: 'RBAC', actions: ['read', 'create'], scope: 'ANY' },
            operations: { resource: 'operations', accessType: 'RBAC', actions: ['read', 'create'], scope: 'ASSIGNED' },
          },
        },
      ],
    };
  };

  const loadMatrix = async () => {
    loading.value = true;
    try {
      const data = await accessControlService.getMatrix();
      matrixData.value = data;
      if (data.roles?.length && !rolesList.value.some((r) => r.roleCode === selectedRoleCode.value)) {
        selectedRoleCode.value = data.roles[0].roleCode;
      }
      originalState.value = JSON.stringify(data);
      isDirty.value = false;
    } catch (error) {
      console.error('Error fetching role matrix, generating fallback:', error);
      matrixData.value = createDefaultMatrixState();
      originalState.value = JSON.stringify(matrixData.value);
      isDirty.value = false;
    } finally {
      loading.value = false;
    }
  };

  const getAccessType = (roleId: string, moduleCode: string): AccessType => {
    const role = rolesList.value.find((r) => r.roleId === roleId);
    if (!role || !role.moduleAccess) return 'RBAC';
    const access = role.moduleAccess[moduleCode];
    if (access && access.accessType) return access.accessType;
    return role.roleCode === 'ADMIN' ? 'MAC' : 'RBAC';
  };

  const setAccessType = (roleId: string, moduleCode: string, accessType: AccessType) => {
    const role = rolesList.value.find((r) => r.roleId === roleId);
    if (!role) return;

    if (!role.moduleAccess) {
      role.moduleAccess = {};
    }
    if (!role.moduleAccess[moduleCode]) {
      role.moduleAccess[moduleCode] = {
        resource: moduleCode,
        accessType,
        actions: ['read'],
        scope: 'ANY',
      };
    } else {
      role.moduleAccess[moduleCode].accessType = accessType;
    }
    isDirty.value = true;
  };

  const handleSelectAccessType = (roleId: string, moduleCode: string, event: Event) => {
    const target = event.target as HTMLSelectElement;
    setAccessType(roleId, moduleCode, target.value as AccessType);
  };

  const getScope = (roleId: string, moduleCode: string): ScopeType => {
    const role = rolesList.value.find((r) => r.roleId === roleId);
    if (!role || !role.moduleAccess) return 'ANY';
    const access = role.moduleAccess[moduleCode];
    return (access?.scope as ScopeType) || 'ANY';
  };

  const setScope = (roleId: string, moduleCode: string, scope: ScopeType) => {
    const role = rolesList.value.find((r) => r.roleId === roleId);
    if (!role) return;

    if (!role.moduleAccess) {
      role.moduleAccess = {};
    }
    if (!role.moduleAccess[moduleCode]) {
      const defaultType: AccessType = role.roleCode === 'ADMIN' ? 'MAC' : 'RBAC';
      role.moduleAccess[moduleCode] = {
        resource: moduleCode,
        accessType: defaultType,
        actions: ['read'],
        scope,
      };
    } else {
      role.moduleAccess[moduleCode].scope = scope;
    }
    isDirty.value = true;
  };

  const handleSelectScope = (roleId: string, moduleCode: string, event: Event) => {
    const target = event.target as HTMLSelectElement;
    setScope(roleId, moduleCode, target.value as ScopeType);
  };

  const getAccessTypeDefinition = (type: AccessType): string => {
    switch (type) {
      case 'MAC':
        return 'Función / Área general';
      case 'RBAC':
        return 'Segregación / Restricción de funciones';
      case 'DAC':
        return 'Temporal / Puntual';
      default:
        return type;
    }
  };

  const getAccessTypeBadgeClass = (type: AccessType): string => {
    switch (type) {
      case 'MAC':
        return 'bg-purple-600 text-white shadow-xs';
      case 'RBAC':
        return 'bg-blue-600 text-white shadow-xs';
      case 'DAC':
        return 'bg-amber-600 text-white shadow-xs';
      default:
        return 'bg-gray-700 text-white';
    }
  };

  const getAccessTypeDotClass = (type: AccessType): string => {
    switch (type) {
      case 'MAC':
        return 'bg-purple-500';
      case 'RBAC':
        return 'bg-blue-500';
      case 'DAC':
        return 'bg-amber-500';
      default:
        return 'bg-gray-400';
    }
  };

  const hasAction = (roleId: string, moduleCode: string, action: string): boolean => {
    const role = rolesList.value.find((r) => r.roleId === roleId);
    if (!role || !role.moduleAccess) return false;
    const access = role.moduleAccess[moduleCode];
    return Boolean(access && access.actions && access.actions.includes(action));
  };

  const toggleAction = (roleId: string, moduleCode: string, action: string) => {
    const role = rolesList.value.find((r) => r.roleId === roleId);
    if (!role) return;

    if (!role.moduleAccess) {
      role.moduleAccess = {};
    }
    if (!role.moduleAccess[moduleCode]) {
      const defaultType: AccessType = role.roleCode === 'ADMIN' ? 'MAC' : 'RBAC';
      role.moduleAccess[moduleCode] = {
        resource: moduleCode,
        accessType: defaultType,
        actions: [action],
        scope: 'ANY',
      };
    } else {
      const currentActions = role.moduleAccess[moduleCode].actions || [];
      if (currentActions.includes(action)) {
        role.moduleAccess[moduleCode].actions = currentActions.filter((a) => a !== action);
      } else {
        role.moduleAccess[moduleCode].actions = [...currentActions, action];
      }
    }
    isDirty.value = true;
  };

  const grantAllActions = (roleId: string, moduleCode: string) => {
    const role = rolesList.value.find((r) => r.roleId === roleId);
    if (!role) return;

    const defaultType: AccessType = getAccessType(roleId, moduleCode);
    const currentScope: ScopeType = getScope(roleId, moduleCode);
    if (!role.moduleAccess) role.moduleAccess = {};
    role.moduleAccess[moduleCode] = {
      resource: moduleCode,
      accessType: defaultType,
      actions: [...VALID_ACTIONS],
      scope: currentScope,
    };
    isDirty.value = true;
  };

  const revokeAllActions = (roleId: string, moduleCode: string) => {
    const role = rolesList.value.find((r) => r.roleId === roleId);
    if (!role || !role.moduleAccess || !role.moduleAccess[moduleCode]) return;

    role.moduleAccess[moduleCode].actions = [];
    isDirty.value = true;
  };

  const bulkSetAccessTypeForRole = (roleId: string, accessType: AccessType) => {
    const role = rolesList.value.find((r) => r.roleId === roleId);
    if (!role) return;

    if (!role.moduleAccess) role.moduleAccess = {};
    allModules.value.forEach((m) => {
      if (!role.moduleAccess[m.code]) {
        role.moduleAccess[m.code] = {
          resource: m.code,
          accessType,
          actions: ['read'],
          scope: 'ANY',
        };
      } else {
        role.moduleAccess[m.code].accessType = accessType;
      }
    });
    isDirty.value = true;
  };

  const grantAllForRole = (roleId: string) => {
    const role = rolesList.value.find((r) => r.roleId === roleId);
    if (!role) return;

    if (!role.moduleAccess) role.moduleAccess = {};
    allModules.value.forEach((m) => {
      const currentType = getAccessType(roleId, m.code);
      const currentScope = getScope(roleId, m.code);
      role.moduleAccess[m.code] = {
        resource: m.code,
        accessType: currentType,
        actions: [...VALID_ACTIONS],
        scope: currentScope,
      };
    });
    isDirty.value = true;
  };

  const resetChanges = () => {
    if (originalState.value) {
      matrixData.value = JSON.parse(originalState.value) as RoleMatrixData;
      isDirty.value = false;
      showToast('Cambios revertidos al estado original', 'success');
    }
  };

  const buildChangedRoleUpdates = (): RoleMatrixBatchUpdatePayload['updates'] => {
    let originalRolesById = new Map<string, RoleMatrixRow>();
    if (originalState.value) {
      try {
        const parsed = JSON.parse(originalState.value) as RoleMatrixData;
        originalRolesById = new Map((parsed.roles || []).map((r) => [r.roleId, r]));
      } catch {
        originalRolesById = new Map();
      }
    }

    const updates: RoleMatrixBatchUpdatePayload['updates'] = [];
    for (const role of rolesList.value) {
      const normalizedModules = buildNormalizedModuleUpdates(role);
      const originalRole = originalRolesById.get(role.roleId);
      if (originalRole) {
        const originalModules = buildNormalizedModuleUpdates(originalRole);
        if (
          serializeRoleModulesForDiff(normalizedModules) ===
          serializeRoleModulesForDiff(originalModules)
        ) {
          continue;
        }
      }
      updates.push({
        roleId: role.roleId,
        modules: normalizedModules,
      });
    }
    return updates;
  };

  const saveMatrix = async () => {
    if (!matrixData.value) return;

    const updates = buildChangedRoleUpdates();
    if (updates.length === 0) {
      isDirty.value = false;
      showToast('No hay cambios pendientes en la matriz para guardar.', 'success');
      return;
    }

    saving.value = true;
    try {
      const payload: RoleMatrixBatchUpdatePayload = { updates };
      const updated = await accessControlService.updateMatrix(payload);
      if (updated) {
        matrixData.value = updated;
      }
      originalState.value = JSON.stringify(matrixData.value);
      isDirty.value = false;
      await authStore.loadPermissions(true);
      showToast('¡Matriz de roles y permisos guardada exitosamente!', 'success');
    } catch (error) {
      console.error('Error saving matrix:', error);
      const appError = handleApiError(error);
      showToast(
        appError.message || 'Error al guardar la matriz de permisos. Por favor intente nuevamente.',
        'error'
      );
    } finally {
      saving.value = false;
    }
  };

  return {
    loading,
    saving,
    searchQuery,
    viewMode,
    isDirty,
    matrixData,
    originalState,
    selectedRoleCode,
    toast,
    showToast,
    defaultModules,
    actionLabels,
    actionShortLabels,
    availableActions,
    rolesList,
    currentRole,
    allModules,
    filteredModules,
    getAccessType,
    setAccessType,
    handleSelectAccessType,
    getScope,
    setScope,
    handleSelectScope,
    getAccessTypeDefinition,
    getAccessTypeBadgeClass,
    getAccessTypeDotClass,
    hasAction,
    toggleAction,
    grantAllActions,
    revokeAllActions,
    bulkSetAccessTypeForRole,
    grantAllForRole,
    loadMatrix,
    resetChanges,
    saveMatrix,
  };
}
