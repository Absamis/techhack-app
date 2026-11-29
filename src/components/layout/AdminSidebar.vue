<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useProductStore } from '@/stores/products'
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  ExternalLink,
  LogOut,
  X,
  Sparkles,
} from 'lucide-vue-next'

const props = defineProps({
  mobileOpen: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close'])

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const productStore = useProductStore()

const userInitials = computed(() => {
  if (!authStore.user?.name) return 'M'
  return authStore.user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
})

const navItems = [
  {
    name: 'Dashboard Overview',
    path: '/admin',
    icon: LayoutDashboard,
    exact: true,
  },
  {
    name: 'Product Inventory',
    path: '/admin/products',
    icon: Package,
    badge: computed(() => productStore.userProducts.length),
  },
  {
    name: 'Upload Product',
    path: '/admin/upload',
    icon: PlusCircle,
    highlight: true,
  },
]

const isActive = (item) => {
  if (item.exact) {
    return route.path === item.path
  }
  return route.path.startsWith(item.path)
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div>
    <!-- Mobile Backdrop -->
    <transition name="fade">
      <div
        v-if="mobileOpen"
        class="fixed inset-0 z-40 bg-surface-950/60 backdrop-blur-sm lg:hidden"
        @click="emit('close')"
      ></div>
    </transition>

    <!-- Sidebar Container -->
    <aside
      class="fixed top-0 bottom-0 left-0 z-50 w-72 bg-surface-950 text-surface-300 flex flex-col justify-between border-r border-surface-800 transition-transform duration-300 ease-in-out lg:translate-x-0"
      :class="mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'"
    >
      <!-- Top Branding -->
      <div>
        <div class="h-20 px-6 border-b border-surface-800/80 flex items-center justify-between">
          <router-link to="/admin" class="flex items-center gap-3 group">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
              <ShoppingBag class="w-5 h-5" />
            </div>
            <div>
              <div class="text-base font-black text-white tracking-tight flex items-center gap-1">
                HACKIT<span class="w-1.5 h-1.5 rounded-full bg-brand-500"></span>
              </div>
              <span class="text-[10px] uppercase font-bold tracking-widest text-brand-400 block -mt-0.5">
                Merchant Sidenav
              </span>
            </div>
          </router-link>

          <!-- Close button on mobile -->
          <button
            @click="emit('close')"
            class="p-2 text-surface-400 hover:text-white rounded-lg lg:hidden"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Navigation Menu -->
        <div class="px-4 py-6 space-y-1.5">
          <div class="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-widest text-surface-500">
            Navigation
          </div>

          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            @click="emit('close')"
            class="flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all duration-200 group"
            :class="[
              isActive(item)
                ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30 font-extrabold'
                : 'text-surface-400 hover:text-white hover:bg-surface-900',
              item.highlight && !isActive(item) ? 'border border-brand-500/30 text-brand-400 hover:bg-brand-500/10' : ''
            ]"
          >
            <div class="flex items-center gap-3">
              <component
                :is="item.icon"
                class="w-4 h-4 transition-transform group-hover:scale-110"
                :class="isActive(item) ? 'text-white' : item.highlight ? 'text-brand-400' : 'text-surface-400 group-hover:text-white'"
              />
              <span>{{ item.name }}</span>
            </div>

            <span
              v-if="item.badge && item.badge.value > 0"
              class="px-2 py-0.5 rounded-full text-[10px] font-black"
              :class="isActive(item) ? 'bg-white/20 text-white' : 'bg-surface-800 text-surface-300'"
            >
              {{ item.badge.value }}
            </span>
          </router-link>
        </div>

        <!-- Quick Upload Promo Card in Sidebar -->
        <div class="mx-4 p-4 rounded-2xl bg-gradient-to-br from-surface-900 to-surface-900/40 border border-surface-800 space-y-3">
          <div class="flex items-center gap-2 text-xs font-bold text-white">
            <Sparkles class="w-4 h-4 text-brand-400 animate-pulse" />
            <span>Publish Catalog Items</span>
          </div>
          <p class="text-[11px] text-surface-400 leading-relaxed">
            Create, price, and publish your products directly to the live customer shop.
          </p>
          <router-link
            to="/admin/upload"
            @click="emit('close')"
            class="w-full py-2 px-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-sm"
          >
            <PlusCircle class="w-3.5 h-3.5" />
            <span>Upload Product</span>
          </router-link>
        </div>
      </div>

      <!-- Bottom User Profile & Storefront Return -->
      <div class="p-4 border-t border-surface-800/80 space-y-3 bg-surface-950/80">
        <!-- Return to Public Storefront -->
        <router-link
          to="/"
          class="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-surface-400 hover:text-white hover:bg-surface-900 transition border border-surface-800/60"
        >
          <div class="flex items-center gap-2">
            <ShoppingBag class="w-4 h-4 text-brand-400" />
            <span>Public Storefront</span>
          </div>
          <ExternalLink class="w-3.5 h-3.5 text-surface-500" />
        </router-link>

        <!-- User Profile Pill -->
        <div class="flex items-center justify-between p-2.5 rounded-2xl bg-surface-900 border border-surface-800">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white text-xs font-black flex items-center justify-center flex-shrink-0">
              {{ userInitials }}
            </div>
            <div class="min-w-0">
              <p class="text-xs font-bold text-white truncate">{{ authStore.user?.name || 'Merchant' }}</p>
              <p class="text-[10px] text-surface-400 truncate">{{ authStore.user?.email }}</p>
            </div>
          </div>

          <button
            @click="handleLogout"
            class="p-2 text-surface-400 hover:text-rose-400 transition rounded-lg hover:bg-surface-800"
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
