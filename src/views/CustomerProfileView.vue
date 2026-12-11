<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCustomerStore } from '@/stores/customer'
import { User, ShieldCheck, ShoppingBag, ArrowRight } from 'lucide-vue-next'

const authStore = useAuthStore()
const customerStore = useCustomerStore()

const activeTab = ref('details')
const errors = ref({})

const profileForm = reactive({
  name: authStore.user?.name || '',
  email: authStore.user?.email || '',
  phone: authStore.user?.phone || '',
})

const passwordForm = reactive({
  current_password: '',
  password: '',
  password_confirmation: '',
})

const saveProfile = async () => {
  errors.value = {}
  const res = await customerStore.updateProfile({ ...profileForm })
  if (!res.success && res.errors) {
    errors.value = res.errors
  }
}

const savePassword = async () => {
  errors.value = {}
  const res = await customerStore.changePassword({ ...passwordForm })
  if (res.success) {
    Object.assign(passwordForm, {
      current_password: '',
      password: '',
      password_confirmation: '',
    })
  } else if (res.errors) {
    errors.value = res.errors
  }
}

onMounted(async () => {
  const res = await customerStore.fetchProfile()
  if (res.success && res.user) {
    profileForm.name = res.user.name || ''
    profileForm.email = res.user.email || ''
    profileForm.phone = res.user.phone || ''
  }
})
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 pb-6">
      <div>
        <h1 class="text-2xl sm:text-3xl font-black text-surface-950 tracking-tight">My Profile</h1>
        <p class="text-xs sm:text-sm text-surface-500 mt-1">
          Manage your personal account details and password security.
        </p>
      </div>
      <router-link
        to="/orders"
        class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-100 hover:bg-surface-200 text-surface-800 text-xs font-bold transition"
      >
        <ShoppingBag class="w-4 h-4 text-brand-600" />
        <span>My Orders</span>
        <ArrowRight class="w-3.5 h-3.5" />
      </router-link>
    </div>

    <div class="flex gap-2 bg-white p-1.5 rounded-2xl border border-surface-200 w-fit shadow-sm">
      <button
        @click="activeTab = 'details'; errors = {}"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition"
        :class="activeTab === 'details' ? 'bg-surface-950 text-white' : 'text-surface-600 hover:bg-surface-100'"
      >
        <User class="w-4 h-4" />
        <span>Account Details</span>
      </button>
      <button
        @click="activeTab = 'security'; errors = {}"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition"
        :class="activeTab === 'security' ? 'bg-surface-950 text-white' : 'text-surface-600 hover:bg-surface-100'"
      >
        <ShieldCheck class="w-4 h-4" />
        <span>Password & Security</span>
      </button>
    </div>

    <form
      v-if="activeTab === 'details'"
      @submit.prevent="saveProfile"
      class="bg-white rounded-3xl border border-surface-200 p-6 sm:p-8 shadow-soft space-y-4 max-w-xl"
    >
      <div>
        <label class="block text-xs font-bold text-surface-700 mb-1">Full Name</label>
        <input v-model="profileForm.name" type="text" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        <p v-if="errors.name" class="text-xs text-rose-600 mt-1">{{ errors.name[0] }}</p>
      </div>
      <div>
        <label class="block text-xs font-bold text-surface-700 mb-1">Email Address</label>
        <input v-model="profileForm.email" type="email" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        <p v-if="errors.email" class="text-xs text-rose-600 mt-1">{{ errors.email[0] }}</p>
      </div>
      <div>
        <label class="block text-xs font-bold text-surface-700 mb-1">Phone Number</label>
        <input v-model="profileForm.phone" type="text" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
      </div>

      <button
        type="submit"
        :disabled="customerStore.profileLoading"
        class="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-xs font-bold transition"
      >
        {{ customerStore.profileLoading ? 'Saving...' : 'Save Changes' }}
      </button>
    </form>

    <form
      v-else
      @submit.prevent="savePassword"
      class="bg-white rounded-3xl border border-surface-200 p-6 sm:p-8 shadow-soft space-y-4 max-w-xl"
    >
      <div>
        <label class="block text-xs font-bold text-surface-700 mb-1">Current Password</label>
        <input v-model="passwordForm.current_password" type="password" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        <p v-if="errors.current_password" class="text-xs text-rose-600 mt-1">{{ errors.current_password[0] }}</p>
      </div>
      <div>
        <label class="block text-xs font-bold text-surface-700 mb-1">New Password</label>
        <input v-model="passwordForm.password" type="password" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        <p v-if="errors.password" class="text-xs text-rose-600 mt-1">{{ errors.password[0] }}</p>
      </div>
      <div>
        <label class="block text-xs font-bold text-surface-700 mb-1">Confirm New Password</label>
        <input v-model="passwordForm.password_confirmation" type="password" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
      </div>

      <button
        type="submit"
        :disabled="customerStore.profileLoading"
        class="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-xs font-bold transition"
      >
        {{ customerStore.profileLoading ? 'Updating...' : 'Update Password' }}
      </button>
    </form>
  </div>
</template>
