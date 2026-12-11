<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminAuthStore } from '@/stores/adminAuth'
import { useAdminPortalStore } from '@/stores/adminPortal'
import {
  LayoutDashboard,
  Store,
  Package,
  Users,
  ClipboardList,
  Shield,
  ShoppingBag,
  ExternalLink,
  LogOut,
  X,
} from 'lucide-vue-next'

defineProps({
  mobileOpen: {
    type: Boolean,
    default: false,
  },
  collapsed: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close'])

const route = useRoute()
const router = useRouter()
const adminAuth = useAdminAuthStore()
const adminPortal = useAdminPortalStore()

const pendingVendorsCount = computed(
  () => adminPortal.dashboard?.vendors?.by_status?.pending ?? 0
)

const navGroups = computed(() => [
  {
    label: 'Overview',
    items: [
      {
        name: 'Platform Overview',
        to: '/admin',
        icon: LayoutDashboard,
        exact: true,
      },
    ],
  },
  {
    label: 'Management',
    items: [
      {
        name: 'Vendors',
        to: '/admin/vendors',
        icon: Store,
        badge: pendingVendorsCount.value,
        badgeTone: 'amber',
      },
      {
        name: 'Products',
        to: '/admin/products',
        icon: Package,
        badge: adminPortal.dashboard?.products?.total ?? 0,
        badgeTone: 'neutral',
      },
      {
        name: 'Customers',
        to: '/admin/customers',
        icon: Users,
        badge: adminPortal.dashboard?.customers?.total ?? 0,
        badgeTone: 'neutral',
      },
      {
        name: 'Orders',
        to: '/admin/orders',
        icon: ClipboardList,
        badge: adminPortal.dashboard?.orders?.total ?? 0,
        badgeTone: 'neutral',
      },
    ],
  },
])

const isItemActive = (item) => {
  if (item.exact) {
    return route.path === item.to
  }
  return route.path.startsWith(item.to)
}

const handleLogout = async () => {
  await adminAuth.logout()
  router.push('/admin/login')
}
</script>

<template>
  <div>
    <transition name="fade">
      <div
        v-if="mobileOpen"
        class="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        @click="emit('close')"
      ></div>
    </transition>

    <aside
      class="fixed top-0 bottom-0 left-0 z-50 bg-slate-950 text-slate-300 flex flex-col justify-between border-r border-slate-800/80 transition-all duration-300 ease-out"
      :class="[
        collapsed ? 'lg:w-20' : 'lg:w-[272px]',
        mobileOpen ? 'w-[272px] translate-x-0' : 'w-[272px] -translate-x-full lg:translate-x-0',
      ]"
    >
      <div class="flex flex-col min-h-0 flex-1">
        <div
          class="h-16 px-4 border-b border-slate-800/80 flex items-center justify-between flex-shrink-0"
          :class="collapsed ? 'lg:justify-center lg:px-2' : ''"
        >
          <router-link to="/admin" class="flex items-center gap-3 min-w-0 group" @click="emit('close')">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-brand-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 flex-shrink-0 group-hover:scale-105 transition-transform">
              <Shield class="w-5 h-5" />
            </div>
            <div v-show="!collapsed" class="min-w-0">
              <div class="text-sm font-extrabold text-white tracking-tight truncate">
                HACKIT Admin
              </div>
              <div class="flex items-center gap-1.5 mt-0.5">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span class="text-[11px] text-slate-400">Control Console</span>
              </div>
            </div>
          </router-link>

          <button
            @click="emit('close')"
            class="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 lg:hidden"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <div v-for="group in navGroups" :key="group.label" class="space-y-1.5">
            <div
              v-if="!collapsed"
              class="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500"
            >
              {{ group.label }}
            </div>

            <router-link
              v-for="item in group.items"
              :key="item.name"
              :to="item.to"
              @click="emit('close')"
              :title="collapsed ? item.name : ''"
              class="relative flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-150 group"
              :class="[
                collapsed ? 'lg:justify-center lg:px-2' : '',
                isItemActive(item)
                  ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-lg shadow-brand-600/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/90',
              ]"
            >
              <div class="flex items-center gap-3 min-w-0">
                <component
                  :is="item.icon"
                  class="w-[18px] h-[18px] flex-shrink-0"
                  :class="isItemActive(item) ? 'text-white' : 'text-slate-400 group-hover:text-brand-400'"
                />
                <span v-show="!collapsed" class="truncate">{{ item.name }}</span>
              </div>

              <span
                v-if="!collapsed && item.badge > 0"
                class="px-2 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums"
                :class="[
                  isItemActive(item)
                    ? 'bg-white/20 text-white'
                    : item.badgeTone === 'amber'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-slate-800 text-slate-300',
                ]"
              >
                {{ item.badge }}
              </span>

              <span
                v-if="collapsed && item.badge > 0 && item.badgeTone === 'amber'"
                class="hidden lg:block absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-slate-950"
              ></span>
            </router-link>
          </div>
        </div>
      </div>

      <div class="p-3 border-t border-slate-800/80 space-y-2 bg-slate-950/90">
        <router-link
          to="/"
          target="_blank"
          :title="collapsed ? 'View Storefront' : ''"
          class="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-900 transition border border-slate-800/70"
          :class="collapsed ? 'lg:justify-center lg:px-2' : ''"
        >
          <div class="flex items-center gap-2.5">
            <ShoppingBag class="w-4 h-4 text-brand-400 flex-shrink-0" />
            <span v-show="!collapsed">Storefront</span>
          </div>
          <ExternalLink v-show="!collapsed" class="w-3.5 h-3.5 text-slate-500" />
        </router-link>

        <div
          class="flex items-center justify-between p-2 rounded-2xl bg-slate-900/90 border border-slate-800/80"
          :class="collapsed ? 'lg:justify-center' : ''"
        >
          <div v-show="!collapsed" class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-extrabold flex items-center justify-center flex-shrink-0">
              {{ (adminAuth.user?.name || 'A').charAt(0).toUpperCase() }}
            </div>
            <div class="min-w-0">
              <p class="text-xs font-bold text-white truncate">{{ adminAuth.user?.name || 'Admin' }}</p>
              <p class="text-[10px] text-slate-400 truncate">{{ adminAuth.user?.email }}</p>
            </div>
          </div>

          <button
            @click="handleLogout"
            class="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition flex-shrink-0"
            title="Sign out"
          >
            <LogOut class="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
