<template>
  <div class="app-page p-6 space-y-6">
    <div class="flex justify-between items-center mb-4">
      <div>
        <h1 class="text-3xl font-bold dark:text-white">
          {{ t('audit.title') }}
        </h1>
        <p class="text-gray-500 text-sm mt-1 dark:text-gray-400">
          {{ t('audit.subtitle') }}
        </p>
      </div>
      <fwb-badge :type="isOsi ? 'purple' : isSecurityOnly ? 'purple' : 'indigo'">
        {{ isOsi ? 'Modo OSI' : isSecurityOnly ? 'Modo Seguridad' : t('common.adminMode') }}
      </fwb-badge>
    </div>

    <div class="app-card">
      <fwb-tabs v-model="activeTab" variant="underline" class="p-2">
        <fwb-tab name="identity" :title="t('audit.tabs.identity')">
          <IdentityAuditTab />
        </fwb-tab>
        <fwb-tab name="properties" :title="t('audit.tabs.properties')">
          <PropertyAuditTab />
        </fwb-tab>
        <fwb-tab name="profiles" :title="t('audit.tabs.profiles')">
          <ProfileAuditTab />
        </fwb-tab>
        <fwb-tab name="access_control" :title="t('audit.tabs.accessControl')">
          <AccessControlAuditTab />
        </fwb-tab>
        <fwb-tab v-if="canViewSecurityDashboard" name="security_dashboard" title="Seguridad y Sesiones">
          <SecurityDashboardTab />
        </fwb-tab>
      </fwb-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { FwbTabs, FwbTab, FwbBadge } from 'flowbite-vue';
import { useAuthStore } from '@/modules/auth';
import IdentityAuditTab from '@/components/audit/IdentityAuditTab.vue';
import PropertyAuditTab from '@/components/audit/PropertyAuditTab.vue';
import ProfileAuditTab from '@/components/audit/ProfileAuditTab.vue';
import AccessControlAuditTab from '@/components/audit/AccessControlAuditTab.vue';
import SecurityDashboardTab from '@/components/audit/SecurityDashboardTab.vue';

const { t } = useI18n();
const route = useRoute();
const authStore = useAuthStore();
const activeTab = ref('identity');

const isOsi = computed(() => {
  const roles = (authStore.user?.roles || []) as string[];
  return roles.includes('OSI');
});

const canViewSecurityDashboard = computed(() => {
  const roles = (authStore.user?.roles || []) as string[];
  return roles.includes('ADMIN') || roles.includes('OSI');
});

const isSecurityOnly = computed(() => {
  const roles = (authStore.user?.roles || []) as string[];
  const isAdmin =
    roles.includes('ADMIN') || (authStore.user?.userType === 'ADMIN' && !roles.includes('OSI'));
  const isSecurity = roles.includes('SEGURIDAD') || authStore.user?.userType === 'SEGURIDAD';
  return (isSecurity || roles.includes('OSI')) && !isAdmin;
});

onMounted(() => {
  if (route.query.tab && typeof route.query.tab === 'string') {
    activeTab.value = route.query.tab;
  }
});
</script>
