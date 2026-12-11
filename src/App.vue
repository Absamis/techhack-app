<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import CartDrawer from '@/components/layout/CartDrawer.vue'
import ToastContainer from '@/components/common/ToastContainer.vue'

const route = useRoute()
const cartStore = useCartStore()
const isPortalRoute = computed(
  () => route.path.startsWith('/admin') || route.path.startsWith('/vendor')
)

onMounted(() => {
  if (!isPortalRoute.value) {
    cartStore.fetchCart()
  }
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-surface-50 text-surface-900 font-sans selection:bg-brand-500 selection:text-white">
    <!-- Main Storefront Navigation Bar (Hidden inside Vendor & Admin Portals) -->
    <Navbar v-if="!isPortalRoute" />

    <!-- Page Content View -->
    <main class="flex-1 flex flex-col">
      <router-view v-slot="{ Component }">
        <transition name="page-fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- Global Cart Drawer (Storefront only) -->
    <CartDrawer v-if="!isPortalRoute" />

    <!-- Global Floating Toast Notifications (Active everywhere) -->
    <ToastContainer />

    <!-- Modern Site Footer (Storefront only) -->
    <Footer v-if="!isPortalRoute" />
  </div>
</template>

<style scoped>
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
