<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import {
  ShoppingBag,
  Heart,
  Search,
  User,
  LogOut,
  LayoutDashboard,
  Menu,
  X,
  ChevronDown,
  Sparkles,
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()

const isMobileMenuOpen = ref(false)
const isProfileDropdownOpen = ref(false)
const searchQuery = ref('')

const totalWishlist = computed(() => wishlistStore.items.length)

const handleSearch = () => {
  if (!searchQuery.value.trim()) return
  router.push({
    name: 'products',
    query: { search: searchQuery.value.trim() },
  })
  isMobileMenuOpen.value = false
}

const handleLogout = async () => {
  isProfileDropdownOpen.value = false
  await authStore.logout()
  router.push({ name: 'home' })
}

const userInitials = computed(() => {
  if (!authStore.user?.name) return 'U'
  return authStore.user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
})
</script>

<template>
  <header class="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-surface-200 transition-all">
    <!-- Top announcement bar -->
    <div class="bg-surface-900 text-surface-200 text-xs py-2 px-4 text-center font-medium flex items-center justify-center gap-2">
      <Sparkles class="w-3.5 h-3.5 text-brand-400 animate-pulse" />
      <span>Winter Exclusive: Use code <strong class="text-white font-bold bg-surface-800 px-1.5 py-0.5 rounded border border-surface-700">HACKIT10</strong> for 10% off all orders</span>
      <span class="hidden sm:inline text-surface-500">|</span>
      <span class="hidden sm:inline text-surface-400">Free shipping on orders over $100</span>
    </div>

    <!-- Main Navigation Bar -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-18 py-3">
        <!-- Logo -->
        <div class="flex items-center gap-8">
          <router-link to="/" class="flex items-center gap-2.5 group">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform duration-200">
              <ShoppingBag class="w-5 h-5 text-white" />
            </div>
            <div class="flex flex-col">
              <span class="text-xl font-extrabold tracking-tight text-surface-950 flex items-center gap-1 font-sans">
                HACKIT<span class="w-2 h-2 rounded-full bg-brand-500 inline-block"></span>
              </span>
              <span class="text-[10px] uppercase font-bold tracking-widest text-surface-400 -mt-1">Commerce</span>
            </div>
          </router-link>

          <!-- Desktop Navigation Links -->
          <nav class="hidden md:flex items-center gap-1 lg:gap-2">
            <router-link
              to="/"
              class="px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
              :class="route.name === 'home' ? 'text-brand-600 bg-brand-50' : 'text-surface-600 hover:text-surface-950 hover:bg-surface-100'"
            >
              Home
            </router-link>
            <router-link
              to="/products"
              class="px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
              :class="route.name === 'products' ? 'text-brand-600 bg-brand-50' : 'text-surface-600 hover:text-surface-950 hover:bg-surface-100'"
            >
              Catalog & Shop
            </router-link>
            <router-link
              to="/logistics"
              class="px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
              :class="route.path.startsWith('/logistics') ? 'text-brand-600 bg-brand-50' : 'text-surface-600 hover:text-surface-950 hover:bg-surface-100'"
            >
              Send Package
            </router-link>
            <router-link
              to="/vendor"
              class="px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5"
              :class="route.path.startsWith('/vendor') ? 'text-brand-600 bg-brand-50' : 'text-surface-600 hover:text-surface-950 hover:bg-surface-100'"
            >
              <LayoutDashboard class="w-4 h-4 text-brand-500" />
              <span>Seller Hub</span>
            </router-link>
          </nav>
        </div>

        <!-- Search Bar (Desktop) -->
        <div class="hidden lg:flex flex-1 max-w-md mx-8">
          <form @submit.prevent="handleSearch" class="relative w-full">
            <input
              type="text"
              v-model="searchQuery"
              placeholder="Search products, brands, categories..."
              class="w-full bg-surface-100/80 border border-surface-200 text-surface-900 text-sm rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white transition"
            />
            <Search class="w-4 h-4 text-surface-400 absolute left-3.5 top-3" />
          </form>
        </div>

        <!-- Action Buttons (Wishlist, Cart, Profile) -->
        <div class="flex items-center gap-2 sm:gap-3">
          <!-- Wishlist Button -->
          <router-link
            to="/wishlist"
            class="relative p-2.5 text-surface-600 hover:text-surface-950 hover:bg-surface-100 rounded-xl transition"
            title="Wishlist"
          >
            <Heart class="w-5 h-5" />
            <span
              v-if="totalWishlist > 0"
              class="absolute -top-1 -right-1 bg-rose-500 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-white animate-scale-in"
            >
              {{ totalWishlist }}
            </span>
          </router-link>

          <!-- Cart Drawer Button -->
          <button
            @click="cartStore.toggleDrawer()"
            class="relative flex items-center gap-2 p-2 sm:px-3.5 sm:py-2 bg-surface-100 hover:bg-surface-200/80 text-surface-800 rounded-xl font-medium transition group"
            title="View Cart"
          >
            <div class="relative">
              <ShoppingBag class="w-5 h-5 text-surface-700 group-hover:text-brand-600 transition-colors" />
              <span
                v-if="cartStore.totalItems > 0"
                class="absolute -top-2 -right-2 bg-brand-600 text-white text-[11px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center ring-2 ring-white animate-scale-in"
              >
                {{ cartStore.totalItems }}
              </span>
            </div>
            <span class="hidden sm:inline text-xs font-bold text-surface-900">
              ${{ cartStore.subtotal.toFixed(2) }}
            </span>
          </button>

          <!-- Auth state / Profile -->
          <div v-if="authStore.isAuthenticated" class="relative">
            <button
              @click="isProfileDropdownOpen = !isProfileDropdownOpen"
              class="flex items-center gap-2 p-1.5 rounded-xl hover:bg-surface-100 transition border border-transparent hover:border-surface-200"
            >
              <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-500 to-indigo-600 text-white text-xs font-bold flex items-center justify-center shadow-sm">
                {{ userInitials }}
              </div>
              <ChevronDown class="w-4 h-4 text-surface-500 hidden sm:inline" />
            </button>

            <!-- Dropdown Menu -->
            <transition name="scale-fade">
              <div
                v-if="isProfileDropdownOpen"
                @click.away="isProfileDropdownOpen = false"
                class="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-elevated border border-surface-200 py-2 z-50 glass-dropdown"
              >
                <div class="px-4 py-2 border-b border-surface-100">
                  <p class="text-xs text-surface-500 font-medium">Signed in as</p>
                  <p class="text-sm font-bold text-surface-900 truncate">{{ authStore.user?.name }}</p>
                  <p class="text-xs text-surface-400 truncate">{{ authStore.user?.email }}</p>
                </div>
                <div class="py-1">
                  <router-link
                    to="/orders"
                    @click="isProfileDropdownOpen = false"
                    class="flex items-center gap-2.5 px-4 py-2 text-sm text-surface-700 hover:bg-surface-50 hover:text-brand-600 transition"
                  >
                    <ShoppingBag class="w-4 h-4" />
                    <span>My Orders</span>
                  </router-link>
                  <router-link
                    to="/profile"
                    @click="isProfileDropdownOpen = false"
                    class="flex items-center gap-2.5 px-4 py-2 text-sm text-surface-700 hover:bg-surface-50 hover:text-brand-600 transition"
                  >
                    <User class="w-4 h-4" />
                    <span>My Profile</span>
                  </router-link>
                  <router-link
                    to="/wishlist"
                    @click="isProfileDropdownOpen = false"
                    class="flex items-center gap-2.5 px-4 py-2 text-sm text-surface-700 hover:bg-surface-50 hover:text-brand-600 transition"
                  >
                    <Heart class="w-4 h-4" />
                    <span>My Wishlist</span>
                  </router-link>
                  <router-link
                    v-if="authStore.user?.role === 'vendor'"
                    to="/vendor"
                    @click="isProfileDropdownOpen = false"
                    class="flex items-center gap-2.5 px-4 py-2 text-sm text-surface-700 hover:bg-surface-50 hover:text-brand-600 transition"
                  >
                    <LayoutDashboard class="w-4 h-4" />
                    <span>Seller Hub</span>
                  </router-link>
                </div>
                <div class="border-t border-surface-100 pt-1">
                  <button
                    @click="handleLogout"
                    class="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition"
                  >
                    <LogOut class="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </transition>
          </div>

          <!-- Guest Buttons -->
          <div v-else class="flex items-center gap-2">
            <router-link
              to="/login"
              class="px-3.5 py-2 text-sm font-semibold text-surface-700 hover:text-surface-950 transition rounded-xl hover:bg-surface-100"
            >
              Sign In
            </router-link>
            <router-link
              to="/register"
              class="hidden sm:inline-flex items-center px-4 py-2 text-sm font-bold text-white bg-surface-900 hover:bg-brand-600 rounded-xl transition shadow-sm"
            >
              Join Free
            </router-link>
          </div>

          <!-- Mobile Hamburger Toggle -->
          <button
            @click="isMobileMenuOpen = !isMobileMenuOpen"
            class="md:hidden p-2 text-surface-600 hover:text-surface-950 hover:bg-surface-100 rounded-xl transition"
          >
            <Menu v-if="!isMobileMenuOpen" class="w-6 h-6" />
            <X v-else class="w-6 h-6" />
          </button>
        </div>
      </div>

      <!-- Mobile Search Form -->
      <div class="pb-3 lg:hidden">
        <form @submit.prevent="handleSearch" class="relative w-full">
          <input
            type="text"
            v-model="searchQuery"
            placeholder="Search products..."
            class="w-full bg-surface-100 border border-surface-200 text-surface-900 text-sm rounded-xl pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
          <Search class="w-4 h-4 text-surface-400 absolute left-3.5 top-2.5" />
        </form>
      </div>
    </div>

    <!-- Mobile Slide Menu -->
    <transition name="slide-down">
      <div
        v-if="isMobileMenuOpen"
        class="md:hidden border-t border-surface-200 bg-white px-4 pt-3 pb-6 space-y-2"
      >
        <router-link
          to="/"
          @click="isMobileMenuOpen = false"
          class="block px-3 py-2 rounded-lg text-base font-medium text-surface-800 hover:bg-surface-100"
        >
          Home
        </router-link>
        <router-link
          to="/products"
          @click="isMobileMenuOpen = false"
          class="block px-3 py-2 rounded-lg text-base font-medium text-surface-800 hover:bg-surface-100"
        >
          Catalog & Shop
        </router-link>
        <router-link
          to="/wishlist"
          @click="isMobileMenuOpen = false"
          class="block px-3 py-2 rounded-lg text-base font-medium text-surface-800 hover:bg-surface-100"
        >
          Wishlist ({{ totalWishlist }})
        </router-link>
        <router-link
          to="/cart"
          @click="isMobileMenuOpen = false"
          class="block px-3 py-2 rounded-lg text-base font-medium text-surface-800 hover:bg-surface-100"
        >
          Cart ({{ cartStore.totalItems }})
        </router-link>
        <router-link
          to="/logistics"
          @click="isMobileMenuOpen = false"
          class="block px-3 py-2 rounded-lg text-base font-medium text-surface-800 hover:bg-surface-100"
        >
          Send Package (Peearns)
        </router-link>
        <router-link
          to="/vendor"
          @click="isMobileMenuOpen = false"
          class="block px-3 py-2 rounded-lg text-base font-semibold text-brand-600 hover:bg-brand-50"
        >
          Seller Hub (Vendor Portal)
        </router-link>

        <div v-if="authStore.isAuthenticated" class="pt-3 border-t border-surface-100 space-y-2">
          <div class="px-3 py-1 text-xs text-surface-500">
            Signed in as <strong>{{ authStore.user?.name }}</strong>
          </div>
          <router-link
            to="/orders"
            @click="isMobileMenuOpen = false"
            class="block px-3 py-2 rounded-lg text-base font-medium text-brand-600 bg-brand-50"
          >
            My Orders
          </router-link>
          <router-link
            to="/profile"
            @click="isMobileMenuOpen = false"
            class="block px-3 py-2 rounded-lg text-base font-medium text-surface-800 hover:bg-surface-100"
          >
            My Profile
          </router-link>
          <button
            @click="handleLogout"
            class="w-full text-left px-3 py-2 rounded-lg text-base font-medium text-rose-600 hover:bg-rose-50"
          >
            Sign Out
          </button>
        </div>
        <div v-else class="pt-3 border-t border-surface-100 flex gap-2">
          <router-link
            to="/login"
            @click="isMobileMenuOpen = false"
            class="flex-1 py-2 text-center text-sm font-semibold rounded-xl border border-surface-300"
          >
            Sign In
          </router-link>
          <router-link
            to="/register"
            @click="isMobileMenuOpen = false"
            class="flex-1 py-2 text-center text-sm font-semibold rounded-xl bg-surface-900 text-white"
          >
            Join Free
          </router-link>
        </div>
      </div>
    </transition>
  </header>
</template>

<style scoped>
.scale-fade-enter-active,
.scale-fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.scale-fade-enter-from,
.scale-fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
