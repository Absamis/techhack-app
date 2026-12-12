<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import { useVendorPortalStore } from '@/stores/vendorPortal'
import PeearnsLocationPicker from '@/components/logistics/PeearnsLocationPicker.vue'
import { Store, Image as ImageIcon, Wallet, ShieldCheck, Upload, CheckCircle2 } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const vendorAuth = useVendorAuthStore()
const vendorPortal = useVendorPortalStore()

const activeTab = ref(typeof route.query.tab === 'string' ? route.query.tab : 'general')

const tabs = [
  { key: 'general', label: 'Store & Owner Info', icon: Store },
  { key: 'branding', label: 'Branding Media', icon: ImageIcon },
  { key: 'payout', label: 'Payout Settings', icon: Wallet },
  { key: 'security', label: 'Security', icon: ShieldCheck },
]

const profileForm = reactive({
  name: '',
  email: '',
  phone: '',
  store_name: '',
  slug: '',
  business_email: '',
  business_phone: '',
  address: '',
  city: '',
  state: '',
  country: '',
  peearns_location_id: null,
  peearns_location_name: '',
  description: '',
  logo_url: '',
  banner_url: '',
})

const payoutForm = reactive({
  current_password: '',
  payout_method: 'bank_transfer',
  bank_name: '',
  bank_code: '',
  provider: '',
  account_name: '',
  account_number: '',
  currency: 'USD',
})

const passwordForm = reactive({
  current_password: '',
  password: '',
  password_confirmation: '',
})

const logoFile = ref(null)
const bannerFile = ref(null)
const errors = ref({})

const hydrateForms = () => {
  const u = vendorAuth.user || {}
  const v = vendorAuth.vendor || {}
  Object.assign(profileForm, {
    name: u.name || '',
    email: u.email || '',
    phone: u.phone || '',
    store_name: v.store_name || '',
    slug: v.slug || '',
    business_email: v.business_email || '',
    business_phone: v.business_phone || '',
    address: v.address || '',
    city: v.city || '',
    state: v.state || '',
    country: v.country || '',
    peearns_location_id: v.peearns_location_id || null,
    peearns_location_name: v.peearns_location_name || '',
    description: v.description || '',
    logo_url: v.logo_url || '',
    banner_url: v.banner_url || '',
  })

  if (vendorPortal.payout?.is_configured) {
    Object.assign(payoutForm, {
      payout_method: vendorPortal.payout.payout_method || 'bank_transfer',
      bank_name: vendorPortal.payout.bank_name || '',
      bank_code: vendorPortal.payout.bank_code || '',
      provider: vendorPortal.payout.provider || '',
      account_name: vendorPortal.payout.account_name || '',
      currency: vendorPortal.payout.currency || 'USD',
    })
  }
}

const selectTab = (key) => {
  activeTab.value = key
  errors.value = {}
  router.replace({ path: '/vendor/profile', query: key === 'general' ? {} : { tab: key } })
}

const saveProfile = async () => {
  errors.value = {}
  const res = await vendorPortal.updateProfile({ ...profileForm })
  if (!res.success && res.errors) {
    errors.value = res.errors
  }
}

const uploadBrandingMedia = async () => {
  if (!logoFile.value && !bannerFile.value) return
  const formData = new FormData()
  if (logoFile.value) formData.append('logo', logoFile.value)
  if (bannerFile.value) formData.append('banner', bannerFile.value)

  const res = await vendorPortal.uploadMedia(formData)
  if (res.success) {
    logoFile.value = null
    bannerFile.value = null
    hydrateForms()
  }
}

const savePayout = async () => {
  errors.value = {}
  const res = await vendorPortal.updatePayout({ ...payoutForm })
  if (res.success) {
    payoutForm.current_password = ''
    payoutForm.account_number = ''
  } else if (res.errors) {
    errors.value = res.errors
  }
}

const savePassword = async () => {
  errors.value = {}
  const res = await vendorAuth.changePassword({ ...passwordForm })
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

watch(
  () => route.query.tab,
  (tab) => {
    activeTab.value = typeof tab === 'string' ? tab : 'general'
  }
)

onMounted(async () => {
  await vendorPortal.fetchProfile()
  hydrateForms()
})
</script>

<template>
  <div class="space-y-6 max-w-5xl">
    <div>
      <h2 class="text-xl sm:text-2xl font-extrabold text-surface-950 tracking-tight">
        Store & Account Settings
      </h2>
      <p class="text-xs sm:text-sm text-surface-500 mt-0.5">
        Customize your storefront identity, upload branding, and manage encrypted payout credentials.
      </p>
    </div>

    <!-- Tab Bar -->
    <div class="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-surface-200/80 shadow-sm w-fit">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        @click="selectTab(tab.key)"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition"
        :class="
          activeTab === tab.key
            ? 'bg-slate-950 text-white shadow-sm'
            : 'text-surface-600 hover:text-surface-950 hover:bg-surface-100'
        "
      >
        <component :is="tab.icon" class="w-4 h-4" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <!-- Tab 1: General Store & Owner Profile -->
    <form
      v-if="activeTab === 'general'"
      @submit.prevent="saveProfile"
      class="bg-white rounded-2xl border border-surface-200/80 shadow-soft p-6 sm:p-8 space-y-6"
    >
      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Owner Name</label>
          <input v-model="profileForm.name" type="text" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Owner Email</label>
          <input v-model="profileForm.email" type="email" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
          <p v-if="errors.email" class="text-xs text-rose-600 mt-1">{{ errors.email[0] }}</p>
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Owner Phone</label>
          <input v-model="profileForm.phone" type="text" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Store Name</label>
          <input v-model="profileForm.store_name" type="text" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Store Slug</label>
          <input v-model="profileForm.slug" type="text" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm font-mono" />
          <p v-if="errors.slug" class="text-xs text-rose-600 mt-1">{{ errors.slug[0] }}</p>
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Business Support Email</label>
          <input v-model="profileForm.business_email" type="email" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Business Phone</label>
          <input v-model="profileForm.business_phone" type="text" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Address</label>
          <input v-model="profileForm.address" type="text" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">City</label>
          <input v-model="profileForm.city" type="text" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">State / Country</label>
          <div class="grid grid-cols-2 gap-2">
            <input v-model="profileForm.state" type="text" placeholder="State" class="w-full px-3 py-2.5 rounded-xl border border-surface-200 text-sm" />
            <input v-model="profileForm.country" type="text" placeholder="Country" class="w-full px-3 py-2.5 rounded-xl border border-surface-200 text-sm" />
          </div>
        </div>
      </div>

      <div>
        <PeearnsLocationPicker
          v-model="profileForm.peearns_location_id"
          scope="vendor"
          label="Default Peearns Pickup Location"
          placeholder="Select where Peearns runners pick up your orders..."
          @select-location="profileForm.peearns_location_name = $event?.label || ''"
        />
      </div>

      <div>
        <label class="block text-xs font-bold text-surface-700 mb-1">Store Description</label>
        <textarea v-model="profileForm.description" rows="3" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm"></textarea>
      </div>

      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="vendorPortal.profileLoading"
          class="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-xs font-bold transition"
        >
          {{ vendorPortal.profileLoading ? 'Saving...' : 'Save Profile Changes' }}
        </button>
      </div>
    </form>

    <!-- Tab 2: Store Branding Media -->
    <div
      v-if="activeTab === 'branding'"
      class="bg-white rounded-2xl border border-surface-200/80 shadow-soft p-6 sm:p-8 space-y-6"
    >
      <!-- Live Storefront Preview -->
      <div class="rounded-2xl overflow-hidden border border-surface-200">
        <div class="h-36 bg-gradient-to-r from-slate-900 via-brand-900 to-indigo-900 relative">
          <img
            v-if="vendorAuth.vendor?.banner_url"
            :src="vendorAuth.vendor.banner_url"
            alt="Store banner"
            class="w-full h-full object-cover"
          />
        </div>
        <div class="px-6 pb-5 flex items-end gap-4 -mt-8 relative z-10">
          <div class="w-16 h-16 rounded-2xl bg-white p-1 shadow-md border border-surface-200">
            <img
              v-if="vendorAuth.vendor?.logo_url"
              :src="vendorAuth.vendor.logo_url"
              alt="Store logo"
              class="w-full h-full object-cover rounded-xl"
            />
            <div v-else class="w-full h-full rounded-xl bg-brand-600 text-white font-black flex items-center justify-center">
              {{ (vendorAuth.vendor?.store_name || 'S').charAt(0).toUpperCase() }}
            </div>
          </div>
          <div class="pt-9">
            <h3 class="text-base font-extrabold text-surface-950">{{ vendorAuth.vendor?.store_name }}</h3>
            <p class="text-xs text-surface-500">@{{ vendorAuth.vendor?.slug }}</p>
          </div>
        </div>
      </div>

      <div class="grid sm:grid-cols-2 gap-5">
        <div class="p-4 rounded-2xl border border-dashed border-surface-300 bg-surface-50/70 space-y-2">
          <label class="block text-xs font-bold text-surface-800">Upload Store Logo (PNG, JPG, WEBP · Max 2MB)</label>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            @change="logoFile = $event.target.files?.[0] || null"
            class="text-xs text-surface-600"
          />
        </div>

        <div class="p-4 rounded-2xl border border-dashed border-surface-300 bg-surface-50/70 space-y-2">
          <label class="block text-xs font-bold text-surface-800">Upload Store Banner (PNG, JPG, WEBP · Max 4MB)</label>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            @change="bannerFile = $event.target.files?.[0] || null"
            class="text-xs text-surface-600"
          />
        </div>
      </div>

      <div class="flex justify-end">
        <button
          @click="uploadBrandingMedia"
          :disabled="vendorPortal.profileLoading || (!logoFile && !bannerFile)"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-bold transition"
        >
          <Upload class="w-4 h-4" />
          <span>Upload Selected Media</span>
        </button>
      </div>
    </div>

    <!-- Tab 3: Encrypted Payout Settings -->
    <form
      v-if="activeTab === 'payout'"
      @submit.prevent="savePayout"
      class="bg-white rounded-2xl border border-surface-200/80 shadow-soft p-6 sm:p-8 space-y-6"
    >
      <div
        v-if="vendorPortal.payout?.is_configured"
        class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-4"
      >
        <div class="flex items-center gap-3">
          <CheckCircle2 class="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <div class="text-xs">
            <p class="font-bold text-emerald-950">
              Active Payout Account: {{ vendorPortal.payout.bank_name || vendorPortal.payout.provider }}
            </p>
            <p class="text-emerald-700">
              {{ vendorPortal.payout.account_name }} · {{ vendorPortal.payout.account_number_masked }} ({{ vendorPortal.payout.currency }})
            </p>
          </div>
        </div>
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Payout Method</label>
          <select v-model="payoutForm.payout_method" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm">
            <option value="bank_transfer">Bank Transfer</option>
            <option value="mobile_money">Mobile Money</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Currency (3-letter ISO)</label>
          <input v-model="payoutForm.currency" type="text" maxlength="3" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm uppercase" />
        </div>

        <div v-if="payoutForm.payout_method === 'bank_transfer'">
          <label class="block text-xs font-bold text-surface-700 mb-1">Bank Name *</label>
          <input v-model="payoutForm.bank_name" type="text" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>

        <div v-else>
          <label class="block text-xs font-bold text-surface-700 mb-1">Mobile Money Provider *</label>
          <input v-model="payoutForm.provider" type="text" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>

        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Account Holder Name *</label>
          <input v-model="payoutForm.account_name" type="text" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>

        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Account / Wallet Number *</label>
          <input v-model="payoutForm.account_number" type="text" required placeholder="Enter full account number" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm font-mono" />
        </div>

        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Confirm Current Password *</label>
          <input v-model="payoutForm.current_password" type="password" required placeholder="Required to save payout changes" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
          <p v-if="errors.current_password" class="text-xs text-rose-600 mt-1">{{ errors.current_password[0] }}</p>
        </div>
      </div>

      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="vendorPortal.profileLoading"
          class="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition"
        >
          Save Encrypted Payout Details
        </button>
      </div>
    </form>

    <!-- Tab 4: Security / Change Password -->
    <form
      v-if="activeTab === 'security'"
      @submit.prevent="savePassword"
      class="bg-white rounded-2xl border border-surface-200/80 shadow-soft p-6 sm:p-8 space-y-4 max-w-xl"
    >
      <div>
        <label class="block text-xs font-bold text-surface-700 mb-1">Current Password *</label>
        <input v-model="passwordForm.current_password" type="password" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        <p v-if="errors.current_password" class="text-xs text-rose-600 mt-1">{{ errors.current_password[0] }}</p>
      </div>
      <div>
        <label class="block text-xs font-bold text-surface-700 mb-1">New Password *</label>
        <input v-model="passwordForm.password" type="password" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        <p v-if="errors.password" class="text-xs text-rose-600 mt-1">{{ errors.password[0] }}</p>
      </div>
      <div>
        <label class="block text-xs font-bold text-surface-700 mb-1">Confirm New Password *</label>
        <input v-model="passwordForm.password_confirmation" type="password" required class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
      </div>

      <button
        type="submit"
        :disabled="vendorAuth.loading"
        class="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition"
      >
        {{ vendorAuth.loading ? 'Updating...' : 'Update Password' }}
      </button>
    </form>
  </div>
</template>
