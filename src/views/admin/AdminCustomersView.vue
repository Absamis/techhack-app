<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAdminPortalStore } from '@/stores/adminPortal'
import Modal from '@/components/common/Modal.vue'
import { Search, Users, Eye, Ban, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-vue-next'

const route = useRoute()
const adminPortal = useAdminPortalStore()

const filters = reactive({
  search: typeof route.query.search === 'string' ? route.query.search : '',
  is_active: '',
  page: 1,
})

const selectedCustomer = ref(null)
const detailModalOpen = ref(false)

const loadCustomers = async () => {
  const params = { page: filters.page }
  if (filters.search.trim()) params.search = filters.search.trim()
  if (filters.is_active !== '') params.is_active = filters.is_active
  await adminPortal.fetchCustomers(params)
}

const openDetail = async (customer) => {
  selectedCustomer.value = customer
  detailModalOpen.value = true
  const res = await adminPortal.fetchCustomerDetail(customer.id)
  if (res.success) {
    selectedCustomer.value = res.customer
  }
}

const toggleStatus = async (customer) => {
  const res = await adminPortal.toggleCustomerStatus(customer.id)
  if (res.success) {
    if (selectedCustomer.value?.id === customer.id) {
      selectedCustomer.value = { ...selectedCustomer.value, ...res.customer }
    }
    adminPortal.fetchDashboard()
  }
}

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val) || 0)

watch(
  () => route.query.search,
  (val) => {
    if (typeof val === 'string') {
      filters.search = val
      filters.page = 1
      loadCustomers()
    }
  }
)

onMounted(() => {
  loadCustomers()
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl sm:text-2xl font-extrabold text-surface-950 tracking-tight">Customer Management</h2>
      <p class="text-xs sm:text-sm text-surface-500 mt-0.5">
        View customer purchase activity and activate or suspend accounts.
      </p>
    </div>

    <div class="bg-white rounded-2xl border border-surface-200/80 p-4 shadow-soft grid sm:grid-cols-12 gap-3">
      <form @submit.prevent="filters.page = 1; loadCustomers()" class="sm:col-span-8 relative">
        <Search class="w-4 h-4 text-surface-400 absolute left-3.5 top-3" />
        <input
          v-model="filters.search"
          type="text"
          placeholder="Search customer name, email, or phone..."
          class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
        />
      </form>

      <div class="sm:col-span-4">
        <select
          v-model="filters.is_active"
          @change="filters.page = 1; loadCustomers()"
          class="w-full px-3 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs font-semibold"
        >
          <option value="">All Statuses</option>
          <option value="1">Active Accounts</option>
          <option value="0">Suspended Accounts</option>
        </select>
      </div>
    </div>

    <div class="bg-white rounded-2xl border border-surface-200/80 shadow-soft overflow-hidden">
      <div v-if="adminPortal.customersLoading" class="p-10 text-center text-xs text-surface-400">
        Loading customers...
      </div>

      <div v-else-if="!adminPortal.customers.length" class="p-12 text-center space-y-2">
        <Users class="w-8 h-8 text-surface-300 mx-auto" />
        <p class="text-sm font-bold text-surface-800">No customers found</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-50 text-[11px] font-bold uppercase tracking-wider text-surface-500">
            <tr>
              <th class="px-6 py-3.5">Customer</th>
              <th class="px-4 py-3.5">Phone</th>
              <th class="px-4 py-3.5">Orders</th>
              <th class="px-4 py-3.5">Total Spent</th>
              <th class="px-4 py-3.5">Status</th>
              <th class="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-100 text-sm">
            <tr
              v-for="customer in adminPortal.customers"
              :key="customer.id"
              class="hover:bg-surface-50/70 transition"
            >
              <td class="px-6 py-4">
                <p class="font-bold text-surface-900">{{ customer.name }}</p>
                <p class="text-xs text-surface-500">{{ customer.email }}</p>
              </td>
              <td class="px-4 py-4 text-xs text-surface-600">{{ customer.phone || '—' }}</td>
              <td class="px-4 py-4 font-bold text-surface-800 tabular-nums">{{ customer.orders_count ?? 0 }}</td>
              <td class="px-4 py-4 font-extrabold text-surface-950 tabular-nums">
                {{ formatCurrency(customer.total_spent) }}
              </td>
              <td class="px-4 py-4">
                <span
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                  :class="
                    customer.is_active
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  "
                >
                  {{ customer.is_active ? 'Active' : 'Suspended' }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <div class="inline-flex items-center gap-2">
                  <button
                    @click="openDetail(customer)"
                    class="p-2 rounded-xl text-surface-500 hover:text-brand-600 hover:bg-brand-50 transition"
                    title="View Customer"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
                    @click="toggleStatus(customer)"
                    class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition"
                    :class="
                      customer.is_active
                        ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                        : 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                    "
                  >
                    <Ban v-if="customer.is_active" class="w-3.5 h-3.5" />
                    <CheckCircle2 v-else class="w-3.5 h-3.5" />
                    <span>{{ customer.is_active ? 'Suspend' : 'Activate' }}</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="adminPortal.customersMeta.last_page > 1"
        class="px-6 py-4 border-t border-surface-100 flex items-center justify-between text-xs text-surface-500"
      >
        <span>
          Page <strong>{{ adminPortal.customersMeta.current_page }}</strong> of
          <strong>{{ adminPortal.customersMeta.last_page }}</strong>
        </span>
        <div class="flex gap-2">
          <button
            :disabled="filters.page <= 1"
            @click="filters.page--; loadCustomers()"
            class="p-2 rounded-xl border border-surface-200 disabled:opacity-40"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <button
            :disabled="filters.page >= adminPortal.customersMeta.last_page"
            @click="filters.page++; loadCustomers()"
            class="p-2 rounded-xl border border-surface-200 disabled:opacity-40"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <Modal
      :show="detailModalOpen"
      :title="selectedCustomer ? selectedCustomer.name : 'Customer Profile'"
      max-width="max-w-2xl"
      @close="detailModalOpen = false"
    >
      <div v-if="selectedCustomer" class="space-y-4 text-xs">
        <div class="grid sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-surface-50 border border-surface-200">
          <div>
            <p class="text-surface-400 font-bold uppercase">Email</p>
            <p class="font-bold text-surface-900 mt-0.5">{{ selectedCustomer.email }}</p>
          </div>
          <div>
            <p class="text-surface-400 font-bold uppercase">Orders</p>
            <p class="font-bold text-surface-900 mt-0.5">{{ selectedCustomer.orders_count ?? 0 }}</p>
          </div>
          <div>
            <p class="text-surface-400 font-bold uppercase">Total Spent</p>
            <p class="font-extrabold text-brand-600 mt-0.5">{{ formatCurrency(selectedCustomer.total_spent) }}</p>
          </div>
        </div>

        <div class="space-y-2">
          <h4 class="font-extrabold uppercase tracking-wider text-surface-500">Recent Orders</h4>
          <div v-if="!selectedCustomer.recent_orders?.length" class="text-surface-400 py-4 text-center">
            No orders placed yet.
          </div>
          <div
            v-else
            class="divide-y divide-surface-100 border border-surface-200 rounded-2xl px-4"
          >
            <div
              v-for="order in selectedCustomer.recent_orders"
              :key="order.id"
              class="py-3 flex items-center justify-between"
            >
              <div>
                <p class="font-mono font-bold text-surface-900">{{ order.order_number }}</p>
                <p class="text-surface-500 capitalize">{{ order.status }} · Payment: {{ order.payment_status }}</p>
              </div>
              <span class="font-bold text-surface-950">{{ formatCurrency(order.total) }}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  </div>
</template>
