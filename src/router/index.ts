import { createRouter, createWebHistory, type RouteMeta } from 'vue-router';
import { useAuthStore } from '@/modules/auth';
import MainLayout from '@/layouts/MainLayout.vue';
import LoginView from '@/views/LoginView.vue';
import DashboardView from '@/views/DashboardView.vue';
import UsersView from '@/views/UsersView.vue';
import AdminProperties from '@/views/AdminProperties.vue';
import AdminVehiclesView from '@/views/AdminVehiclesView.vue';
import AgentDashboard from '@/views/AgentDashboard.vue';
import AgentClients from '@/views/AgentClients.vue';
import AgentOwners from '@/views/AgentOwners.vue';
import CalendarView from '@/views/CalendarView.vue';
import ScheduleVisitView from '@/views/ScheduleVisitView.vue';
import PropertiesClientView from '@/views/PropertiesClientView.vue';
import OwnerDashboard from '@/views/OwnerDashboard.vue';
import ClientDashboard from '@/views/ClientDashboard.vue';
import ReassignmentInboxView from '@/views/ReassignmentInboxView.vue';
import OperationDetailView from '@/views/OperationDetailView.vue';
import SentRequestsView from '@/views/SentRequestsView.vue';
import VisitDetailView from '@/views/VisitDetailView.vue';
import ContractVersionsView from '@/views/ContractVersionsView.vue';
import InventoryReportView from '@/views/InventoryReportView.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { requiresGuest: true },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { requiresGuest: true },
  },
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/dashboard',
    component: MainLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: DashboardView,
      },
      {
        path: 'admin/users',
        name: 'Users',
        component: UsersView,
        meta: { roles: ['ADMIN', 'OSI'], permission: { resource: 'users', action: 'read' } },
      },
      {
        path: 'admin/matrix',
        name: 'RolePermissionsMatrix',
        component: () => import('@/views/RolePermissionsMatrixView.vue'),
        meta: { permission: { resource: 'roles', action: 'read' } },
      },
      {
        path: 'admin/availability',
        name: 'AgentAvailability',
        component: () => import('@/views/AgentAvailabilityView.vue'),
        meta: { role: 'ADMIN', permission: { resource: 'visits', action: 'read' } },
      },
      {
        path: 'admin/properties',
        name: 'AdminProperties',
        component: AdminProperties,
        meta: { role: 'ADMIN', permission: { resource: 'properties', action: 'read' } },
      },
      {
        path: 'admin/inventory-report',
        name: 'InventoryReport',
        component: InventoryReportView,
        meta: { roles: ['ADMIN', 'SEGURIDAD'], permission: { resource: 'reports', action: 'read' } },
      },
      {
        path: 'admin/vehicles',
        name: 'AdminVehicles',
        component: AdminVehiclesView,
        meta: { role: 'ADMIN', permission: { resource: 'vehicles', action: 'read' } },
      },
      {
        path: 'admin/vehicles/usage-report',
        name: 'VehicleUsageReport',
        component: () => import('@/views/VehicleUsageReportView.vue'),
        meta: { role: 'ADMIN', permission: { resource: 'reports', action: 'read' } },
      },
      {
        path: 'admin/alert-settings',
        name: 'AlertSettings',
        component: () => import('@/views/AlertSettingsView.vue'),
        meta: { role: 'ADMIN', permission: { resource: 'notifications', action: 'read' } },
      },
      {
        path: 'agent',
        name: 'AgentDashboard',
        component: AgentDashboard,
        meta: { role: 'AGENT', permission: { resource: 'properties', action: 'read' } },
      },
      {
        path: 'agent/clients',
        name: 'AgentClients',
        component: AgentClients,
        meta: { role: 'AGENT', permission: { resource: 'users', action: 'read' } },
      },
      {
        path: 'agent/owners',
        name: 'AgentOwners',
        component: AgentOwners,
        meta: { role: 'AGENT', permission: { resource: 'users', action: 'read' } },
      },
      {
        path: '/reassignments/inbox',
        name: 'ReassignmentInbox',
        component: ReassignmentInboxView,
        meta: { role: 'AGENT', permission: { resource: 'visits', action: 'read' } },
      },
      {
        path: '/calendar',
        name: 'Calendar',
        component: CalendarView,
        meta: { role: 'AGENT', permission: { resource: 'visits', action: 'read' } },
      },
      {
        path: '/schedule-visit',
        name: 'ScheduleVisit',
        component: ScheduleVisitView,
        meta: { role: 'AGENT', permission: { resource: 'visits', action: 'read' } },
      },
      {
        path: '/properties',
        name: 'Properties',
        component: PropertiesClientView,
        meta: { role: 'CLIENT', permission: { resource: 'properties', action: 'read' } },
      },
      {
        path: 'owner',
        name: 'OwnerDashboard',
        component: OwnerDashboard,
        meta: { role: 'OWNER', permission: { resource: 'properties', action: 'read' } },
      },
      {
        path: 'client/favorites',
        name: 'ClientFavorites',
        component: () => import('@/views/ClientFavorites.vue'),
        meta: { role: 'CLIENT', permission: { resource: 'properties', action: 'read' } },
      },
      {
        path: 'client',
        name: 'ClientDashboard',
        component: ClientDashboard,
        meta: { role: 'CLIENT', permission: { resource: 'properties', action: 'read' } },
      },
      {
        path: 'admin/audit',
        name: 'Audit',
        component: () => import('@/views/AuditView.vue'),
        meta: {
          requiresAuth: true,
          roles: ['ADMIN', 'OSI', 'SEGURIDAD'],
          permission: { resource: 'audit', action: 'read' },
        },
      },
      {
        path: 'operations',
        name: 'Operations',
        component: () => import('@/views/OperationsView.vue'),
        meta: {
          roles: ['ADMIN', 'AGENT', 'OWNER', 'CLIENT'],
          permission: { resource: 'operations', action: 'read' },
        },
      },
      {
        path: 'operations/:id',
        name: 'OperationDetail',
        component: OperationDetailView,
        meta: {
          roles: ['ADMIN', 'AGENT', 'OWNER', 'CLIENT'],
          permission: { resource: 'operations', action: 'read' },
        },
      },
      {
        path: 'reports/agent-ranking',
        name: 'AgentRanking',
        component: () => import('@/views/AgentRankingView.vue'),
        meta: { roles: ['ADMIN', 'SEGURIDAD'], permission: { resource: 'reports', action: 'read' } },
      },
      {
        path: 'reports/property-visits',
        name: 'PropertyVisitReport',
        component: () => import('@/views/PropertyVisitReportView.vue'),
        meta: { roles: ['ADMIN', 'SEGURIDAD'], permission: { resource: 'reports', action: 'read' } },
      },
      {
        path: '/reassignments/sent',
        name: 'SentRequests',
        component: SentRequestsView,
        meta: { role: 'AGENT', permission: { resource: 'visits', action: 'read' } },
      },
      {
        path: '/visits/:id',
        name: 'VisitDetail',
        component: VisitDetailView,
        meta: { role: 'AGENT', permission: { resource: 'visits', action: 'read' } },
      },
      {
        path: 'notifications',
        name: 'Notifications',
        component: () => import('@/views/NotificationsView.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/operations/:operationId/contracts',
        name: 'contract-versions',
        component: ContractVersionsView,
        meta: {
          roles: ['ADMIN', 'AGENT', 'OWNER', 'CLIENT'],
          permission: { resource: 'contracts', action: 'read' },
        },
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/SettingsView.vue'),
        meta: { requiresAuth: true },
      },
    ],
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

interface RoutePermission {
  resource: string;
  action: string;
}

function hasLogicalRole(targetRole: string, roles: string[], userType?: string): boolean {
  const isOsiUser = roles.includes('OSI');
  return (
    roles.includes(targetRole) ||
    (targetRole === 'ADMIN' && userType === 'ADMIN' && !isOsiUser) ||
    (targetRole === 'SEGURIDAD' && userType === 'SEGURIDAD') ||
    (targetRole === 'AGENT' && userType === 'EMPLOYEE') ||
    (targetRole === 'CLIENT' &&
      (roles.includes('INTERESTED_CLIENT') || userType === 'INTERESTED_CLIENT')) ||
    (targetRole === 'OWNER' && userType === 'OWNER')
  );
}

function isRouteAuthorized(meta: RouteMeta, authStore: ReturnType<typeof useAuthStore>): boolean {
  const metaRoles = Array.isArray(meta.roles) ? (meta.roles as string[]) : undefined;
  const metaRole = typeof meta.role === 'string' ? meta.role : undefined;
  const metaPerm = meta.permission as RoutePermission | undefined;

  const hasRoleConstraint = Boolean((metaRoles && metaRoles.length > 0) || metaRole);
  if (hasRoleConstraint) {
    const userRoles = (authStore.user?.roles as string[] | undefined) ?? [];
    const userType = authStore.user?.userType;
    const roleMatches = metaRoles
      ? metaRoles.some((role) => hasLogicalRole(role, userRoles, userType))
      : hasLogicalRole(metaRole!, userRoles, userType);
    if (!roleMatches) {
      return false;
    }
  }

  if (metaPerm) {
    return authStore.can(metaPerm.resource, metaPerm.action);
  }

  return true;
}

router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore();
  if (!authStore.isAuthenticated && !to.meta.requiresGuest) {
    next({ name: 'Login', query: { redirect: to.fullPath } });
    return;
  }

  if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next({ name: 'Dashboard' });
    return;
  }

  // Esperar a que se carguen los permisos si el usuario está autenticado
  if (authStore.isAuthenticated && !authStore.permissionsLoaded) {
    await authStore.loadPermissions();
  }

  if (to.meta.permission || to.meta.role || to.meta.roles) {
    isRouteAuthorized(to.meta, authStore) ? next() : next({ name: 'Dashboard' });
  } else {
    next();
  }
});

router.onError((error) => {
  console.error('Router error:', error);
  if (error.message?.includes('Cannot destructure property')) {
    window.location.reload();
  }
});

export default router;
