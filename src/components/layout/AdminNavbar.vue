<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminAuthStore } from '@/stores/adminAuth'
import { useAdminPortalStore } from '@/stores/adminPortal'
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  Store,
  LogOut,
  ChevronDown,
  ExternalLink,
} from 'lucide-vue-next'

defineProps({
  sidebarCollapsed: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['open-mobile', 'toggle-collapse'])

const route = useRoute()
const router = useRouter()
const adminAuth = useAdminAuthStore()
const adminPortal = useAdminPortalStore()

const quickSearch = ref('')
const searchTarget = ref('vendors')
const alertsOpen = ref(false)
const profileOpen = ref(false)

const pageMeta = computed(() => {
  const map = {
    'admin-dashboard': { title: 'Platform Overview', section: 'Analytics' },
    'admin-vendors': { title: 'Vendor Management', section: 'Marketplace' },
    'admin-products': { title: 'Product Moderation', section: 'Marketplace' },
    'admin-customers': { title: 'Customer Directory', section: 'Accounts' },
    'admin-orders': { title: 'Platform Orders', section: 'Commerce' },
  }
  return map[route.name] || { title: 'Admin Console', section: 'Platform' }
})

const pendingVendors = computed(() => adminPortal.dashboard?.pending_vendors || [])
const pendingCount = computed(() => adminPortal.dashboard?.vendors?.by_status?.pending ?? 0)

const handleSearch = () => {
  const term = quickSearch.value.trim()
  if (!term) return

  const routeNameMap = {
    vendors: 'admin-vendors',
    products: 'admin-products',
    customers: 'admin-customers',
  }

  router.push({
    name: routeNameMap[searchTarget.value] || 'admin-vendors',
    query: { search: term },
  })
}

const handleLogout = async () => {
  profileOpen.value = false
  await adminAuth.logout()
  router.push('/admin/login')
}
</script>

<template>
  <header class="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-xl border-b border-surface-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
    <div class="flex items-center gap-3 min-w-0">
      <button
        @click="emit('open-mobile')"
        class="p-2 rounded-xl text-surface-600 hover:text-surface-950 hover:bg-surface-100 lg:hidden transition"
      >
        <Menu class="w-5 h-5" />
      </button>

      <button
        @click="emit('toggle-collapse')"
        class="hidden lg:inline-flex p-2 rounded-xl text-surface-500 hover:text-surface-900 hover:bg-surface-100 transition"
        :title="sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      >
        <PanelLeftOpen v-if="sidebarCollapsed" class="w-5 h-5" />
        <PanelLeftClose v-else class="w-5 h-5" />
      </button>

      <div class="min-w-0">
        <div class="flex items-center gap-1.5 text-[11px] font-semibold text-surface-400">
          <span>Admin</span>
          <span>/</span>
          <span>{{ pageMeta.section }}</span>
        </div>
        <h1 class="text-sm sm:text-base font-extrabold text-surface-950 truncate leading-tight">
          {{ pageMeta.title }}
        </h1>
      </div>
    </div>

    <form
      @submit.prevent="handleSearch"
      class="hidden md:flex items-center flex-1 max-w-md bg-surface-100/80 border border-surface-200/90 rounded-xl p-1 focus-within:bg-white focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/15 transition"
    >
      <Search class="w-4 h-4 text-surface-400 ml-2.5 mr-2 flex-shrink-0" />
      <input
        v-model="quickSearch"
        type="text"
        :placeholder="`Search ${searchTarget}...`"
        class="flex-1 bg-transparent text-xs text-surface-900 placeholder:text-surface-400 focus:outline-none py-1.5"
      />
      <select
        v-model="searchTarget"
        class="bg-white border border-surface-200 rounded-lg text-[11px] font-bold text-surface-600 px-2 py-1 focus:outline-none cursor-pointer"
      >
        <option value="vendors">Vendors</option>
        <option value="products">Products</option>
        <option value="customers">Customers</option>
      </select>
    </form>

    <div class="flex items-center gap-2 sm:gap-2.5">
      <!-- Pending Vendors Alert Bell -->
      <div class="relative">
        <button
          @click="alertsOpen = !alertsOpen; profileOpen = false"
          class="relative p-2.5 rounded-xl text-surface-600 hover:text-surface-950 hover:bg-surface-100 transition"
          title="Pending Vendor Applications"
        >
          <Bell class="w-[18px] h-[18px]" />
          <span
            v-if="pendingCount > 0"
            class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white"
          ></span>
        </button>

        <transition name="pop">
          <div
            v-if="alertsOpen"
            class="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-elevated border border-surface-200 overflow-hidden z-50"
          >
            <div class="px-4 py-3 border-b border-surface-100 flex items-center justify-between">
              <span class="text-xs font-extrabold text-surface-900 uppercase tracking-wider">Vendor Queue</span>
              <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                {{ pendingCount }} pending
              </span>
            </div>

            <div class="max-h-72 overflow-y-auto divide-y divide-surface-100">
              <router-link
                v-for="v in pendingVendors"
                :key="v.id"
                to="/admin/vendors?status=pending"
                @click="alertsOpen = false"
                class="flex items-start gap-3 p-3.5 hover:bg-surface-50 transition"
              >
                <div class="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                  <Store class="w-4 h-4" />
                </div>
                <div class="text-xs min-w-0">
                  <p class="font-bold text-surface-900 truncate">{{ v.store_name }}</p>
                  <p class="text-surface-500 truncate">{{ v.owner?.email }}</p>
                </div>
              </router-link>

              <div v-if="!pendingVendors.length" class="p-6 text-center text-xs text-surface-400">
                No pending vendor applications right now.
              </div>
            </div>
          </div>
        </transition>
      </div>

      <!-- Profile Dropdown -->
      <div class="relative">
        <button
          @click="profileOpen = !profileOpen; alertsOpen = false"
          class="flex items-center gap-2 p-1 pr-2 rounded-xl border border-surface-200/90 bg-white hover:bg-surface-50 transition"
        >
          <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-600 to-brand-600 text-white text-xs font-extrabold flex items-center justify-center">
            {{ (adminAuth.user?.name || 'A').charAt(0).toUpperCase() }}
          </div>
          <div class="hidden xl:block text-left leading-tight">
            <p class="text-xs font-bold text-surface-900 max-w-[110px] truncate">
              {{ adminAuth.user?.name || 'Admin' }}
            </p>
            <p class="text-[10px] text-emerald-600 font-semibold">Administrator</p>
          </div>
          <ChevronDown class="w-3.5 h-3.5 text-surface-400" />
        </button>

        <transition name="pop">
          <div
            v-if="profileOpen"
            class="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-elevated border border-surface-200 py-2 z-50"
          >
            <div class="px-4 py-2.5 border-b border-surface-100">
              <p class="text-xs font-bold text-surface-900 truncate">{{ adminAuth.user?.name }}</p>
              <p class="text-[11px] text-surface-500 truncate">{{ adminAuth.user?.email }}</p>
            </div>
            <div class="py-1">
              <router-link
                to="/"
                target="_blank"
                @click="profileOpen = false"
                class="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-surface-700 hover:bg-surface-50"
              >
                <ExternalLink class="w-4 h-4" />
                <span>Open Storefront</span>
              </router-link>
            </div>
            <div class="border-t border-surface-100 pt-1">
              <button
                @click="handleLogout"
                class="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
              >
                <LogOut class="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </header>
</template>

<style scoped>
.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.97);
}
</style>
