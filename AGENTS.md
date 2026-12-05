# Contexto de Arquitectura: Sistema de Gestión Inmobiliaria (Frontend)

## Stack y Estándares
- **Core:** Vue 3.5.30 (`<script setup lang="ts">`), TypeScript 5.9.3, Vite 7.3, Pinia 3.0.4, Vue Router 4.6.4, TailwindCSS 4.2, Flowbite, Vee-Validate + Zod, SweetAlert2, vue-i18n.
- **Principios:** TypeScript estricto sin `any`, composables reutilizables y lectura acotada solo a los archivos del módulo en curso.

## Contratos Activos de Seguridad y UI
1. **Fuente única de permisos (`src/modules/auth/stores/authStore.ts`):**
   - `loadPermissions(force = false)` deduplica peticiones concurrentes a `GET /api/v1/roles/me/permissions` con `inFlightPermissionsPromise` y `permissionsRequestId`.
   - `getScope(resource, action): ScopeType` normaliza a minúsculas y devuelve el alcance más amplio (`NONE < OWN < ASSIGNED < MATCHED < ANY`).
   - `can(resource, action): boolean` equivale a `getScope(resource, action) !== 'NONE'`.
2. **Rutas y navegación (`src/router/index.ts` y `src/layouts/MainLayout.vue`):**
   - `router.beforeEach` evalúa lógica `AND` obligatoria entre `meta.role`/`meta.roles` y `meta.permission` (`{ resource, action }`).
   - Todos los enlaces de `MainLayout.vue` condicionan su renderizado a `authStore.can(recurso, 'read')`.
3. **Matriz de roles (`src/composables/useRoleMatrix.ts`):**
   - `saveMatrix()` envía un diff limpio de roles modificados a `PUT /api/v1/roles/matrix` con `X-Confirm-Sensitive-Action: CONFIRMED`, acciones normalizadas en `['create', 'read', 'update', 'delete']` y ejecuta `await authStore.loadPermissions(true)` tras guardar.
4. **Manejo de errores (`src/api/errorHandler.ts`):**
   - `showHttpErrorAlert` dispara SweetAlert2 automáticamente para `400`, `403`, `404`, `409` y `5xx` mostrando el listado `errors` del backend.