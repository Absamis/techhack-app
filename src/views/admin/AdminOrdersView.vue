<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useAdminPortalStore } from '@/stores/adminPortal'
import Modal from '@/components/common/Modal.vue'
import { Search, ClipboardList, Eye, ChevronLeft, ChevronRight } from 'lucide-vue-next'

const adminPortal = useAdminPortalStore()

const filters = reactive({
  search: '',
  status: '',
  payment_status: '',
  page: 1,
})

const selectedOrder = ref(null)
const detailOpen = ref(false)

const loadOrders = async () => {
  const params = { page: filters.page }
  if (filters.search.trim()) params.search = filters.search.trim()
  if (filters.status) params.status = filters.status
  if (filters.payment_status) params.payment_status = filters.payment_status
  await adminPortal.fetchOrders(params)
}

const openDetail = async (order) => {
  selectedOrder.value = order
  detailOpen.value = true
  const res = await adminPortal.fetchOrderDetail(order.id)
  if (res.success) {
    selectedOrder.value = res.order
  }
}

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val) || 0)

const badgeClass = (status) => {
  const map = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    confirmed: 'bg-sky-50 text-sky-700 border-sky-200',
    processing: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    shipped: 'bg-violet-50 text-violet-700 border-violet-200',
    delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
    refunded: 'bg-surface-100 text-surface-700 border-surface-200',
    paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  }
  return map[status] || 'bg-surface-100 text-surface-700 border-surface-200'
}

onMounted(() => {
  loadOrders()
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl sm:text-2xl font-extrabold text-surface-950 tracking-tight">Platform Orders</h2>
      <p class="text-xs sm:text-sm text-surface-500 mt-0.5">
        Inspect multi-vendor customer orders and payment statuses across the marketplace.
      </p>
    </div>

    <div class="bg-white rounded-2xl border border-surface-200/80 p-4 shadow-soft grid sm:grid-cols-12 gap-3">
      <form @submit.prevent="filters.page = 1; loadOrders()" class="sm:col-span-6 relative">
        <Search class="w-4 h-4 text-surface-400 absolute left-3.5 top-3" />
        <input
          v-model="filters.search"
          type="text"
          placeholder="Search order number, customer name, or email..."
          class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
        />
      </form>
      <div class="sm:col-span-3">
        <select
          v-model="filters.status"
          @change="filters.page = 1; loadOrders()"
          class="w-full px-3 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs font-semibold"
        >
          <option value="">All Order Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      <div class="sm:col-span-3">
        <select
          v-model="filters.payment_status"
          @change="filters.page = 1; loadOrders()"
          class="w-full px-3 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs font-semibold"
        >
          <option value="">All Payments</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>
    </div>

    <div class="bg-white rounded-2xl border border-surface-200/80 shadow-soft overflow-hidden">
      <div v-if="adminPortal.ordersLoading" class="p-10 text-center text-xs text-surface-400">
        Loading orders...
      </div>

      <div v-else-if="!adminPortal.orders.length" class="p-12 text-center space-y-2">
        <ClipboardList class="w-8 h-8 text-surface-300 mx-auto" />
        <p class="text-sm font-bold text-surface-800">No orders found</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-50 text-[11px] font-bold uppercase tracking-wider text-surface-500">
            <tr>
              <th class="px-6 py-3.5">Order #</th>
              <th class="px-4 py-3.5">Customer</th>
              <th class="px-4 py-3.5">Total</th>
              <th class="px-4 py-3.5">Payment</th>
              <th class="px-4 py-3.5">Order Status</th>
              <th class="px-6 py-3.5 text-right">Details</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-100 text-sm">
            <tr v-for="order in adminPortal.orders" :key="order.id" class="hover:bg-surface-50/70 transition">
              <td class="px-6 py-4 font-mono font-bold text-surface-900">{{ order.order_number }}</td>
              <td class="px-4 py-4">
                <p class="font-semibold text-surface-900">{{ order.customer?.name }}</p>
                <p class="text-xs text-surface-500">{{ order.customer?.email }}</p>
              </td>
              <td class="px-4 py-4 font-extrabold text-surface-950 tabular-nums">{{ formatCurrency(order.total) }}</td>
              <td class="px-4 py-4">
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize" :class="badgeClass(order.payment_status)">
                  {{ order.payment_status }}
                </span>
              </td>
              <td class="px-4 py-4">
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize" :class="badgeClass(order.status)">
                  {{ order.status }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <button @click="openDetail(order)" class="p-2 rounded-xl text-surface-500 hover:text-brand-600 hover:bg-brand-50">
                  <Eye class="w-4 h-4" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="adminPortal.ordersMeta.last_page > 1"
        class="px-6 py-4 border-t border-surface-100 flex items-center justify-between text-xs text-surface-500"
      >
        <span>
          Page <strong>{{ adminPortal.ordersMeta.current_page }}</strong> of
          <strong>{{ adminPortal.ordersMeta.last_page }}</strong>
        </span>
        <div class="flex gap-2">
          <button
            :disabled="filters.page <= 1"
            @click="filters.page--; loadOrders()"
            class="p-2 rounded-xl border border-surface-200 disabled:opacity-40"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <button
            :disabled="filters.page >= adminPortal.ordersMeta.last_page"
            @click="filters.page++; loadOrders()"
            class="p-2 rounded-xl border border-surface-200 disabled:opacity-40"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <Modal
      :show="detailOpen"
      :title="selectedOrder ? `Order ${selectedOrder.order_number}` : 'Order Details'"
      max-width="max-w-2xl"
      @close="detailOpen = false"
    >
      <div v-if="selectedOrder" class="space-y-4 text-xs">
        <div class="divide-y divide-surface-100 border border-surface-200 rounded-2xl px-4">
          <div v-for="item in selectedOrder.items" :key="item.id" class="py-3 flex items-center justify-between">
            <div>
              <p class="font-bold text-surface-900">{{ item.product_name }}</p>
              <p class="text-surface-500">
                Qty {{ item.quantity }} × {{ formatCurrency(item.unit_price) }}
                <span v-if="item.vendor"> · Vendor: {{ item.vendor.store_name }}</span>
              </p>
            </div>
            <div class="text-right">
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize mr-2" :class="badgeClass(item.fulfillment_status)">
                {{ item.fulfillment_status }}
              </span>
              <span class="font-bold text-surface-950">{{ formatCurrency(item.subtotal) }}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  </div>
</template>
