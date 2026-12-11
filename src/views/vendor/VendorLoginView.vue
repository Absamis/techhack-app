<script setup>
import { reactive, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import VendorAuthShell from '@/components/vendor/VendorAuthShell.vue'
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertTriangle, Clock, Ban } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const vendorAuth = useVendorAuthStore()

const showPassword = ref(false)
const form = reactive({
  email: '',
  password: '',
})

const isSessionExpired = computed(() => route.query.expired === '1')

const statusBannerStyle = computed(() => {
  const status = vendorAuth.accountStatusAlert?.status
  if (status === 'pending') {
    return {
      wrapper: 'bg-amber-50 border-amber-200 text-amber-900',
      icon: Clock,
      title: 'Application Pending Approval',
    }
  }
  if (status === 'suspended') {
    return {
      wrapper: 'bg-rose-50 border-rose-200 text-rose-900',
      icon: Ban,
      title: 'Store Account Suspended',
    }
  }
  return {
    wrapper: 'bg-rose-50 border-rose-200 text-rose-900',
    icon: AlertTriangle,
    title: 'Application Rejected',
  }
})

const handleSubmit = async () => {
  const result = await vendorAuth.login({
    email: form.email,
    password: form.password,
    device_name: 'HACKIT Vendor Web',
  })

  if (result.success) {
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/vendor'
    router.push(redirect)
  }
}
</script>

<template>
  <VendorAuthShell>
    <div class="bg-white rounded-3xl border border-surface-200/80 shadow-soft p-7 sm:p-10 space-y-6">
      <div class="space-y-1.5">
        <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 text-xs font-bold">
          Vendor Sign In
        </span>
        <h2 class="text-2xl font-extrabold text-surface-950 tracking-tight">
          Access your Seller Dashboard
        </h2>
        <p class="text-sm text-surface-500">
          Sign in with your approved vendor credentials to manage your store.
        </p>
      </div>

      <!-- Session expired notice -->
      <div
        v-if="isSessionExpired"
        class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-2.5"
      >
        <Clock class="w-4 h-4 text-amber-600 flex-shrink-0" />
        <span>Your vendor session expired. Please sign in again to continue.</span>
      </div>

      <!-- Pending / Suspended / Rejected Status Alert -->
      <div
        v-if="vendorAuth.accountStatusAlert"
        class="p-4 rounded-2xl border text-xs space-y-1"
        :class="statusBannerStyle.wrapper"
      >
        <div class="flex items-center gap-2 font-bold text-sm">
          <component :is="statusBannerStyle.icon" class="w-4 h-4 flex-shrink-0" />
          <span>{{ statusBannerStyle.title }}</span>
        </div>
        <p>{{ vendorAuth.accountStatusAlert.message }}</p>
        <p v-if="vendorAuth.accountStatusAlert.rejectionReason" class="font-semibold pt-1">
          Reason: {{ vendorAuth.accountStatusAlert.rejectionReason }}
        </p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-surface-700 uppercase tracking-wider mb-1.5">
            Email Address
          </label>
          <div class="relative">
            <Mail class="w-4 h-4 text-surface-400 absolute left-3.5 top-3.5" />
            <input
              v-model="form.email"
              type="email"
              required
              autocomplete="email"
              placeholder="you@yourstore.com"
              class="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 bg-surface-50/60 text-sm text-surface-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="block text-xs font-bold text-surface-700 uppercase tracking-wider">
              Password
            </label>
            <router-link
              to="/vendor/forgot-password"
              class="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Forgot password?
            </router-link>
          </div>
          <div class="relative">
            <Lock class="w-4 h-4 text-surface-400 absolute left-3.5 top-3.5" />
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              required
              autocomplete="current-password"
              placeholder="Enter your password"
              class="w-full pl-10 pr-11 py-3 rounded-xl border border-surface-200 bg-surface-50/60 text-sm text-surface-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute right-3 top-3 p-1 text-surface-400 hover:text-surface-700 rounded-lg"
            >
              <EyeOff v-if="showPassword" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <button
          type="submit"
          :disabled="vendorAuth.loading"
          class="w-full py-3.5 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-brand-600/25 transition"
        >
          <span>{{ vendorAuth.loading ? 'Signing in...' : 'Sign In to Vendor Hub' }}</span>
          <ArrowRight class="w-4 h-4" />
        </button>
      </form>

      <div class="pt-4 border-t border-surface-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-surface-500">
        <span>New to selling on HACKIT?</span>
        <router-link to="/vendor/register" class="font-bold text-brand-600 hover:text-brand-700">
          Create a Vendor Account →
        </router-link>
      </div>
    </div>
  </VendorAuthShell>
</template>
