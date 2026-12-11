<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminAuthStore } from '@/stores/adminAuth'
import { Shield, Mail, Lock, Eye, EyeOff, ArrowRight, Clock, ArrowLeft } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const adminAuth = useAdminAuthStore()

const showPassword = ref(false)
const form = reactive({
  email: '',
  password: '',
})

const isExpired = computed(() => route.query.expired === '1')

const handleSubmit = async () => {
  const res = await adminAuth.login({
    email: form.email,
    password: form.password,
    device_name: 'HACKIT Admin Console',
  })

  if (res.success) {
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/admin'
    router.push(redirect)
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-950 flex flex-col justify-center px-4 py-12 relative overflow-hidden">
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(79,70,229,0.22),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(16,185,129,0.12),transparent_45%)] pointer-events-none"></div>

    <div class="relative z-10 w-full max-w-md mx-auto space-y-6">
      <div class="flex items-center justify-between text-slate-300">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-brand-500/25">
            <Shield class="w-5 h-5" />
          </div>
          <div>
            <div class="text-base font-extrabold text-white tracking-tight">HACKIT Admin</div>
            <p class="text-[11px] uppercase tracking-widest text-slate-400 font-semibold">Platform Console</p>
          </div>
        </div>

        <router-link
          to="/"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 transition"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>Storefront</span>
        </router-link>
      </div>

      <div class="bg-white rounded-3xl p-8 shadow-elevated space-y-6">
        <div class="space-y-1">
          <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold">
            Administrator Access
          </span>
          <h1 class="text-2xl font-black text-surface-950 tracking-tight mt-2">Sign In to Console</h1>
          <p class="text-xs text-surface-500">
            Manage vendor applications, catalog moderation, customers, and platform orders.
          </p>
        </div>

        <div
          v-if="isExpired"
          class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2"
        >
          <Clock class="w-4 h-4 text-amber-600 flex-shrink-0" />
          <span>Your admin session expired. Please sign in again.</span>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-surface-700 uppercase tracking-wider mb-1.5">
              Admin Email
            </label>
            <div class="relative">
              <Mail class="w-4 h-4 text-surface-400 absolute left-3.5 top-3.5" />
              <input
                v-model="form.email"
                type="email"
                required
                placeholder="admin@hackit.test"
                class="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 bg-surface-50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-surface-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div class="relative">
              <Lock class="w-4 h-4 text-surface-400 absolute left-3.5 top-3.5" />
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                required
                placeholder="Enter password"
                class="w-full pl-10 pr-11 py-3 rounded-xl border border-surface-200 bg-surface-50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-3 top-3 p-1 text-surface-400 hover:text-surface-700"
              >
                <EyeOff v-if="showPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <button
            type="submit"
            :disabled="adminAuth.loading"
            class="w-full py-3.5 px-5 rounded-xl bg-slate-950 hover:bg-brand-600 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
          >
            <span>{{ adminAuth.loading ? 'Signing in...' : 'Sign In to Admin Console' }}</span>
            <ArrowRight class="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
