<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useCustomerStore } from '@/stores/customer'
import Modal from '@/components/common/Modal.vue'
import {
  Search,
  ShoppingBag,
  CreditCard,
  XCircle,
  Eye,
  Truck,
  MapPin,
  ChevronLeft,
  ChevronRight,
  KeyRound,
} from 'lucide-vue-next'

const customerStore = useCustomerStore()

const filters = reactive({
  search: '',
  status: '',
  page: 1,
})

const selectedOrder = ref(null)
const detailModalOpen = ref(false)
const cancelModalOpen = ref(false)
const cancelTarget = ref(null)

const statusTabs = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
]

const loadOrders = async () => {
  const params = { page: filters.page }
  if (filters.search.trim()) params.search = filters.search.trim()
  if (filters.status) params.status = filters.status
  await customerStore.fetchOrders(params)
}

const openDetail = async (order) => {
  selectedOrder.value = order
  detailModalOpen.value = true
  const res = await customerStore.fetchOrderDetail(order.id)
  if (res.success) {
    selectedOrder.value = res.order
  }
}

const handlePayNow = async (order) => {
  const res = await customerStore.payOrder(order.id)
  if (res.success && selectedOrder.value?.id === order.id) {
    selectedOrder.value = res.order
  }
}

const openCancelModal = (order) => {
  cancelTarget.value = order
  cancelModalOpen.value = true
}

const confirmCancel = async () => {
  if (!cancelTarget.value) return
  const res = await customerStore.cancelOrder(cancelTarget.value.id)
  if (res.success) {
    cancelModalOpen.value = false
    if (selectedOrder.value?.id === cancelTarget.value.id) {
      selectedOrder.value = res.order
    }
  }
}

const canCancelOrder = (order) => {
  if (!['pending', 'confirmed'].includes(order.status)) return false
  return !(order.items || []).some((i) => ['shipped', 'delivered'].includes(i.fulfillment_status))
}

const canPayOrder = (order) =>
  order.payment_status !== 'paid' && !['cancelled', 'refunded'].includes(order.status)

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

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val) || 0)

onMounted(() => {
  loadOrders()
})
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 pb-6">
      <div>
        <h1 class="text-2xl sm:text-3xl font-black text-surface-950 tracking-tight">My Orders</h1>
        <p class="text-xs sm:text-sm text-surface-500 mt-1">
          Track shipments, complete pending payments, or manage your recent purchases.
        </p>
      </div>
      <router-link
        to="/products"
        class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-900 hover:bg-brand-600 text-white text-xs font-bold transition"
      >
        <ShoppingBag class="w-4 h-4" />
        <span>Continue Shopping</span>
      </router-link>
    </div>

    <!-- Filters -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="tab in statusTabs"
          :key="tab.key"
          @click="filters.status = tab.key; filters.page = 1; loadOrders()"
          class="px-3.5 py-2 rounded-xl text-xs font-bold border transition"
          :class="
            filters.status === tab.key
              ? 'bg-surface-950 text-white border-surface-950'
              : 'bg-white text-surface-600 border-surface-200 hover:bg-surface-50'
          "
        >
          {{ tab.label }}
        </button>
      </div>

      <form @submit.prevent="filters.page = 1; loadOrders()" class="relative w-full md:w-72">
        <Search class="w-4 h-4 text-surface-400 absolute left-3.5 top-3" />
        <input
          v-model="filters.search"
          type="text"
          placeholder="Search order number..."
          class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
        />
      </form>
    </div>

    <!-- Loading / Empty / List -->
    <div v-if="customerStore.ordersLoading" class="py-12 text-center text-xs text-surface-400">
      Loading your orders...
    </div>

    <div
      v-else-if="!customerStore.orders.length"
      class="bg-white rounded-3xl border border-surface-200 p-12 text-center space-y-3 shadow-soft"
    >
      <ShoppingBag class="w-10 h-10 text-surface-300 mx-auto" />
      <h3 class="text-base font-bold text-surface-900">No orders found</h3>
      <p class="text-xs text-surface-500">Orders you place during checkout will show up here.</p>
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="order in customerStore.orders"
        :key="order.id"
        class="bg-white rounded-2xl border border-surface-200/90 p-5 sm:p-6 shadow-soft space-y-4"
      >
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-surface-100 pb-4">
          <div class="flex flex-wrap items-center gap-3">
            <span class="font-mono font-extrabold text-sm text-surface-950">{{ order.order_number }}</span>
            <span class="text-xs text-surface-400">
              {{ order.placed_at ? new Date(order.placed_at).toLocaleDateString() : '' }}
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <span
              class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize"
              :class="badgeClass(order.payment_status)"
            >
              Payment: {{ order.payment_status }}
            </span>
            <span
              class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize"
              :class="badgeClass(order.status)"
            >
              {{ order.status }}
            </span>
          </div>
        </div>

        <div class="divide-y divide-surface-100">
          <div
            v-for="item in order.items"
            :key="item.id"
            class="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
          >
            <div>
              <p class="font-bold text-surface-900">{{ item.product_name }}</p>
              <p class="text-surface-500">
                Qty: {{ item.quantity }} × {{ formatCurrency(item.unit_price) }}
                <span v-if="item.vendor"> · Sold by {{ item.vendor.store_name }}</span>
              </p>
              <p v-if="item.tracking_number" class="text-brand-600 font-semibold mt-0.5 flex items-center gap-1">
                <Truck class="w-3.5 h-3.5" />
                <span>{{ item.carrier || 'Carrier' }}: {{ item.tracking_number }}</span>
              </p>
            </div>

            <div class="flex items-center gap-3">
              <span
                class="px-2 py-0.5 rounded-full text-[11px] font-bold border capitalize"
                :class="badgeClass(item.fulfillment_status)"
              >
                {{ item.fulfillment_status }}
              </span>
              <span class="font-bold text-surface-900">{{ formatCurrency(item.subtotal) }}</span>
            </div>
          </div>
        </div>

        <div
          v-if="order.logistics_errands?.length"
          class="p-3.5 rounded-2xl bg-brand-50/70 border border-brand-200/80 space-y-2 text-xs"
        >
          <div
            v-for="errand in order.logistics_errands"
            :key="errand.id"
            class="flex flex-wrap items-center justify-between gap-2"
          >
            <div class="flex items-center gap-2">
              <Truck class="w-4 h-4 text-brand-600" />
              <span class="font-bold text-surface-900">
                Peearns Delivery #{{ errand.errand_id || errand.reference }}:
                <span class="uppercase text-brand-700">{{ errand.status }}</span>
              </span>
            </div>
            <div class="flex items-center gap-2">
              <span
                v-if="errand.completion_code"
                class="inline-flex items-center gap-1 font-mono font-extrabold text-emerald-700 bg-white px-2.5 py-0.5 rounded-lg border border-emerald-200"
              >
                <KeyRound class="w-3 h-3" />
                Completion Code: {{ errand.completion_code }}
              </span>
              <router-link to="/logistics" class="font-bold text-brand-600 hover:underline">
                Track →
              </router-link>
            </div>
          </div>
        </div>

        <div class="pt-3 border-t border-surface-100 flex flex-wrap items-center justify-between gap-3">
          <div class="text-sm font-black text-surface-950">
            Total: <span class="text-brand-600">{{ formatCurrency(order.total) }}</span>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              v-if="canPayOrder(order)"
              @click="handlePayNow(order)"
              :disabled="customerStore.paymentLoading"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition"
            >
              <CreditCard class="w-3.5 h-3.5" />
              <span>Pay Now</span>
            </button>

            <button
              v-if="canCancelOrder(order)"
              @click="openCancelModal(order)"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition"
            >
              <XCircle class="w-3.5 h-3.5" />
              <span>Cancel Order</span>
            </button>

            <button
              @click="openDetail(order)"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-100 hover:bg-surface-200 text-surface-800 text-xs font-bold transition"
            >
              <Eye class="w-3.5 h-3.5" />
              <span>Details</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div
        v-if="customerStore.ordersMeta.last_page > 1"
        class="flex items-center justify-between pt-2 text-xs text-surface-500"
      >
        <span>
          Page <strong>{{ customerStore.ordersMeta.current_page }}</strong> of
          <strong>{{ customerStore.ordersMeta.last_page }}</strong>
        </span>
        <div class="flex gap-2">
          <button
            :disabled="filters.page <= 1"
            @click="filters.page--; loadOrders()"
            class="p-2 rounded-xl border border-surface-200 bg-white disabled:opacity-40"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <button
            :disabled="filters.page >= customerStore.ordersMeta.last_page"
            @click="filters.page++; loadOrders()"
            class="p-2 rounded-xl border border-surface-200 bg-white disabled:opacity-40"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Order Details Modal -->
    <Modal
      :show="detailModalOpen"
      :title="selectedOrder ? `Order ${selectedOrder.order_number}` : 'Order Details'"
      max-width="max-w-2xl"
      @close="detailModalOpen = false"
    >
      <div v-if="selectedOrder" class="space-y-4 text-xs">
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="p-4 rounded-2xl bg-surface-50 border border-surface-200 space-y-1">
            <div class="font-bold uppercase tracking-wider text-surface-400 flex items-center gap-1">
              <MapPin class="w-3.5 h-3.5" />
              <span>Shipping Address</span>
            </div>
            <p class="font-bold text-surface-900">{{ selectedOrder.customer?.name }}</p>
            <p class="text-surface-600">{{ selectedOrder.shipping_address?.address }}</p>
            <p class="text-surface-600">
              {{ selectedOrder.shipping_address?.city }}, {{ selectedOrder.shipping_address?.state }} {{ selectedOrder.shipping_address?.country }}
            </p>
          </div>

          <div class="p-4 rounded-2xl bg-surface-50 border border-surface-200 space-y-1">
            <div class="font-bold uppercase tracking-wider text-surface-400">Payment Info</div>
            <p>Status: <strong class="capitalize">{{ selectedOrder.payment_status }}</strong></p>
            <p>Method: <strong class="capitalize">{{ selectedOrder.payment_method || 'card' }}</strong></p>
            <p v-if="selectedOrder.payment_reference">
              Reference: <strong class="font-mono">{{ selectedOrder.payment_reference }}</strong>
            </p>
          </div>
        </div>

        <div class="divide-y divide-surface-100 border border-surface-200 rounded-2xl px-4">
          <div
            v-for="item in selectedOrder.items"
            :key="item.id"
            class="py-3 flex items-center justify-between gap-3"
          >
            <div>
              <p class="font-bold text-surface-900">{{ item.product_name }}</p>
              <p class="text-surface-500">
                Qty {{ item.quantity }} × {{ formatCurrency(item.unit_price) }}
                <span v-if="item.vendor"> · {{ item.vendor.store_name }}</span>
              </p>
            </div>
            <span class="font-bold text-surface-950">{{ formatCurrency(item.subtotal) }}</span>
          </div>
        </div>
      </div>
    </Modal>

    <!-- Cancel Confirmation Modal -->
    <Modal :show="cancelModalOpen" title="Cancel Order" max-width="max-w-sm" @close="cancelModalOpen = false">
      <p class="text-sm text-surface-600">
        Cancel order <strong class="font-mono text-surface-900">{{ cancelTarget?.order_number }}</strong>? Any paid amount will be marked for refund and product stock will be restored.
      </p>
      <template #footer>
        <button
          @click="cancelModalOpen = false"
          class="px-4 py-2 rounded-xl text-xs font-bold text-surface-600 hover:bg-surface-200"
        >
          Keep Order
        </button>
        <button
          @click="confirmCancel"
          class="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
        >
          Confirm Cancel
        </button>
      </template>
    </Modal>
  </div>
</template>
