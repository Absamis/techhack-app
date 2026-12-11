<script setup>
import { computed, onMounted, ref } from 'vue'
import { useAdminPortalStore } from '@/stores/adminPortal'
import Modal from '@/components/common/Modal.vue'
import {
  Store,
  Package,
  Users,
  DollarSign,
  RefreshCw,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
} from 'lucide-vue-next'

const adminPortal = useAdminPortalStore()

const rejectModalOpen = ref(false)
const rejectTarget = ref(null)
const rejectReason = ref('')

const overview = computed(() => adminPortal.dashboard || {})
const pendingVendors = computed(() => overview.value.pending_vendors || [])

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val) || 0)

const approveVendor = async (vendor) => {
  const res = await adminPortal.runVendorAction(vendor.id, 'approve')
  if (res.success) {
    adminPortal.fetchDashboard()
  }
}

const openRejectModal = (vendor) => {
  rejectTarget.value = vendor
  rejectReason.value = ''
  rejectModalOpen.value = true
}

const submitReject = async () => {
  if (!rejectTarget.value || !rejectReason.value.trim()) return
  const res = await adminPortal.runVendorAction(rejectTarget.value.id, 'reject', {
    rejection_reason: rejectReason.value.trim(),
  })
  if (res.success) {
    rejectModalOpen.value = false
    adminPortal.fetchDashboard()
  }
}

onMounted(() => {
  adminPortal.fetchDashboard()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 class="text-xl sm:text-2xl font-extrabold text-surface-950 tracking-tight">
          Marketplace Overview
        </h2>
        <p class="text-xs sm:text-sm text-surface-500 mt-0.5">
          Monitor vendor onboarding, catalog health, customers, and platform gross volume.
        </p>
      </div>

      <button
        @click="adminPortal.fetchDashboard()"
        :disabled="adminPortal.dashboardLoading"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-surface-200 text-xs font-bold text-surface-700 hover:bg-surface-50 shadow-sm w-fit"
      >
        <RefreshCw class="w-3.5 h-3.5" :class="adminPortal.dashboardLoading ? 'animate-spin' : ''" />
        <span>Refresh</span>
      </button>
    </div>

    <!-- 4 Platform KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div class="bg-white rounded-2xl border border-surface-200/80 p-5 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-surface-400">Platform GMV</span>
          <div class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-3 text-2xl font-extrabold text-surface-950 tabular-nums">
          {{ formatCurrency(overview.orders?.gross_merchandise_value) }}
        </div>
        <div class="mt-1.5 text-xs text-surface-500">
          Orders: <strong class="text-surface-800">{{ overview.orders?.paid ?? 0 }} paid</strong> /
          {{ overview.orders?.total ?? 0 }} total
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-surface-200/80 p-5 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-surface-400">Vendors</span>
          <div class="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <Store class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-3 text-2xl font-extrabold text-surface-950 tabular-nums">
          {{ overview.vendors?.total ?? 0 }}
        </div>
        <div class="mt-1.5 text-xs text-surface-500 flex items-center gap-3">
          <span>Approved: <strong class="text-emerald-600">{{ overview.vendors?.by_status?.approved ?? 0 }}</strong></span>
          <span>Pending: <strong class="text-amber-600">{{ overview.vendors?.by_status?.pending ?? 0 }}</strong></span>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-surface-200/80 p-5 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-surface-400">Catalog Products</span>
          <div class="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Package class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-3 text-2xl font-extrabold text-surface-950 tabular-nums">
          {{ overview.products?.total ?? 0 }}
        </div>
        <div class="mt-1.5 text-xs text-surface-500 flex items-center gap-3">
          <span>Active: <strong class="text-surface-800">{{ overview.products?.active ?? 0 }}</strong></span>
          <span>Out of stock: <strong class="text-rose-600">{{ overview.products?.out_of_stock ?? 0 }}</strong></span>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-surface-200/80 p-5 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-surface-400">Customers</span>
          <div class="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Users class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-3 text-2xl font-extrabold text-surface-950 tabular-nums">
          {{ overview.customers?.total ?? 0 }}
        </div>
        <div class="mt-1.5 text-xs text-surface-500 flex items-center gap-3">
          <span>Active: <strong class="text-emerald-600">{{ overview.customers?.active ?? 0 }}</strong></span>
          <span>Suspended: <strong class="text-rose-600">{{ overview.customers?.suspended ?? 0 }}</strong></span>
        </div>
      </div>
    </div>

    <!-- Pending Vendor Approvals Queue -->
    <div class="bg-white rounded-2xl border border-surface-200/80 shadow-soft overflow-hidden">
      <div class="px-6 py-4 border-b border-surface-100 flex items-center justify-between">
        <div>
          <h3 class="text-sm font-extrabold text-surface-950">Pending Vendor Applications</h3>
          <p class="text-xs text-surface-500">Review and approve new sellers waiting to launch.</p>
        </div>
        <router-link
          to="/admin/vendors"
          class="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
        >
          <span>Manage All Vendors</span>
          <ArrowUpRight class="w-3.5 h-3.5" />
        </router-link>
      </div>

      <div v-if="!pendingVendors.length" class="p-10 text-center text-xs text-surface-400">
        No pending vendor applications at the moment.
      </div>

      <div v-else class="divide-y divide-surface-100">
        <div
          v-for="vendor in pendingVendors"
          :key="vendor.id"
          class="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-50/70 transition"
        >
          <div>
            <div class="flex items-center gap-2">
              <h4 class="text-sm font-bold text-surface-950">{{ vendor.store_name }}</h4>
              <span class="text-[11px] font-mono text-surface-400">@{{ vendor.slug }}</span>
            </div>
            <p class="text-xs text-surface-600 mt-0.5">
              Owner: <strong>{{ vendor.owner?.name }}</strong> ({{ vendor.owner?.email }})
              <span v-if="vendor.city"> · {{ vendor.city }}, {{ vendor.country }}</span>
            </p>
          </div>

          <div class="flex items-center gap-2">
            <button
              @click="approveVendor(vendor)"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
            >
              <CheckCircle2 class="w-3.5 h-3.5" />
              <span>Approve</span>
            </button>
            <button
              @click="openRejectModal(vendor)"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition"
            >
              <XCircle class="w-3.5 h-3.5" />
              <span>Reject</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <Modal :show="rejectModalOpen" title="Reject Vendor Application" max-width="max-w-md" @close="rejectModalOpen = false">
      <div class="space-y-3">
        <p class="text-xs text-surface-600">
          Provide a reason for rejecting <strong class="text-surface-900">{{ rejectTarget?.store_name }}</strong>:
        </p>
        <textarea
          v-model="rejectReason"
          rows="3"
          required
          placeholder="e.g. Missing business verification details..."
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
