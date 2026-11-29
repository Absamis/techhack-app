<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import {
  ShoppingBag,
  User,
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
})

const errorMessage = ref('')
const validationErrors = ref({})

const passwordsMatch = computed(() => {
  if (!form.value.password || !form.value.password_confirmation) return true
  return form.value.password === form.value.password_confirmation
})

const handleRegister = async () => {
  errorMessage.value = ''
  validationErrors.value = {}

  if (!passwordsMatch.value) {
    errorMessage.value = 'Passwords do not match.'
    return
  }

  const result = await authStore.register({
    name: form.value.name,
    email: form.value.email,
    password: form.value.password,
    password_confirmation: form.value.password_confirmation,
  })

  if (result.success) {
    router.push('/admin/products')
  } else {
    errorMessage.value = result.error
    if (result.details) {
      validationErrors.value = result.details
    }
  }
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
        <h2 class="text-2xl font-black text-surface-950 tracking-tight">Create Merchant Account</h2>
        <p class="text-xs text-surface-500">Join our modern commerce ecosystem</p>
      </div>

      <!-- Card -->
      <div class="bg-white rounded-3xl border border-surface-200 p-8 shadow-elevated space-y-6">
        <!-- Error Alert -->
        <div v-if="errorMessage" class="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 font-medium">
          {{ errorMessage }}
        </div>

        <form @submit.prevent="handleRegister" class="space-y-4">
          <!-- Full Name -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-600 mb-1.5">Full Name</label>
            <div class="relative">
              <input
                type="text"
                v-model="form.name"
                required
                placeholder="Jane Doe"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
              <User class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
            </div>
            <p v-if="validationErrors.name" class="text-[11px] text-rose-500 mt-1">{{ validationErrors.name[0] }}</p>
          </div>

          <!-- Email -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-600 mb-1.5">Email Address</label>
            <div class="relative">
              <input
                type="email"
                v-model="form.email"
                required
                placeholder="jane@example.com"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
              <Mail class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
            </div>
            <p v-if="validationErrors.email" class="text-[11px] text-rose-500 mt-1">{{ validationErrors.email[0] }}</p>
          </div>

          <!-- Password -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-600 mb-1.5">Password</label>
            <div class="relative">
              <input
                type="password"
                v-model="form.password"
                required
                placeholder="At least 8 characters"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
              <Lock class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
            </div>
            <p v-if="validationErrors.password" class="text-[11px] text-rose-500 mt-1">{{ validationErrors.password[0] }}</p>
          </div>

          <!-- Confirm Password -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-600 mb-1.5">Confirm Password</label>
            <div class="relative">
              <input
                type="password"
                v-model="form.password_confirmation"
                required
                placeholder="Repeat your password"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
              <Lock class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
            </div>
            <p v-if="!passwordsMatch" class="text-[11px] text-rose-500 mt-1">Passwords do not match.</p>
          </div>

          <!-- Submit -->
          <button
            type="submit"
            :disabled="authStore.loading || !passwordsMatch"
            class="w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold text-xs shadow-md shadow-brand-500/25 flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            <span v-if="authStore.loading" class="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
            <span>{{ authStore.loading ? 'Creating Account...' : 'Register & Launch' }}</span>
            <ArrowRight v-if="!authStore.loading" class="w-4 h-4" />
          </button>
        </form>
      </div>

      <!-- Footer switch to login -->
      <div class="text-center text-xs text-surface-500">
        Already have an account?
        <router-link to="/login" class="font-bold text-brand-600 hover:text-brand-800 underline ml-1">
          Sign In
        </router-link>
      </div>
    </div>
  </div>
</template>
