<script setup>
import { onMounted, ref } from 'vue'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import { useVendorPortalStore } from '@/stores/vendorPortal'
import VendorSidebar from '@/components/vendor/VendorSidebar.vue'
import VendorNavbar from '@/components/vendor/VendorNavbar.vue'

const vendorAuth = useVendorAuthStore()
const vendorPortal = useVendorPortalStore()

const isMobileSidebarOpen = ref(false)
const isSidebarCollapsed = ref(localStorage.getItem('vendor_sidebar_collapsed') === '1')

const toggleSidebarCollapse = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
  localStorage.setItem('vendor_sidebar_collapsed', isSidebarCollapsed.value ? '1' : '0')
}

onMounted(async () => {
  await vendorAuth.fetchMe()
  if (!vendorPortal.dashboard) {
    vendorPortal.fetchDashboard({ period: '30d' })
  }
})
</script>

<template>
  <div class="min-h-screen bg-surface-100/75 flex font-sans text-surface-900">
    <VendorSidebar
      :mobileOpen="isMobileSidebarOpen"
      :collapsed="isSidebarCollapsed"
      @close="isMobileSidebarOpen = false"
    />

    <div
      class="flex-1 flex flex-col min-w-0 transition-all duration-300"
      :class="isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-[272px]'"
    >
      <VendorNavbar
        :sidebarCollapsed="isSidebarCollapsed"
        @open-mobile="isMobileSidebarOpen = true"
        @toggle-collapse="toggleSidebarCollapse"
      />

      <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
        <router-view v-slot="{ Component }">
          <transition name="vendor-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<style scoped>
.vendor-fade-enter-active,
.vendor-fade-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}
.vendor-fade-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.vendor-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
