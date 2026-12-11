<script setup>
import { computed, reactive, ref } from 'vue'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import VendorAuthShell from '@/components/vendor/VendorAuthShell.vue'
import { Store, User, Mail, Phone, Lock, MapPin, CheckCircle2, ArrowRight } from 'lucide-vue-next'

const vendorAuth = useVendorAuthStore()
const validationErrors = ref({})
const submittedStore = ref(null)

const form = reactive({
  name: '',
  email: '',
  phone: '',
  password: '',
  password_confirmation: '',
  store_name: '',
  slug: '',
  business_email: '',
  business_phone: '',
  city: '',
  country: '',
  description: '',
})

const slugPreview = computed(() => {
  const source = form.slug || form.store_name
  return source
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'your-store'
})

const fieldError = (key) => validationErrors.value?.[key]?.[0] || ''

const handleSubmit = async () => {
  validationErrors.value = {}
  const payload = { ...form }
  if (!payload.slug) delete payload.slug
  if (!payload.business_email) delete payload.business_email
  if (!payload.business_phone) delete payload.business_phone

  const result = await vendorAuth.register(payload)
  if (result.success) {
    submittedStore.value = result.data.vendor
  } else if (result.errors) {
    validationErrors.value = result.errors
  }
}
</script>

<template>
  <VendorAuthShell
    heading="Launch your storefront in minutes"
    subheading="Apply for a verified vendor store on HACKIT and reach shoppers across every category."
  >
    <!-- Pending Approval Confirmation Card -->
    <div
      v-if="submittedStore"
      class="bg-white rounded-3xl border border-surface-200/80 shadow-soft p-8 sm:p-10 text-center space-y-5"
    >
      <div class="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
        <CheckCircle2 class="w-8 h-8" />
      </div>
      <div class="space-y-2">
        <span class="inline-flex items-center px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
          Status: Pending Approval
        </span>
        <h2 class="text-2xl font-extrabold text-surface-950">
          Application Submitted for {{ submittedStore.store_name }}
        </h2>
        <p class="text-sm text-surface-600 max-w-md mx-auto">
          Your store URL <strong class="text-surface-900">/{{ submittedStore.slug }}</strong> has been reserved. Once an administrator approves your vendor account, you can sign in immediately.
        </p>
      </div>
      <div class="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
        <router-link
          to="/vendor/login"
          class="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold transition"
        >
          Go to Vendor Sign In
        </router-link>
        <router-link
          to="/"
          class="px-6 py-3 rounded-xl bg-surface-100 hover:bg-surface-200 text-surface-700 text-sm font-semibold transition"
        >
          Return to Storefront
        </router-link>
      </div>
    </div>

    <!-- Registration Form -->
    <div
      v-else
      class="bg-white rounded-3xl border border-surface-200/80 shadow-soft p-7 sm:p-9 space-y-6"
    >
      <div>
        <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 text-xs font-bold">
          Vendor Onboarding
        </span>
        <h2 class="text-2xl font-extrabold text-surface-950 tracking-tight mt-2">
          Register your Vendor Store
        </h2>
        <p class="text-sm text-surface-500 mt-1">
          Set up your owner login credentials and public storefront profile.
        </p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-5">
        <!-- Owner Section -->
        <div class="space-y-3.5">
          <div class="text-xs font-extrabold uppercase tracking-wider text-surface-400">
            1. Owner Account
          </div>
          <div class="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-surface-700 mb-1">Full Name *</label>
              <div class="relative">
                <User class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
                <input
                  v-model="form.name"
                  type="text"
                  required
                  placeholder="Amina Bello"
                  class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
              <p v-if="fieldError('name')" class="text-xs text-rose-600 mt-1">{{ fieldError('name') }}</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-surface-700 mb-1">Phone</label>
              <div class="relative">
                <Phone class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
                <input
                  v-model="form.phone"
                  type="text"
                  placeholder="+234 800 000 0000"
                  class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-surface-700 mb-1">Login Email *</label>
            <div class="relative">
              <Mail class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
              <input
                v-model="form.email"
                type="email"
                required
                placeholder="owner@acmestore.com"
                class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
            <p v-if="fieldError('email')" class="text-xs text-rose-600 mt-1">{{ fieldError('email') }}</p>
          </div>

          <div class="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-surface-700 mb-1">Password *</label>
              <div class="relative">
                <Lock class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
                <input
                  v-model="form.password"
                  type="password"
                  required
                  placeholder="Min. 8 characters"
                  class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
              <p v-if="fieldError('password')" class="text-xs text-rose-600 mt-1">{{ fieldError('password') }}</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-surface-700 mb-1">Confirm Password *</label>
              <div class="relative">
                <Lock class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
                <input
                  v-model="form.password_confirmation"
                  type="password"
                  required
                  placeholder="Repeat password"
                  class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Store Section -->
        <div class="space-y-3.5 pt-3 border-t border-surface-100">
          <div class="text-xs font-extrabold uppercase tracking-wider text-surface-400">
            2. Store Profile
          </div>

          <div class="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-surface-700 mb-1">Store Name *</label>
              <div class="relative">
                <Store class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
                <input
                  v-model="form.store_name"
                  type="text"
                  required
                  placeholder="Acme Gadgets"
                  class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
              <p v-if="fieldError('store_name')" class="text-xs text-rose-600 mt-1">{{ fieldError('store_name') }}</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-surface-700 mb-1">Store Slug (optional)</label>
              <input
                v-model="form.slug"
                type="text"
                placeholder="acme-gadgets"
                class="w-full px-3 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
              <p class="text-[11px] text-surface-400 mt-1">URL preview: /stores/{{ slugPreview }}</p>
              <p v-if="fieldError('slug')" class="text-xs text-rose-600 mt-0.5">{{ fieldError('slug') }}</p>
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-surface-700 mb-1">City</label>
              <div class="relative">
                <MapPin class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
                <input
                  v-model="form.city"
                  type="text"
                  placeholder="Lagos"
                  class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-surface-700 mb-1">Country</label>
              <input
                v-model="form.country"
                type="text"
                placeholder="Nigeria"
                class="w-full px-3 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-surface-700 mb-1">Store Description</label>
            <textarea
              v-model="form.description"
              rows="2"
              placeholder="Tell customers what your store specializes in..."
              class="w-full px-3 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            ></textarea>
          </div>
        </div>

        <button
          type="submit"
          :disabled="vendorAuth.loading"
          class="w-full py-3.5 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-brand-600/25 transition"
        >
          <span>{{ vendorAuth.loading ? 'Submitting Application...' : 'Submit Vendor Application' }}</span>
          <ArrowRight class="w-4 h-4" />
        </button>
      </form>

      <div class="pt-4 border-t border-surface-100 flex items-center justify-between text-xs text-surface-500">
        <span>Already have a vendor account?</span>
        <router-link to="/vendor/login" class="font-bold text-brand-600 hover:text-brand-700">
          Sign In →
        </router-link>
      </div>
    </div>
  </VendorAuthShell>
</template>
