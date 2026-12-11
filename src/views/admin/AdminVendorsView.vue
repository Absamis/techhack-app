<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAdminPortalStore } from '@/stores/adminPortal'
import Modal from '@/components/common/Modal.vue'
import {
  Search,
  Store,
  CheckCircle2,
  XCircle,
  Ban,
  RotateCcw,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-vue-next'

const route = useRoute()
const adminPortal = useAdminPortalStore()

const filters = reactive({
  search: typeof route.query.search === 'string' ? route.query.search : '',
  status: typeof route.query.status === 'string' ? route.query.status : '',
  page: 1,
})

const selectedVendor = ref(null)
const detailModalOpen = ref(false)

const rejectModalOpen = ref(false)
const rejectTarget = ref(null)
const rejectReason = ref('')

const statusTabs = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'suspended', label: 'Suspended' },
  { key: 'rejected', label: 'Rejected' },
]

const loadVendors = async () => {
  const params = { page: filters.page }
  if (filters.search.trim()) params.search = filters.search.trim()
  if (filters.status) params.status = filters.status
  await adminPortal.fetchVendors(params)
}

const openDetail = async (vendor) => {
  selectedVendor.value = vendor
  detailModalOpen.value = true
  const res = await adminPortal.fetchVendorDetail(vendor.id)
  if (res.success) {
    selectedVendor.value = res.vendor
  }
}

const triggerAction = async (vendor, action) => {
  if (action === 'reject') {
    rejectTarget.value = vendor
    rejectReason.value = ''
    rejectModalOpen.value = true
    return
  }

  const res = await adminPortal.runVendorAction(vendor.id, action)
  if (res.success) {
    if (selectedVendor.value?.id === vendor.id) {
      selectedVendor.value = { ...selectedVendor.value, ...res.vendor }
    }
    adminPortal.fetchDashboard()
  }
}

const submitReject = async () => {
  if (!rejectTarget.value || !rejectReason.value.trim()) return
  const res = await adminPortal.runVendorAction(rejectTarget.value.id, 'reject', {
    rejection_reason: rejectReason.value.trim(),
  })
  if (res.success) {
    rejectModalOpen.value = false
    if (selectedVendor.value?.id === rejectTarget.value.id) {
      selectedVendor.value = { ...selectedVendor.value, ...res.vendor }
    }
    adminPortal.fetchDashboard()
  }
}

const statusClass = (status) => {
  const map = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    suspended: 'bg-rose-50 text-rose-700 border-rose-200',
    rejected: 'bg-surface-100 text-surface-700 border-surface-200',
  }
  return map[status] || 'bg-surface-100 text-surface-700 border-surface-200'
}

watch(
  () => route.query,
  (q) => {
    if (typeof q.search === 'string') filters.search = q.search
    if (typeof q.status === 'string') filters.status = q.status
    loadVendors()
  }
)

onMounted(() => {
  loadVendors()
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl sm:text-2xl font-extrabold text-surface-950 tracking-tight">Vendor Management</h2>
      <p class="text-xs sm:text-sm text-surface-500 mt-0.5">
        Approve new stores, inspect payout readiness, or suspend non-compliant accounts.
      </p>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="tab in statusTabs"
          :key="tab.key"
          @click="filters.status = tab.key; filters.page = 1; loadVendors()"
          class="px-3.5 py-2 rounded-xl text-xs font-bold border transition"
          :class="
            filters.status === tab.key
              ? 'bg-slate-950 text-white border-slate-950'
              : 'bg-white text-surface-600 border-surface-200 hover:bg-surface-50'
          "
        >
          {{ tab.label }}
        </button>
      </div>

      <form @submit.prevent="filters.page = 1; loadVendors()" class="relative w-full sm:w-80">
        <Search class="w-4 h-4 text-surface-400 absolute left-3.5 top-3" />
        <input
          v-model="filters.search"
          type="text"
          placeholder="Search store name, slug, or owner..."
          class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
        />
      </form>
    </div>

    <div class="bg-white rounded-2xl border border-surface-200/80 shadow-soft overflow-hidden">
      <div v-if="adminPortal.vendorsLoading" class="p-10 text-center text-xs text-surface-400">
        Loading vendors...
      </div>

      <div v-else-if="!adminPortal.vendors.length" class="p-12 text-center space-y-2">
        <Store class="w-8 h-8 text-surface-300 mx-auto" />
        <p class="text-sm font-bold text-surface-800">No vendors found</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-50 text-[11px] font-bold uppercase tracking-wider text-surface-500">
            <tr>
              <th class="px-6 py-3.5">Store</th>
              <th class="px-4 py-3.5">Owner</th>
              <th class="px-4 py-3.5">Products / Items</th>
              <th class="px-4 py-3.5">Status</th>
              <th class="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-100 text-sm">
            <tr
              v-for="vendor in adminPortal.vendors"
              :key="vendor.id"
              class="hover:bg-surface-50/70 transition"
            >
              <td class="px-6 py-4">
                <p class="font-bold text-surface-900">{{ vendor.store_name }}</p>
                <p class="text-xs text-surface-400">@{{ vendor.slug }}</p>
              </td>
              <td class="px-4 py-4">
                <p class="font-semibold text-surface-900">{{ vendor.owner?.name }}</p>
                <p class="text-xs text-surface-500">{{ vendor.owner?.email }}</p>
              </td>
              <td class="px-4 py-4 text-xs text-surface-600 tabular-nums">
                {{ vendor.products_count ?? 0 }} products · {{ vendor.order_items_count ?? 0 }} sold items
              </td>
              <td class="px-4 py-4">
                <span
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize"
                  :class="statusClass(vendor.status)"
                >
                  {{ vendor.status }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <div class="inline-flex items-center gap-1.5">
                  <button
                    @click="openDetail(vendor)"
                    class="p-2 rounded-xl text-surface-500 hover:text-brand-600 hover:bg-brand-50 transition"
                    title="Inspect Vendor"
                  >
                    <Eye class="w-4 h-4" />
                  </button>

                  <button
                    v-if="vendor.status === 'pending' || vendor.status === 'rejected'"
                    @click="triggerAction(vendor, 'approve')"
                    class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <CheckCircle2 class="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>

                  <button
                    v-if="vendor.status === 'pending'"
                    @click="triggerAction(vendor, 'reject')"
                    class="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <XCircle class="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>

                  <button
                    v-if="vendor.status === 'approved'"
                    @click="triggerAction(vendor, 'suspend')"
                    class="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Ban class="w-3.5 h-3.5" />
                    <span>Suspend</span>
                  </button>

                  <button
                    v-if="vendor.status === 'suspended'"
                    @click="triggerAction(vendor, 'unsuspend')"
                    class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-brand-600 text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <RotateCcw class="w-3.5 h-3.5" />
                    <span>Unsuspend</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="adminPortal.vendorsMeta.last_page > 1"
        class="px-6 py-4 border-t border-surface-100 flex items-center justify-between text-xs text-surface-500"
      >
        <span>
          Page <strong>{{ adminPortal.vendorsMeta.current_page }}</strong> of
          <strong>{{ adminPortal.vendorsMeta.last_page }}</strong>
        </span>
        <div class="flex gap-2">
          <button
            :disabled="filters.page <= 1"
            @click="filters.page--; loadVendors()"
            class="p-2 rounded-xl border border-surface-200 disabled:opacity-40"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <button
            :disabled="filters.page >= adminPortal.vendorsMeta.last_page"
            @click="filters.page++; loadVendors()"
            class="p-2 rounded-xl border border-surface-200 disabled:opacity-40"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Vendor Detail Modal -->
    <Modal
      :show="detailModalOpen"
      :title="selectedVendor ? selectedVendor.store_name : 'Vendor Details'"
      max-width="max-w-xl"
      @close="detailModalOpen = false"
    >
      <div v-if="selectedVendor" class="space-y-4 text-xs">
        <div class="grid sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-surface-50 border border-surface-200">
          <div>
            <p class="text-surface-400 font-bold uppercase">Owner</p>
            <p class="font-bold text-surface-900 mt-0.5">{{ selectedVendor.owner?.name }}</p>
            <p class="text-surface-600">{{ selectedVendor.owner?.email }}</p>
          </div>
          <div>
            <p class="text-surface-400 font-bold uppercase">Store Info</p>
            <p class="font-bold text-surface-900 mt-0.5">@{{ selectedVendor.slug }}</p>
            <p class="text-surface-600">{{ selectedVendor.city }} {{ selectedVendor.country }}</p>
          </div>
        </div>

        <div v-if="selectedVendor.payout?.is_configured" class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
          <p class="font-bold text-emerald-900">Payout Configured</p>
          <p class="text-emerald-700">
            {{ selectedVendor.payout.bank_name || selectedVendor.payout.provider }} ·
            {{ selectedVendor.payout.account_number_masked }} ({{ selectedVendor.payout.currency }})
          </p>
        </div>

        <div v-if="selectedVendor.rejection_reason" class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800">
          <strong>Rejection Reason:</strong> {{ selectedVendor.rejection_reason }}
        </div>
      </div>
    </Modal>

    <!-- Reject Modal -->
    <Modal :show="rejectModalOpen" title="Reject Vendor Application" max-width="max-w-md" @close="rejectModalOpen = false">
      <div class="space-y-3">
        <p class="text-xs text-surface-600">
          Provide a reason for rejecting <strong class="text-surface-900">{{ rejectTarget?.store_name }}</strong>:
        </p>
        <textarea
          v-model="rejectReason"
          rows="3"
          required
          placeholder="Rejection reason..."
          class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm"
        ></textarea>
      </div>
      <template #footer>
        <button @click="rejectModalOpen = false" class="px-4 py-2 rounded-xl text-xs font-bold text-surface-600 hover:bg-surface-200">
          Cancel
        </button>
        <button
          @click="submitReject"
          :disabled="!rejectReason.trim()"
          class="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white"
        >
          Confirm Reject
        </button>
      </template>
    </Modal>
  </div>
</template>
