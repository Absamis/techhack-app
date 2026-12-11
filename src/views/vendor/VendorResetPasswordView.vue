<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import VendorAuthShell from '@/components/vendor/VendorAuthShell.vue'
import { KeyRound, Mail, Lock, ArrowRight } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const vendorAuth = useVendorAuthStore()
const errors = ref({})

const form = reactive({
  token: typeof route.query.token === 'string' ? route.query.token : '',
  email: typeof route.query.email === 'string' ? route.query.email : '',
  password: '',
  password_confirmation: '',
})

const handleSubmit = async () => {
  errors.value = {}
  const result = await vendorAuth.resetPassword(form)
  if (result.success) {
    router.push('/vendor/login')
  } else if (result.errors) {
    errors.value = result.errors
  }
}
</script>

<template>
  <VendorAuthShell>
    <div class="bg-white rounded-3xl border border-surface-200/80 shadow-soft p-8 sm:p-10 space-y-6">
      <div>
        <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 text-xs font-bold">
          Password Reset
        </span>
        <h2 class="text-2xl font-extrabold text-surface-950 tracking-tight mt-2">
          Choose a New Password
        </h2>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-surface-700 uppercase tracking-wider mb-1">Reset Token</label>
          <div class="relative">
            <KeyRound class="w-4 h-4 text-surface-400 absolute left-3.5 top-3.5" />
            <input
              v-model="form.token"
              type="text"
              required
              placeholder="Paste token from email"
              class="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
          <p v-if="errors.token" class="text-xs text-rose-600 mt-1">{{ errors.token[0] }}</p>
        </div>

        <div>
          <label class="block text-xs font-bold text-surface-700 uppercase tracking-wider mb-1">Email</label>
          <div class="relative">
            <Mail class="w-4 h-4 text-surface-400 absolute left-3.5 top-3.5" />
            <input
              v-model="form.email"
              type="email"
              required
              placeholder="you@yourstore.com"
              class="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-surface-700 uppercase tracking-wider mb-1">New Password</label>
          <div class="relative">
            <Lock class="w-4 h-4 text-surface-400 absolute left-3.5 top-3.5" />
            <input
              v-model="form.password"
              type="password"
              required
              placeholder="Min. 8 characters"
              class="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
          <p v-if="errors.password" class="text-xs text-rose-600 mt-1">{{ errors.password[0] }}</p>
        </div>

        <div>
          <label class="block text-xs font-bold text-surface-700 uppercase tracking-wider mb-1">Confirm Password</label>
          <div class="relative">
            <Lock class="w-4 h-4 text-surface-400 absolute left-3.5 top-3.5" />
            <input
              v-model="form.password_confirmation"
              type="password"
              required
              placeholder="Confirm new password"
              class="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
        </div>

        <button
          type="submit"
          :disabled="vendorAuth.loading"
          class="w-full py-3.5 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
        >
          <span>{{ vendorAuth.loading ? 'Updating...' : 'Reset Password' }}</span>
          <ArrowRight class="w-4 h-4" />
        </button>
      </form>

      <div class="pt-4 border-t border-surface-100 text-xs">
        <router-link to="/vendor/login" class="font-bold text-brand-600 hover:text-brand-700">
          ← Back to Sign In
        </router-link>
      </div>
    </div>
  </VendorAuthShell>
</template>
