<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import { useVendorPortalStore } from '@/stores/vendorPortal'
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Truck,
  Settings,
  Wallet,
  Store,
  ExternalLink,
  LogOut,
  X,
  Plus,
  Sparkles,
} from 'lucide-vue-next'

const props = defineProps({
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
const vendorAuth = useVendorAuthStore()
const vendorPortal = useVendorPortalStore()

const storeName = computed(() => vendorAuth.vendor?.store_name || 'Your Store')
const storeSlug = computed(() => vendorAuth.vendor?.slug || 'store')
const storeLogo = computed(() => vendorAuth.vendor?.logo_url || null)

const storeInitials = computed(() => {
  return storeName.value
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'VS'
})

const pendingOrdersCount = computed(
  () => vendorPortal.dashboard?.summary?.pending_orders ?? 0
)
const totalProductsCount = computed(
  () => vendorPortal.dashboard?.products_summary?.total_products ?? 0
)

const navGroups = computed(() => [
  {
    label: 'Overview',
    items: [
      {
        name: 'Dashboard',
        to: '/vendor',
        icon: LayoutDashboard,
        exact: true,
      },
    ],
  },
  {
    label: 'Commerce',
    items: [
      {
        name: 'Products',
        to: '/vendor/products',
        icon: Package,
        badge: totalProductsCount.value,
        badgeTone: 'neutral',
      },
      {
        name: 'Orders',
        to: '/vendor/orders',
        icon: ClipboardList,
        badge: pendingOrdersCount.value,
        badgeTone: 'amber',
      },
      {
        name: 'Logistics',
        to: '/vendor/logistics',
        icon: Truck,
      },
    ],
  },
  {
    label: 'Store & Finance',
    items: [
      {
        name: 'Store Profile',
        to: '/vendor/profile',
        icon: Settings,
        exactTab: 'general',
      },
      {
        name: 'Payouts',
        to: '/vendor/profile?tab=payout',
        icon: Wallet,
        exactTab: 'payout',
      },
    ],
  },
])

const isItemActive = (item) => {
  if (item.exact) {
    return route.path === item.to
  }
  if (item.exactTab) {
    const activeTab = typeof route.query.tab === 'string' ? route.query.tab : 'general'
    return route.path === '/vendor/profile' && activeTab === item.exactTab
  }
  return route.path.startsWith(item.to)
}

const handleLogout = async () => {
  await vendorAuth.logout()
  router.push('/vendor/login')
}
</script>

<template>
  <div>
    <!-- Mobile Backdrop -->
    <transition name="fade">
      <div
        v-if="mobileOpen"
        class="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        @click="emit('close')"
      ></div>
    </transition>

    <!-- Sidebar Rail -->
    <aside
      class="fixed top-0 bottom-0 left-0 z-50 bg-slate-950 text-slate-300 flex flex-col justify-between border-r border-slate-800/80 transition-all duration-300 ease-out"
      :class="[
        collapsed ? 'lg:w-20' : 'lg:w-[272px]',
        mobileOpen ? 'w-[272px] translate-x-0' : 'w-[272px] -translate-x-full lg:translate-x-0',
      ]"
    >
      <!-- Top Section -->
      <div class="flex flex-col min-h-0 flex-1">
        <!-- Brand / Store Identity -->
        <div
          class="h-16 px-4 border-b border-slate-800/80 flex items-center justify-between flex-shrink-0"
          :class="collapsed ? 'lg:justify-center lg:px-2' : ''"
        >
          <router-link to="/vendor" class="flex items-center gap-3 min-w-0 group" @click="emit('close')">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 via-indigo-500 to-violet-600 p-0.5 flex-shrink-0 shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
              <img
                v-if="storeLogo"
                :src="storeLogo"
                :alt="storeName"
                class="w-full h-full object-cover rounded-[10px] bg-slate-900"
              />
              <div
                v-else
                class="w-full h-full rounded-[10px] bg-slate-950/30 flex items-center justify-center text-white text-xs font-black"
              >
                {{ storeInitials }}
              </div>
            </div>

            <div v-show="!collapsed" class="min-w-0">
              <div class="text-sm font-extrabold text-white truncate flex items-center gap-1.5">
                <span class="truncate">{{ storeName }}</span>
              </div>
              <div class="flex items-center gap-1.5 mt-0.5">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span class="text-[11px] text-slate-400 truncate">@{{ storeSlug }}</span>
              </div>
            </div>
          </router-link>

          <button
            @click="emit('close')"
            class="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 lg:hidden"
            title="Close menu"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Scrollable Nav Groups -->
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
                  class="w-[18px] h-[18px] flex-shrink-0 transition-transform group-hover:scale-105"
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

          <!-- Quick Publish Card (Expanded only) -->
          <div
            v-if="!collapsed"
            class="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 border border-slate-800/90 space-y-3"
          >
            <div class="flex items-center gap-2 text-xs font-bold text-white">
              <Sparkles class="w-4 h-4 text-brand-400" />
              <span>Grow Your Catalog</span>
            </div>
            <p class="text-[11px] text-slate-400 leading-relaxed">
              Launch new listings with SKU tracking and compare-at pricing.
            </p>
            <router-link
              to="/vendor/products?action=new"
              @click="emit('close')"
              class="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-brand-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-white/10 hover:border-brand-500 transition"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>Add Product</span>
            </router-link>
          </div>
        </div>
      </div>

      <!-- Bottom Storefront & Account Footer -->
      <div class="p-3 border-t border-slate-800/80 space-y-2 bg-slate-950/90">
        <router-link
          :to="`/products?vendor_slug=${storeSlug}`"
          target="_blank"
          :title="collapsed ? 'View Live Storefront' : ''"
          class="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-900 transition border border-slate-800/70"
          :class="collapsed ? 'lg:justify-center lg:px-2' : ''"
        >
          <div class="flex items-center gap-2.5">
            <Store class="w-4 h-4 text-brand-400 flex-shrink-0" />
            <span v-show="!collapsed">View Storefront</span>
          </div>
          <ExternalLink v-show="!collapsed" class="w-3.5 h-3.5 text-slate-500" />
        </router-link>

        <div
          class="flex items-center justify-between p-2 rounded-2xl bg-slate-900/90 border border-slate-800/80"
          :class="collapsed ? 'lg:justify-center' : ''"
        >
          <div v-show="!collapsed" class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-xl bg-brand-600/20 text-brand-300 border border-brand-500/30 text-xs font-extrabold flex items-center justify-center flex-shrink-0">
              {{ (vendorAuth.user?.name || 'V').charAt(0).toUpperCase() }}
            </div>
            <div class="min-w-0">
              <p class="text-xs font-bold text-white truncate">{{ vendorAuth.user?.name }}</p>
              <p class="text-[10px] text-slate-400 truncate">{{ vendorAuth.user?.email }}</p>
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
