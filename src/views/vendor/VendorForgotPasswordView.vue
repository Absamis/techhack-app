<script setup>
import { ref } from 'vue'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import VendorAuthShell from '@/components/vendor/VendorAuthShell.vue'
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-vue-next'

const vendorAuth = useVendorAuthStore()
const email = ref('')
const sentMessage = ref('')

const handleSubmit = async () => {
  const result = await vendorAuth.forgotPassword(email.value)
  if (result.success) {
    sentMessage.value = result.message
  }
}
</script>

<template>
  <VendorAuthShell>
    <div class="bg-white rounded-3xl border border-surface-200/80 shadow-soft p-8 sm:p-10 space-y-6">
      <div class="space-y-1.5">
        <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 text-xs font-bold">
          Account Recovery
        </span>
        <h2 class="text-2xl font-extrabold text-surface-950 tracking-tight">
          Reset your Vendor Password
        </h2>
        <p class="text-sm text-surface-500">
          Enter your vendor email address and we'll send you password reset instructions.
        </p>
      </div>

      <div
        v-if="sentMessage"
        class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-start gap-2.5"
      >
        <CheckCircle2 class="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
        <span>{{ sentMessage }}</span>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-surface-700 uppercase tracking-wider mb-1.5">
            Email Address
          </label>
          <div class="relative">
            <Mail class="w-4 h-4 text-surface-400 absolute left-3.5 top-3.5" />
            <input
              v-model="email"
              type="email"
              required
              placeholder="you@yourstore.com"
              class="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
        </div>

        <button
          type="submit"
          :disabled="vendorAuth.loading"
          class="w-full py-3.5 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
        >
          <span>{{ vendorAuth.loading ? 'Sending...' : 'Send Reset Link' }}</span>
          <ArrowRight class="w-4 h-4" />
        </button>
      </form>

      <div class="pt-4 border-t border-surface-100 text-xs text-surface-500 flex justify-between">
        <router-link to="/vendor/login" class="font-bold text-brand-600 hover:text-brand-700">
          ← Back to Sign In
        </router-link>
        <router-link to="/vendor/reset-password" class="font-semibold text-surface-600 hover:text-surface-900">
          Have a reset token?
        </router-link>
      </div>
    </div>
  </VendorAuthShell>
</template>
