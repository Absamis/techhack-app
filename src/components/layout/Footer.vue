<script setup>
import { ref } from 'vue'
import {
  ShoppingBag,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  ArrowRight,
  Heart,
} from 'lucide-vue-next'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
const email = ref('')

const subscribeNewsletter = () => {
  if (!email.value || !email.value.includes('@')) {
    toast.error('Please enter a valid email address.')
    return
  }
  toast.success('Thank you for subscribing! Check your inbox for your 10% welcome coupon.')
  email.value = ''
}
</script>

<template>
  <footer class="bg-surface-950 text-surface-300 pt-16 pb-12 border-t border-surface-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Trust Pillars / Features -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-surface-800/80">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-surface-900 border border-surface-800 flex items-center justify-center text-brand-400 flex-shrink-0">
            <Truck class="w-6 h-6" />
          </div>
          <div>
            <h4 class="text-sm font-bold text-white">Express Delivery</h4>
            <p class="text-xs text-surface-400 mt-0.5">Complimentary for orders $100+</p>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-surface-900 border border-surface-800 flex items-center justify-center text-brand-400 flex-shrink-0">
            <ShieldCheck class="w-6 h-6" />
          </div>
          <div>
            <h4 class="text-sm font-bold text-white">Secure Payments</h4>
            <p class="text-xs text-surface-400 mt-0.5">Sanctum 256-bit encrypted</p>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-surface-900 border border-surface-800 flex items-center justify-center text-brand-400 flex-shrink-0">
            <RotateCcw class="w-6 h-6" />
          </div>
          <div>
            <h4 class="text-sm font-bold text-white">30-Day Hassle-Free</h4>
            <p class="text-xs text-surface-400 mt-0.5">Instant refunds & returns</p>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-surface-900 border border-surface-800 flex items-center justify-center text-brand-400 flex-shrink-0">
            <Headphones class="w-6 h-6" />
          </div>
          <div>
            <h4 class="text-sm font-bold text-white">24/7 Dedicated Support</h4>
            <p class="text-xs text-surface-400 mt-0.5">Live expert consultation</p>
          </div>
        </div>
      </div>

      <!-- Main Footer Grid -->
      <div class="grid grid-cols-1 md:grid-cols-5 gap-10 py-12">
        <!-- Brand Info -->
        <div class="md:col-span-2 space-y-4">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white">
              <ShoppingBag class="w-5 h-5" />
            </div>
            <span class="text-xl font-extrabold text-white tracking-tight">HACKIT<span class="text-brand-400">.</span></span>
          </div>
          <p class="text-sm text-surface-400 max-w-sm leading-relaxed">
            The next-generation commerce platform curated for modern innovators, creators, and tech enthusiasts. Seamlessly integrating Laravel RESTful APIs with cutting-edge Vue 3 frontend design.
          </p>

          <!-- Newsletter subscribe -->
          <div class="pt-2">
            <span class="text-xs font-semibold uppercase tracking-wider text-surface-300">Join our insider drop list</span>
            <form @submit.prevent="subscribeNewsletter" class="mt-2 flex gap-2 max-w-sm">
              <input
                type="email"
                v-model="email"
                placeholder="Enter your email"
                class="flex-1 bg-surface-900 border border-surface-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
              />
              <button
                type="submit"
                class="bg-brand-600 hover:bg-brand-500 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition flex items-center gap-1 shadow-sm"
              >
                <span>Join</span>
                <ArrowRight class="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        <!-- Links: Quick Shop -->
        <div>
          <h5 class="text-xs font-bold uppercase tracking-wider text-surface-200 mb-4">Marketplace</h5>
          <ul class="space-y-2.5 text-sm">
            <li><router-link to="/products" class="hover:text-white transition">All Products</router-link></li>
            <li><router-link to="/products?category=Electronics" class="hover:text-white transition">Electronics</router-link></li>
            <li><router-link to="/products?category=Audio" class="hover:text-white transition">Audio & Sound</router-link></li>
            <li><router-link to="/products?category=Gaming" class="hover:text-white transition">Gaming Gear</router-link></li>
            <li><router-link to="/products?category=Wearables" class="hover:text-white transition">Wearables</router-link></li>
          </ul>
        </div>

        <!-- Links: Account & Cart -->
        <div>
          <h5 class="text-xs font-bold uppercase tracking-wider text-surface-200 mb-4">Account & Order</h5>
          <ul class="space-y-2.5 text-sm">
            <li><router-link to="/cart" class="hover:text-white transition">Shopping Cart</router-link></li>
            <li><router-link to="/wishlist" class="hover:text-white transition">My Wishlist</router-link></li>
            <li><router-link to="/login" class="hover:text-white transition">Customer Sign In</router-link></li>
            <li><router-link to="/register" class="hover:text-white transition">Create Account</router-link></li>
            <li><router-link to="/admin/products" class="hover:text-white transition">Merchant Dashboard</router-link></li>
          </ul>
        </div>

        <!-- Links: API & Architecture -->
        <div>
          <h5 class="text-xs font-bold uppercase tracking-wider text-surface-200 mb-4">Architecture</h5>
          <ul class="space-y-2.5 text-sm">
            <li class="text-surface-400">Laravel 11 REST API</li>
            <li class="text-surface-400">Sanctum Token Auth</li>
            <li class="text-surface-400">Vue 3 Composition API</li>
            <li class="text-surface-400">Tailwind CSS v3.4</li>
            <li class="text-surface-400">Pinia State Stores</li>
          </ul>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="pt-8 mt-4 border-t border-surface-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-surface-500">
        <p>© 2026 HACKIT Inc. All rights reserved. Crafted with Vue 3 & Laravel API.</p>
        <div class="flex items-center gap-6">
          <span class="hover:text-surface-300 transition cursor-pointer">Privacy Policy</span>
          <span class="hover:text-surface-300 transition cursor-pointer">Terms of Service</span>
          <span class="hover:text-surface-300 transition cursor-pointer">API Docs</span>
        </div>
      </div>
    </div>
  </footer>
</template>
