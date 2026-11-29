<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import {
  ShoppingBag,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const form = ref({
  email: '',
  password: '',
})

const errorMessage = ref('')

const handleLogin = async () => {
  errorMessage.value = ''
  const result = await authStore.login({
    email: form.value.email,
    password: form.value.password,
  })

  if (result.success) {
    const redirectPath = route.query.redirect || '/admin/products'
    router.push(redirectPath)
  } else {
    errorMessage.value = result.error
  }
}

const fillDemoCredentials = () => {
  form.value.email = 'admin@hackit.test'
  form.value.password = 'password'
}
</script>

<template>
  <div class="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
    <div class="w-full max-w-md space-y-6">
      <!-- Header -->
      <div class="text-center space-y-2">
        <router-link to="/" class="inline-flex items-center gap-2 group">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
            <ShoppingBag class="w-5 h-5" />
          </div>
          <span class="text-xl font-black text-surface-950 font-sans tracking-tight">HACKIT</span>
        </router-link>
        <h2 class="text-2xl font-black text-surface-950 tracking-tight">Welcome Back</h2>
        <p class="text-xs text-surface-500">Sign in to manage inventory, catalog, and orders</p>
      </div>

      <!-- Card -->
      <div class="bg-white rounded-3xl border border-surface-200 p-8 shadow-elevated space-y-6">
        <!-- Error Alert -->
        <div v-if="errorMessage" class="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 font-medium">
          {{ errorMessage }}
        </div>

        <!-- Form -->
        <form @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-600 mb-1.5">Email Address</label>
            <div class="relative">
              <input
                type="email"
                v-model="form.email"
                required
                placeholder="you@domain.com"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
              <Mail class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block text-xs font-bold uppercase tracking-wider text-surface-600">Password</label>
              <a href="#" class="text-[11px] font-semibold text-brand-600 hover:underline">Forgot?</a>
            </div>
            <div class="relative">
              <input
                type="password"
                v-model="form.password"
                required
                placeholder="••••••••"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
              <Lock class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
            </div>
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="authStore.loading"
            class="w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold text-xs shadow-md shadow-brand-500/25 flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            <span v-if="authStore.loading" class="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
            <span>{{ authStore.loading ? 'Signing in...' : 'Sign In to Account' }}</span>
            <ArrowRight v-if="!authStore.loading" class="w-4 h-4" />
          </button>
        </form>

        <!-- Quick Fill Demo -->
        <div class="pt-4 border-t border-surface-100 flex items-center justify-between">
          <span class="text-[11px] text-surface-500">Testing credentials?</span>
          <button
            @click="fillDemoCredentials"
            class="text-[11px] font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1 transition"
          >
            <Zap class="w-3.5 h-3.5" />
            <span>Fill Demo Admin</span>
          </button>
        </div>
      </div>

      <!-- Footer switch to register -->
      <div class="text-center text-xs text-surface-500">
        Don't have an account yet?
        <router-link to="/register" class="font-bold text-brand-600 hover:text-brand-800 underline ml-1">
          Create an account
        </router-link>
      </div>
    </div>
  </div>
</template>
