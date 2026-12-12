<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import { useLogisticsStore } from '@/stores/logistics'
import PeearnsLocationPicker from '@/components/logistics/PeearnsLocationPicker.vue'
import ErrandDetailModal from '@/components/logistics/ErrandDetailModal.vue'
import Modal from '@/components/common/Modal.vue'
import { Truck, Plus, Eye, Calculator, ExternalLink } from 'lucide-vue-next'

const vendorAuth = useVendorAuthStore()
const logisticsStore = useLogisticsStore()

const createOpen = ref(false)
const detailOpen = ref(false)
const selectedErrand = ref(null)
const quoteResult = ref(null)

const form = reactive({
  from_location_id: vendorAuth.vendor?.peearns_location_id || null,
  from_location_name: vendorAuth.vendor?.peearns_location_name || '',
  to_location_id: null,
  to_location_name: '',
  description: '',
  note: '',
  service_amount: 1500,
})

const fetchQuote = async () => {
  if (!form.from_location_id || !form.to_location_id) return
  const res = await logisticsStore.getQuote('vendor', {
    from_location_id: form.from_location_id,
    to_location_id: form.to_location_id,
    service_amount: form.service_amount ? Number(form.service_amount) : null,
  })
  if (res.success) quoteResult.value = res.quote
}

const submitErrand = async () => {
  const res = await logisticsStore.createErrand('vendor', {
    ...form,
    service_amount: form.service_amount ? Number(form.service_amount) : null,
  })
  if (res.success) {
    createOpen.value = false
    selectedErrand.value = res.errand
    detailOpen.value = true
  }
}

const openDetail = (errand) => {
  selectedErrand.value = errand
  detailOpen.value = true
}

const formatNaira = (val) =>
  `₦${Number(val || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

onMounted(() => {
  logisticsStore.fetchLocations('vendor')
  logisticsStore.fetchErrands('vendor')
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 class="text-xl sm:text-2xl font-extrabold text-surface-950 tracking-tight">
          Peearns Logistics & Dispatches
        </h2>
        <p class="text-xs sm:text-sm text-surface-500 mt-0.5">
          Track marketplace order deliveries, create standalone vendor errands, assign runners, and chat live.
        </p>
      </div>

      <button
        @click="quoteResult = null; createOpen = true"
        class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-600/20"
      >
        <Plus class="w-4 h-4" />
        <span>New Delivery Errand</span>
      </button>
    </div>

    <div
      v-if="logisticsStore.locationsError"
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-xs text-amber-900"
    >
      <div>
        <span class="font-bold">Peearns Connection Warning:</span>
        <span> {{ logisticsStore.locationsError }} — check your Peearns API credentials in backend `.env`.</span>
      </div>
      <button
        type="button"
        @click="logisticsStore.fetchLocations('vendor', { fresh: true })"
        class="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold"
      >
        Retry
      </button>
    </div>

    <div class="bg-white rounded-2xl border border-surface-200/80 shadow-soft overflow-hidden">
      <div v-if="logisticsStore.errandsLoading" class="p-10 text-center text-xs text-surface-400">
        Loading Peearns errands...
      </div>

      <div v-else-if="!logisticsStore.errands.length" class="p-12 text-center space-y-2">
        <Truck class="w-8 h-8 text-surface-300 mx-auto" />
        <p class="text-sm font-bold text-surface-800">No Peearns errands yet</p>
        <p class="text-xs text-surface-500">Dispatch an order from Order Fulfillment or create a standalone delivery above.</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-50 text-[11px] font-bold uppercase tracking-wider text-surface-500">
            <tr>
              <th class="px-6 py-3.5">Errand ID</th>
              <th class="px-4 py-3.5">Route</th>
              <th class="px-4 py-3.5">Linked Order</th>
              <th class="px-4 py-3.5">Amount</th>
              <th class="px-4 py-3.5">Payment</th>
              <th class="px-4 py-3.5">Status</th>
              <th class="px-6 py-3.5 text-right">Manage</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-100 text-sm">
            <tr v-for="errand in logisticsStore.errands" :key="errand.id" class="hover:bg-surface-50/70">
              <td class="px-6 py-4 font-mono font-bold text-surface-900">
                #{{ errand.errand_id || errand.reference }}
              </td>
              <td class="px-4 py-4 text-xs">
                <p class="font-semibold text-surface-900">
                  {{ errand.from_location_name || `Loc #${errand.from_location_id}` }} →
                  {{ errand.to_location_name || `Loc #${errand.to_location_id}` }}
                </p>
                <p class="text-surface-500 truncate max-w-[220px]">{{ errand.description }}</p>
              </td>
              <td class="px-4 py-4 text-xs">
                <span v-if="errand.order" class="font-mono font-bold text-brand-700">{{ errand.order.order_number }}</span>
                <span v-else class="text-surface-400">Standalone</span>
              </td>
              <td class="px-4 py-4 font-bold text-surface-950 text-xs">{{ formatNaira(errand.total_amount) }}</td>
              <td class="px-4 py-4 text-xs capitalize font-bold">{{ errand.payment_status }}</td>
              <td class="px-4 py-4">
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-surface-100 text-surface-800 border border-surface-200">
                  {{ errand.status }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <div class="inline-flex items-center gap-2">
                  <a
                    v-if="errand.payment_status === 'pending' && errand.payment_url"
                    :href="errand.payment_url"
                    target="_blank"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-bold"
                  >
                    <span>Pay</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>
                  <button
                    @click="openDetail(errand)"
                    class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-surface-900 hover:bg-brand-600 text-white text-xs font-bold"
                  >
                    <Eye class="w-3.5 h-3.5" />
                    <span>Manage</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <Modal :show="createOpen" title="Create Vendor Delivery Errand" max-width="max-w-lg" @close="createOpen = false">
      <form id="vendor-errand-form" @submit.prevent="submitErrand" class="space-y-4">
        <PeearnsLocationPicker
          v-model="form.from_location_id"
          scope="vendor"
          label="Pickup Location"
          required
          @select-location="form.from_location_name = $event?.label || ''"
        />
        <PeearnsLocationPicker
          v-model="form.to_location_id"
          scope="vendor"
          label="Drop-off Location"
          required
          @select-location="form.to_location_name = $event?.label || ''"
        />
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Proposed Runner Budget (₦)</label>
          <input v-model.number="form.service_amount" type="number" min="0" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>
        <button
          type="button"
          @click="fetchQuote"
          :disabled="!form.from_location_id || !form.to_location_id"
          class="w-full py-2 rounded-xl bg-brand-50 text-brand-700 text-xs font-bold flex items-center justify-center gap-1.5 border border-brand-200"
        >
          <Calculator class="w-3.5 h-3.5" />
          <span>Preview Peearns Quote</span>
        </button>
        <div v-if="quoteResult" class="p-3 rounded-xl bg-surface-50 border border-surface-200 text-xs flex justify-between">
          <span>Quoted Total:</span>
          <strong>{{ formatNaira((quoteResult.amount || 0) + (quoteResult.service_charge || 0) + (quoteResult.charges || 0)) }}</strong>
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Description *</label>
          <input v-model="form.description" type="text" required placeholder="Package details..." class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Notes</label>
          <textarea v-model="form.note" rows="2" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm"></textarea>
        </div>
      </form>
      <template #footer>
        <button @click="createOpen = false" class="px-4 py-2 rounded-xl text-xs font-bold text-surface-600 hover:bg-surface-200">Cancel</button>
        <button type="submit" form="vendor-errand-form" :disabled="logisticsStore.actionLoading" class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white">
          Create Errand
        </button>
      </template>
    </Modal>

    <ErrandDetailModal
      :show="detailOpen"
      :errand="selectedErrand"
      scope="vendor"
      @close="detailOpen = false"
      @updated="selectedErrand = $event"
    />
  </div>
</template>
