<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import AdminSidebar from '@/components/layout/AdminSidebar.vue'
import {
  Menu,
  ShoppingBag,
  PlusCircle,
  ExternalLink,
} from 'lucide-vue-next'

const route = useRoute()
const isMobileSidebarOpen = ref(false)
</script>

<template>
  <div class="min-h-screen bg-surface-100 flex font-sans text-surface-900 selection:bg-brand-500 selection:text-white">
    <!-- Dedicated Sidenav -->
    <AdminSidebar
      :mobileOpen="isMobileSidebarOpen"
      @close="isMobileSidebarOpen = false"
    />

    <!-- Main Dashboard Body Area -->
    <div class="flex-1 flex flex-col min-w-0 lg:pl-72 transition-all">
      <!-- Dashboard Top Header Bar -->
      <header class="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-surface-200 px-4 sm:px-8 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <!-- Mobile Sidebar Toggle -->
          <button
            @click="isMobileSidebarOpen = true"
            class="p-2 rounded-xl text-surface-600 hover:text-surface-900 hover:bg-surface-100 lg:hidden"
            title="Open Navigation"
          >
            <Menu class="w-5 h-5" />
          </button>

          <!-- Current Breadcrumb -->
          <div class="flex items-center gap-2 text-xs font-medium text-surface-500">
            <span>Merchant Hub</span>
            <span>/</span>
            <span class="text-surface-900 font-bold capitalize">
              {{ route.name?.replace('admin-', '').replace('-', ' ') || 'Overview' }}
            </span>
          </div>
        </div>

        <!-- Top Header Action Controls -->
        <div class="flex items-center gap-3">
          <router-link
            to="/admin/upload"
            class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            <PlusCircle class="w-4 h-4" />
            <span>Upload Product</span>
          </router-link>

          <router-link
            to="/"
            target="_blank"
            class="inline-flex items-center gap-1.5 px-3 py-2 bg-surface-100 hover:bg-surface-200 text-surface-700 rounded-xl text-xs font-semibold transition"
          >
            <ShoppingBag class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">Storefront</span>
            <ExternalLink class="w-3.5 h-3.5 text-surface-400" />
          </router-link>
        </div>
      </header>

      <!-- Dashboard View Content (Dynamic Router Outlet) -->
      <main class="flex-1 p-4 sm:p-8 overflow-y-auto">
        <router-view v-slot="{ Component }">
          <transition name="admin-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-fade-enter-active,
.admin-fade-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.admin-fade-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.admin-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
