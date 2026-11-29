<script setup>
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import CartDrawer from '@/components/layout/CartDrawer.vue'
import ToastContainer from '@/components/common/ToastContainer.vue'
</script>

<template>
  <div class="min-h-screen flex flex-col bg-surface-50 text-surface-900 font-sans selection:bg-brand-500 selection:text-white">
    <!-- Main Navigation Bar -->
    <Navbar />

    <!-- Page Content View -->
    <main class="flex-1">
      <router-view v-slot="{ Component }">
        <transition name="page-fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- Global Cart Drawer -->
    <CartDrawer />

    <!-- Global Floating Toast Notifications -->
    <ToastContainer />

    <!-- Modern Site Footer -->
    <Footer />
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
