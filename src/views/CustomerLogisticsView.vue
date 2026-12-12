<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useLogisticsStore } from '@/stores/logistics'
import PeearnsLocationPicker from '@/components/logistics/PeearnsLocationPicker.vue'
import ErrandDetailModal from '@/components/logistics/ErrandDetailModal.vue'
import { Truck, Calculator, Plus, Eye, KeyRound, ExternalLink } from 'lucide-vue-next'

const authStore = useAuthStore()
const logisticsStore = useLogisticsStore()

const quoteResult = ref(null)
const quoteLoading = ref(false)
const selectedErrand = ref(null)
const detailOpen = ref(false)

const form = reactive({
  from_location_id: null,
  from_location_name: '',
  to_location_id: null,
  to_location_name: '',
  description: '',
  note: '',
  service_amount: 1500,
})

const fetchQuote = async () => {
  if (!form.from_location_id || !form.to_location_id) return
  quoteLoading.value = true
  const res = await logisticsStore.getQuote('customer', {
    from_location_id: form.from_location_id,
    to_location_id: form.to_location_id,
    service_amount: form.service_amount ? Number(form.service_amount) : null,
  })
  quoteLoading.value = false
  if (res.success) {
    quoteResult.value = res.quote
  }
}

const handleCreateErrand = async () => {
  const res = await logisticsStore.createErrand('customer', {
    from_location_id: form.from_location_id,
    from_location_name: form.from_location_name,
    to_location_id: form.to_location_id,
    to_location_name: form.to_location_name,
    description: form.description,
    note: form.note || null,
    service_amount: form.service_amount ? Number(form.service_amount) : null,
  })

  if (res.success) {
    form.description = ''
    form.note = ''
    quoteResult.value = null
    selectedErrand.value = res.errand
    detailOpen.value = true
  }
}

const openErrand = (errand) => {
  selectedErrand.value = errand
  detailOpen.value = true
}

const formatNaira = (val) =>
  `₦${Number(val || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

onMounted(() => {
  logisticsStore.fetchLocations('customer')
  if (authStore.isAuthenticated) {
    logisticsStore.fetchErrands('customer')
  }
})
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
    <div class="border-b border-surface-200 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold border border-brand-200 mb-2">
          <Truck class="w-3.5 h-3.5" />
          <span>Powered by Peearns</span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-surface-950 tracking-tight">Direct Delivery & Errands</h1>
        <p class="text-xs sm:text-sm text-surface-500 mt-1">
          Get instant delivery quotes, dispatch packages between Peearns locations, assign runners, and chat live.
        </p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Left: Quote & Book Form -->
      <div class="lg:col-span-5 bg-white rounded-3xl border border-surface-200 p-6 sm:p-7 shadow-soft space-y-5">
        <h2 class="text-base font-extrabold text-surface-950">Book a Peearns Delivery</h2>

        <form @submit.prevent="handleCreateErrand" class="space-y-4">
          <PeearnsLocationPicker
            v-model="form.from_location_id"
            scope="customer"
            label="Pickup Location"
            required
            @select-location="form.from_location_name = $event?.label || ''"
          />

          <PeearnsLocationPicker
            v-model="form.to_location_id"
            scope="customer"
            label="Drop-off Location"
            required
            @select-location="form.to_location_name = $event?.label || ''"
          />

          <div>
            <label class="block text-xs font-bold text-surface-700 mb-1">Proposed Runner Budget (₦)</label>
            <input
              v-model.number="form.service_amount"
              type="number"
              min="0"
              class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm"
            />
          </div>

          <button
            type="button"
            @click="fetchQuote"
            :disabled="!form.from_location_id || !form.to_location_id || quoteLoading"
            class="w-full py-2.5 px-4 rounded-xl border border-brand-200 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition"
          >
            <Calculator class="w-4 h-4" />
            <span>{{ quoteLoading ? 'Calculating Quote...' : 'Get Live Peearns Quote' }}</span>
          </button>

          <div v-if="quoteResult" class="p-3.5 rounded-2xl bg-surface-50 border border-surface-200 text-xs space-y-1">
            <div class="flex justify-between">
              <span class="text-surface-500">Base Amount</span>
              <span class="font-bold">{{ formatNaira(quoteResult.amount) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-surface-500">Service & Charges</span>
              <span class="font-bold">{{ formatNaira((quoteResult.service_charge || 0) + (quoteResult.charges || 0)) }}</span>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-surface-700 mb-1">Package / Errand Description *</label>
            <input
              v-model="form.description"
              type="text"
              required
              placeholder="e.g. Deliver electronics parcel to Hostel B"
              class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-surface-700 mb-1">Delivery Note (recipient contact, instructions)</label>
            <textarea
              v-model="form.note"
              rows="2"
              placeholder="Recipient phone, fragility notes..."
              class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm"
            ></textarea>
          </div>

          <button
            v-if="authStore.isAuthenticated"
            type="submit"
            :disabled="logisticsStore.actionLoading"
            class="w-full py-3.5 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-brand-600/20 transition"
          >
            <Plus class="w-4 h-4" />
            <span>{{ logisticsStore.actionLoading ? 'Creating Errand...' : 'Create Delivery Errand' }}</span>
          </button>

          <router-link
            v-else
            to="/login?redirect=/logistics"
            class="w-full py-3.5 px-5 rounded-xl bg-surface-900 hover:bg-brand-600 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
          >
            <span>Sign In to Book Delivery</span>
          </router-link>
        </form>
      </div>

      <!-- Right: User's Errands List -->
      <div class="lg:col-span-7 bg-white rounded-3xl border border-surface-200 p-6 sm:p-7 shadow-soft space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-extrabold text-surface-950">My Deliveries & Order Shipments</h2>
          <span class="text-xs font-semibold text-surface-400">
            {{ logisticsStore.errands.length }} total
          </span>
        </div>

        <div v-if="!authStore.isAuthenticated" class="py-12 text-center text-xs text-surface-500">
          Sign in to view and manage your Peearns deliveries and marketplace shipments.
        </div>

        <div v-else-if="logisticsStore.errandsLoading" class="py-10 text-center text-xs text-surface-400">
          Loading deliveries...
        </div>

        <div v-else-if="!logisticsStore.errands.length" class="py-12 text-center space-y-2 text-xs text-surface-400">
          <Truck class="w-8 h-8 mx-auto text-surface-300" />
          <p>No Peearns deliveries yet. Book one using the form on the left!</p>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="errand in logisticsStore.errands"
            :key="errand.id"
            class="p-4 rounded-2xl border border-surface-200 hover:border-brand-300 transition space-y-2.5"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="font-mono font-extrabold text-xs text-surface-950">
                  #{{ errand.errand_id || errand.reference }}
                </span>
                <span
                  v-if="errand.order"
                  class="px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 text-[10px] font-bold"
                >
                  Order {{ errand.order.order_number }}
                </span>
              </div>

              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-surface-100 text-surface-800 border border-surface-200">
                {{ errand.status }}
              </span>
            </div>

            <p class="text-xs font-semibold text-surface-800">
              {{ errand.from_location_name || `Loc #${errand.from_location_id}` }} →
              {{ errand.to_location_name || `Loc #${errand.to_location_id}` }}
            </p>
            <p class="text-xs text-surface-500">{{ errand.description }}</p>

            <div class="pt-2 border-t border-surface-100 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div class="flex items-center gap-3">
                <span class="font-bold text-surface-900">{{ formatNaira(errand.total_amount) }}</span>
                <span v-if="errand.completion_code" class="inline-flex items-center gap-1 font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  <KeyRound class="w-3 h-3" />
                  Code: {{ errand.completion_code }}
                </span>
              </div>

              <div class="flex items-center gap-2">
                <a
                  v-if="errand.payment_status === 'pending' && errand.payment_url"
                  :href="errand.payment_url"
                  target="_blank"
                  class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-600 text-white font-bold"
                >
                  <span>Pay</span>
                  <ExternalLink class="w-3 h-3" />
                </a>
                <button
                  @click="openErrand(errand)"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-900 hover:bg-brand-600 text-white font-bold transition"
                >
                  <Eye class="w-3.5 h-3.5" />
                  <span>Manage / Track</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ErrandDetailModal
      :show="detailOpen"
      :errand="selectedErrand"
      scope="customer"
      @close="detailOpen = false"
      @updated="selectedErrand = $event"
    />
  </div>
</template>
