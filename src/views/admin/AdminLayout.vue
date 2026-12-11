<script setup>
import { onMounted, ref } from 'vue'
import { useAdminAuthStore } from '@/stores/adminAuth'
import { useAdminPortalStore } from '@/stores/adminPortal'
import AdminSidebar from '@/components/layout/AdminSidebar.vue'
import AdminNavbar from '@/components/layout/AdminNavbar.vue'

const adminAuth = useAdminAuthStore()
const adminPortal = useAdminPortalStore()

const isMobileSidebarOpen = ref(false)
const isSidebarCollapsed = ref(localStorage.getItem('admin_sidebar_collapsed') === '1')

const toggleSidebarCollapse = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
  localStorage.setItem('admin_sidebar_collapsed', isSidebarCollapsed.value ? '1' : '0')
}

onMounted(async () => {
  await adminAuth.fetchMe()
  adminPortal.fetchDashboard()
})
</script>

<template>
  <div class="min-h-screen bg-surface-100/75 flex font-sans text-surface-900">
    <AdminSidebar
      :mobileOpen="isMobileSidebarOpen"
      :collapsed="isSidebarCollapsed"
      @close="isMobileSidebarOpen = false"
    />

    <div
      class="flex-1 flex flex-col min-w-0 transition-all duration-300"
      :class="isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-[272px]'"
    >
      <AdminNavbar
        :sidebarCollapsed="isSidebarCollapsed"
        @open-mobile="isMobileSidebarOpen = true"
        @toggle-collapse="toggleSidebarCollapse"
      />

      <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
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
  transition: opacity 0.16s ease, transform 0.16s ease;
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
