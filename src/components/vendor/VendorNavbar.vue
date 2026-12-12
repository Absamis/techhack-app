<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import { useVendorPortalStore } from '@/stores/vendorPortal'
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  Plus,
  ChevronDown,
  Settings,
  ShieldCheck,
  LogOut,
  AlertTriangle,
  ClipboardList,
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
const vendorAuth = useVendorAuthStore()
const vendorPortal = useVendorPortalStore()

const quickSearch = ref('')
const searchTarget = ref('products')
const alertsOpen = ref(false)
const profileMenuOpen = ref(false)

const pageMeta = computed(() => {
  const map = {
    'vendor-dashboard': { title: 'Dashboard', section: 'Overview' },
    'vendor-products': { title: 'Products & Inventory', section: 'Commerce' },
    'vendor-orders': { title: 'Order Fulfillment', section: 'Commerce' },
    'vendor-logistics': { title: 'Peearns Logistics', section: 'Commerce' },
    'vendor-profile': { title: 'Store & Payout Settings', section: 'Settings' },
  }
  return map[route.name] || { title: 'Seller Hub', section: 'Vendor' }
})

const pendingOrders = computed(() => vendorPortal.dashboard?.summary?.pending_orders ?? 0)
const lowStockAlerts = computed(() => vendorPortal.dashboard?.low_stock_alerts || [])
const totalAlertsCount = computed(() => pendingOrders.value + lowStockAlerts.value.length)

const ownerInitials = computed(() => {
  const name = vendorAuth.user?.name || 'Vendor'
  return name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
})

const handleQuickSearch = () => {
  const term = quickSearch.value.trim()
  if (!term) return

  if (searchTarget.value === 'orders') {
    router.push({ name: 'vendor-orders', query: { search: term } })
  } else {
    router.push({ name: 'vendor-products', query: { search: term } })
  }
}

const handleLogout = async () => {
  profileMenuOpen.value = false
  await vendorAuth.logout()
  router.push('/vendor/login')
}
</script>

<template>
  <header class="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-xl border-b border-surface-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
    <!-- Left: Toggles & Page Title -->
    <div class="flex items-center gap-3 min-w-0">
      <button
        @click="emit('open-mobile')"
        class="p-2 rounded-xl text-surface-600 hover:text-surface-950 hover:bg-surface-100 lg:hidden transition"
        title="Open Navigation"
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
          <span>Seller Hub</span>
          <span>/</span>
          <span>{{ pageMeta.section }}</span>
        </div>
        <h1 class="text-sm sm:text-base font-extrabold text-surface-950 truncate leading-tight">
          {{ pageMeta.title }}
        </h1>
      </div>
    </div>

    <!-- Center: Global Command Search -->
    <form
      @submit.prevent="handleQuickSearch"
      class="hidden md:flex items-center flex-1 max-w-md bg-surface-100/80 border border-surface-200/90 rounded-xl p-1 focus-within:bg-white focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/15 transition"
    >
      <Search class="w-4 h-4 text-surface-400 ml-2.5 mr-2 flex-shrink-0" />
      <input
        v-model="quickSearch"
        type="text"
        :placeholder="searchTarget === 'orders' ? 'Jump to order # or customer...' : 'Search products or SKU...'"
        class="flex-1 bg-transparent text-xs text-surface-900 placeholder:text-surface-400 focus:outline-none py-1.5"
      />
      <select
        v-model="searchTarget"
        class="bg-white border border-surface-200 rounded-lg text-[11px] font-bold text-surface-600 px-2 py-1 focus:outline-none cursor-pointer"
      >
        <option value="products">Products</option>
        <option value="orders">Orders</option>
      </select>
    </form>

    <!-- Right: Quick Actions, Alerts, Profile -->
    <div class="flex items-center gap-2 sm:gap-2.5">
      <router-link
        to="/vendor/products?action=new"
        class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm shadow-brand-600/20 transition"
      >
        <Plus class="w-4 h-4" />
        <span>New Product</span>
      </router-link>

      <!-- Notifications / Alerts Popover -->
      <div class="relative">
        <button
          @click="alertsOpen = !alertsOpen; profileMenuOpen = false"
          class="relative p-2.5 rounded-xl text-surface-600 hover:text-surface-950 hover:bg-surface-100 transition"
          title="Store Alerts"
        >
          <Bell class="w-[18px] h-[18px]" />
          <span
            v-if="totalAlertsCount > 0"
            class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white"
          ></span>
        </button>

        <transition name="pop">
          <div
            v-if="alertsOpen"
            class="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-elevated border border-surface-200 overflow-hidden z-50"
          >
            <div class="px-4 py-3 border-b border-surface-100 flex items-center justify-between">
              <span class="text-xs font-extrabold text-surface-900 uppercase tracking-wider">Store Alerts</span>
              <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-surface-100 text-surface-600">
                {{ totalAlertsCount }} active
              </span>
            </div>

            <div class="max-h-72 overflow-y-auto divide-y divide-surface-100">
              <router-link
                v-if="pendingOrders > 0"
                to="/vendor/orders?status=pending"
                @click="alertsOpen = false"
                class="flex items-start gap-3 p-3.5 hover:bg-surface-50 transition"
              >
                <div class="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                  <ClipboardList class="w-4 h-4" />
                </div>
                <div class="text-xs">
                  <p class="font-bold text-surface-900">{{ pendingOrders }} Pending Order(s)</p>
                  <p class="text-surface-500 mt-0.5">Awaiting confirmation and fulfillment.</p>
                </div>
              </router-link>

              <router-link
                v-for="item in lowStockAlerts.slice(0, 4)"
                :key="item.id"
                to="/vendor/products?stock_status=low_stock"
                @click="alertsOpen = false"
                class="flex items-start gap-3 p-3.5 hover:bg-surface-50 transition"
              >
                <div class="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle class="w-4 h-4" />
                </div>
                <div class="text-xs min-w-0">
                  <p class="font-bold text-surface-900 truncate">{{ item.name }}</p>
                  <p class="text-surface-500 mt-0.5">
                    Only <strong class="text-rose-600">{{ item.stock }}</strong> left in stock
                  </p>
                </div>
              </router-link>

              <div v-if="totalAlertsCount === 0" class="p-6 text-center text-xs text-surface-400">
                All caught up! No pending orders or low-stock warnings.
              </div>
            </div>
          </div>
        </transition>
      </div>

      <!-- Account Menu -->
      <div class="relative">
        <button
          @click="profileMenuOpen = !profileMenuOpen; alertsOpen = false"
          class="flex items-center gap-2 p-1 pr-2 rounded-xl border border-surface-200/90 bg-white hover:bg-surface-50 transition"
        >
          <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 text-white text-xs font-extrabold flex items-center justify-center">
            {{ ownerInitials }}
          </div>
          <div class="hidden xl:block text-left leading-tight">
            <p class="text-xs font-bold text-surface-900 max-w-[110px] truncate">
              {{ vendorAuth.user?.name || 'Vendor' }}
            </p>
            <p class="text-[10px] text-emerald-600 font-semibold">Approved</p>
          </div>
          <ChevronDown class="w-3.5 h-3.5 text-surface-400" />
        </button>

        <transition name="pop">
          <div
            v-if="profileMenuOpen"
            class="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-elevated border border-surface-200 py-2 z-50"
          >
            <div class="px-4 py-2.5 border-b border-surface-100">
              <p class="text-xs font-bold text-surface-900 truncate">{{ vendorAuth.vendor?.store_name }}</p>
              <p class="text-[11px] text-surface-500 truncate">{{ vendorAuth.user?.email }}</p>
            </div>

            <div class="py-1">
              <router-link
                to="/vendor/profile"
                @click="profileMenuOpen = false"
                class="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-surface-700 hover:bg-surface-50 hover:text-brand-600"
              >
                <Settings class="w-4 h-4" />
                <span>Store Profile & Branding</span>
              </router-link>
              <router-link
                to="/vendor/profile?tab=security"
                @click="profileMenuOpen = false"
                class="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-surface-700 hover:bg-surface-50 hover:text-brand-600"
              >
                <ShieldCheck class="w-4 h-4" />
                <span>Password & Security</span>
              </router-link>
              <router-link
                :to="`/products?vendor_slug=${vendorAuth.vendor?.slug || ''}`"
                target="_blank"
                @click="profileMenuOpen = false"
                class="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-surface-700 hover:bg-surface-50 hover:text-brand-600"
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
