<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useVendorPortalStore } from '@/stores/vendorPortal'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import { useLogisticsStore } from '@/stores/logistics'
import PeearnsLocationPicker from '@/components/logistics/PeearnsLocationPicker.vue'
import ErrandDetailModal from '@/components/logistics/ErrandDetailModal.vue'
import Modal from '@/components/common/Modal.vue'
import {
  Search,
  ClipboardList,
  Eye,
  Truck,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from 'lucide-vue-next'

const route = useRoute()
const vendorPortal = useVendorPortalStore()
const vendorAuth = useVendorAuthStore()
const logisticsStore = useLogisticsStore()

const dispatchModalOpen = ref(false)
const dispatchForm = reactive({
  from_location_id: null,
  from_location_name: '',
  to_location_id: null,
  to_location_name: '',
  service_amount: 1500,
  note: '',
})
const errandModalOpen = ref(false)
const activeErrand = ref(null)

const openDispatchPeearns = () => {
  if (!selectedOrder.value) return
  dispatchForm.from_location_id = vendorAuth.vendor?.peearns_location_id || null
  dispatchForm.from_location_name = vendorAuth.vendor?.peearns_location_name || ''
  dispatchForm.to_location_id = selectedOrder.value.shipping_address?.peearns_location_id || null
  dispatchForm.to_location_name = selectedOrder.value.shipping_address?.peearns_location_name || ''
  dispatchForm.service_amount = 1500
  dispatchForm.note = ''
  dispatchModalOpen.value = true
}

const submitDispatchPeearns = async () => {
  if (!selectedOrder.value) return
  const res = await logisticsStore.dispatchOrderViaPeearns(selectedOrder.value.id, {
    ...dispatchForm,
    service_amount: dispatchForm.service_amount ? Number(dispatchForm.service_amount) : null,
  })
  if (res.success) {
    dispatchModalOpen.value = false
    const refreshed = await vendorPortal.fetchOrderDetail(selectedOrder.value.id)
    if (refreshed.success) selectedOrder.value = refreshed.order
  }
}

const openErrandModal = (errand) => {
  activeErrand.value = errand
  errandModalOpen.value = true
}

const filters = reactive({
  search: typeof route.query.search === 'string' ? route.query.search : '',
  status: typeof route.query.status === 'string' ? route.query.status : '',
  payment_status: '',
  page: 1,
})

const selectedOrder = ref(null)
const detailModalOpen = ref(false)

const actionModalOpen = ref(false)
const actionConfig = reactive({
  orderId: null,
  itemId: null,
  nextStatus: '',
  tracking_number: '',
  carrier: '',
  cancellation_reason: '',
})

const statusTabs = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
]

const allowedTransitions = {
  pending: ['confirmed', 'processing', 'shipped', 'cancelled'],
  confirmed: ['processing', 'shipped', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: ['refunded'],
  cancelled: [],
  refunded: [],
}

const loadOrders = async () => {
  const params = { page: filters.page }
  if (filters.search.trim()) params.search = filters.search.trim()
  if (filters.status) params.status = filters.status
  if (filters.payment_status) params.payment_status = filters.payment_status
  await vendorPortal.fetchOrders(params)
}

const openOrderDetail = async (order) => {
  selectedOrder.value = order
  detailModalOpen.value = true
  const res = await vendorPortal.fetchOrderDetail(order.id)
  if (res.success) {
    selectedOrder.value = res.order
  }
}

const triggerTransition = async (orderId, itemId, nextStatus) => {
  if (nextStatus === 'shipped' || nextStatus === 'cancelled') {
    actionConfig.orderId = orderId
    actionConfig.itemId = itemId
    actionConfig.nextStatus = nextStatus
    actionConfig.tracking_number = ''
    actionConfig.carrier = ''
    actionConfig.cancellation_reason = ''
    actionModalOpen.value = true
    return
  }

  await applyTransition(orderId, itemId, { status: nextStatus })
}

const applyTransition = async (orderId, itemId, payload) => {
  const res = itemId
    ? await vendorPortal.updateOrderItemStatus(orderId, itemId, payload)
    : await vendorPortal.updateOrderStatus(orderId, payload)

  if (res.success) {
    selectedOrder.value = res.order
    actionModalOpen.value = false
    vendorPortal.fetchDashboard({ period: '30d' })
  }
}

const submitActionModal = async () => {
  const payload = { status: actionConfig.nextStatus }
  if (actionConfig.nextStatus === 'shipped') {
    if (actionConfig.tracking_number) payload.tracking_number = actionConfig.tracking_number
    if (actionConfig.carrier) payload.carrier = actionConfig.carrier
  }
  if (actionConfig.nextStatus === 'cancelled' && actionConfig.cancellation_reason) {
    payload.cancellation_reason = actionConfig.cancellation_reason
  }
  await applyTransition(actionConfig.orderId, actionConfig.itemId, payload)
}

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
    failed: 'bg-rose-50 text-rose-700 border-rose-200',
  }
  return map[status] || 'bg-surface-100 text-surface-700 border-surface-200'
}

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val) || 0)

watch(
  () => route.query,
  (q) => {
    if (typeof q.search === 'string') filters.search = q.search
    if (typeof q.status === 'string') filters.status = q.status
    loadOrders()
  }
)

onMounted(() => {
  loadOrders()
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl sm:text-2xl font-extrabold text-surface-950 tracking-tight">
        Vendor Order Fulfillment
      </h2>
      <p class="text-xs sm:text-sm text-surface-500 mt-0.5">
        Track incoming customer orders, attach shipping tracking, and manage item fulfillment.
      </p>
    </div>

    <!-- Status Pill Tabs -->
    <div class="flex flex-wrap items-center gap-2">
      <button
        v-for="tab in statusTabs"
        :key="tab.key"
        @click="filters.status = tab.key; filters.page = 1; loadOrders()"
        class="px-3.5 py-2 rounded-xl text-xs font-bold border transition"
        :class="
          filters.status === tab.key
            ? 'bg-slate-950 text-white border-slate-950 shadow-sm'
            : 'bg-white text-surface-600 border-surface-200 hover:bg-surface-50'
        "
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Search & Payment Filter -->
    <div class="bg-white rounded-2xl border border-surface-200/80 p-4 shadow-soft grid sm:grid-cols-12 gap-3">
      <form @submit.prevent="filters.page = 1; loadOrders()" class="sm:col-span-8 relative">
        <Search class="w-4 h-4 text-surface-400 absolute left-3.5 top-3" />
        <input
          v-model="filters.search"
          type="text"
          placeholder="Search by order number, customer name, or email..."
          class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
        />
      </form>

      <div class="sm:col-span-4">
        <select
          v-model="filters.payment_status"
          @change="filters.page = 1; loadOrders()"
          class="w-full px-3 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs font-semibold text-surface-700"
        >
          <option value="">All Payment Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending Payment</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>
    </div>

    <!-- Orders Table -->
    <div class="bg-white rounded-2xl border border-surface-200/80 shadow-soft overflow-hidden">
      <div v-if="vendorPortal.ordersLoading" class="p-10 text-center text-xs text-surface-400">
        Loading store orders...
      </div>

      <div v-else-if="!vendorPortal.orders.length" class="p-12 text-center space-y-2">
        <ClipboardList class="w-8 h-8 text-surface-300 mx-auto" />
        <h3 class="text-sm font-bold text-surface-900">No orders found</h3>
        <p class="text-xs text-surface-500">Orders containing your products will appear here.</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-50 text-[11px] font-bold uppercase tracking-wider text-surface-500">
            <tr>
              <th class="px-6 py-3.5">Order #</th>
              <th class="px-4 py-3.5">Customer</th>
              <th class="px-4 py-3.5">Your Items</th>
              <th class="px-4 py-3.5">Your Subtotal</th>
              <th class="px-4 py-3.5">Payment</th>
              <th class="px-4 py-3.5">Fulfillment</th>
              <th class="px-6 py-3.5 text-right">Manage</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-100 text-sm">
            <tr
              v-for="order in vendorPortal.orders"
              :key="order.id"
              class="hover:bg-surface-50/80 transition"
            >
              <td class="px-6 py-4">
                <p class="font-bold text-surface-900">{{ order.order_number }}</p>
                <p class="text-[11px] text-surface-400">
                  {{ order.placed_at ? new Date(order.placed_at).toLocaleDateString() : '' }}
                </p>
              </td>
              <td class="px-4 py-4">
                <p class="font-semibold text-surface-900">{{ order.customer?.name }}</p>
                <p class="text-xs text-surface-500">{{ order.customer?.email }}</p>
              </td>
              <td class="px-4 py-4 tabular-nums font-semibold text-surface-700">
                {{ order.vendor_items_count }}
              </td>
              <td class="px-4 py-4 font-extrabold text-surface-950 tabular-nums">
                {{ formatCurrency(order.vendor_subtotal) }}
              </td>
              <td class="px-4 py-4">
                <span
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize"
                  :class="badgeClass(order.payment_status)"
                >
                  {{ order.payment_status }}
                </span>
              </td>
              <td class="px-4 py-4">
                <span
                  v-for="st in order.fulfillment_statuses"
                  :key="st"
                  class="inline-block mr-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize"
                  :class="badgeClass(st)"
                >
                  {{ st }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <button
                  @click="openOrderDetail(order)"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-900 hover:bg-brand-600 text-white text-xs font-bold transition"
                >
                  <Eye class="w-3.5 h-3.5" />
                  <span>Fulfill</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div
        v-if="vendorPortal.ordersMeta.last_page > 1"
        class="px-6 py-4 border-t border-surface-100 flex items-center justify-between text-xs text-surface-500"
      >
        <span>
          Page <strong>{{ vendorPortal.ordersMeta.current_page }}</strong> of
          <strong>{{ vendorPortal.ordersMeta.last_page }}</strong>
        </span>
        <div class="flex items-center gap-2">
          <button
            :disabled="filters.page <= 1"
            @click="filters.page--; loadOrders()"
            class="p-2 rounded-xl border border-surface-200 disabled:opacity-40"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <button
            :disabled="filters.page >= vendorPortal.ordersMeta.last_page"
            @click="filters.page++; loadOrders()"
            class="p-2 rounded-xl border border-surface-200 disabled:opacity-40"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Order Detail & Fulfillment Modal -->
    <Modal
      :show="detailModalOpen"
      :title="selectedOrder ? `Order ${selectedOrder.order_number}` : 'Order Details'"
      max-width="max-w-3xl"
      @close="detailModalOpen = false"
    >
      <div v-if="selectedOrder" class="space-y-5">
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="p-4 rounded-2xl bg-surface-50 border border-surface-200/80 space-y-1">
            <div class="text-[11px] font-bold uppercase tracking-wider text-surface-400">Customer</div>
            <p class="text-sm font-bold text-surface-900">{{ selectedOrder.customer?.name }}</p>
            <p class="text-xs text-surface-600">{{ selectedOrder.customer?.email }}</p>
            <p v-if="selectedOrder.customer?.phone" class="text-xs text-surface-600">{{ selectedOrder.customer.phone }}</p>
          </div>

          <div class="p-4 rounded-2xl bg-surface-50 border border-surface-200/80 space-y-1">
            <div class="text-[11px] font-bold uppercase tracking-wider text-surface-400 flex items-center gap-1">
              <MapPin class="w-3.5 h-3.5" />
              <span>Shipping Destination</span>
            </div>
            <p class="text-xs text-surface-700 font-medium">
              {{ selectedOrder.shipping_address?.address }}, {{ selectedOrder.shipping_address?.city }}
            </p>
            <p class="text-xs text-surface-500">
              {{ selectedOrder.shipping_address?.state }} {{ selectedOrder.shipping_address?.country }}
            </p>
            <div class="pt-1 flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold border capitalize" :class="badgeClass(selectedOrder.payment_status)">
                Payment: {{ selectedOrder.payment_status }}
              </span>
            </div>
          </div>
        </div>

        <!-- Peearns Dispatch & Tracking Card -->
        <div class="p-4 rounded-2xl bg-brand-50/60 border border-brand-200/80 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 class="text-xs font-extrabold uppercase tracking-wider text-brand-900 flex items-center gap-1.5">
                <Truck class="w-4 h-4 text-brand-600" />
                <span>Peearns Delivery Dispatch</span>
              </h4>
              <p v-if="selectedOrder.shipping_address?.peearns_location_name" class="text-[11px] text-brand-700 mt-0.5">
                Customer requested drop-off: <strong>{{ selectedOrder.shipping_address.peearns_location_name }}</strong>
              </p>
            </div>
            <button
              v-if="!(selectedOrder.logistics_errands && selectedOrder.logistics_errands.length)"
              @click="openDispatchPeearns"
              class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition"
            >
              Dispatch via Peearns
            </button>
          </div>

          <div v-if="selectedOrder.logistics_errands?.length" class="space-y-2">
            <div
              v-for="errand in selectedOrder.logistics_errands"
              :key="errand.id"
              class="p-3 rounded-xl bg-white border border-brand-200 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <p class="font-mono font-bold text-surface-900">
                  Errand #{{ errand.errand_id || errand.reference }} ·
                  <span class="uppercase text-brand-700">{{ errand.status }}</span>
                </p>
                <p class="text-surface-500">
                  {{ errand.from_location_name || `Loc #${errand.from_location_id}` }} →
                  {{ errand.to_location_name || `Loc #${errand.to_location_id}` }}
                </p>
              </div>
              <button
                @click="openErrandModal(errand)"
                class="px-3 py-1.5 rounded-xl bg-surface-900 hover:bg-brand-600 text-white font-bold"
              >
                Manage Runner / Chat
              </button>
            </div>
          </div>
        </div>

        <!-- Vendor Items -->
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-extrabold uppercase tracking-wider text-surface-500">
              Your Store Items ({{ selectedOrder.vendor_items_count }})
            </h4>
            <span class="text-sm font-extrabold text-surface-950">
              Subtotal: {{ formatCurrency(selectedOrder.vendor_subtotal) }}
            </span>
          </div>

          <div
            v-for="item in selectedOrder.items"
            :key="item.id"
            class="p-4 rounded-2xl border border-surface-200 bg-white space-y-3"
          >
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="text-sm font-bold text-surface-900">{{ item.product_name }}</p>
                <p class="text-xs text-surface-500">
                  {{ item.quantity }} × {{ formatCurrency(item.unit_price) }} =
                  <strong class="text-surface-900">{{ formatCurrency(item.subtotal) }}</strong>
                </p>
                <p v-if="item.tracking_number" class="text-xs text-brand-700 font-semibold mt-1 flex items-center gap-1">
                  <Truck class="w-3.5 h-3.5" />
                  <span>{{ item.carrier || 'Carrier' }}: {{ item.tracking_number }}</span>
                </p>
                <p v-if="item.cancellation_reason" class="text-xs text-rose-600 mt-1">
                  Reason: {{ item.cancellation_reason }}
                </p>
              </div>

              <span
                class="px-2.5 py-1 rounded-full text-xs font-bold border capitalize"
                :class="badgeClass(item.fulfillment_status)"
              >
                {{ item.fulfillment_status }}
              </span>
            </div>

            <!-- Item Transition Actions -->
            <div
              v-if="allowedTransitions[item.fulfillment_status]?.length"
              class="pt-2 border-t border-surface-100 flex flex-wrap gap-2"
            >
              <button
                v-for="nextSt in allowedTransitions[item.fulfillment_status]"
                :key="nextSt"
                @click="triggerTransition(selectedOrder.id, item.id, nextSt)"
                class="px-3 py-1.5 rounded-xl text-xs font-bold border capitalize transition inline-flex items-center gap-1.5"
                :class="
                  nextSt === 'cancelled'
                    ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                    : nextSt === 'delivered'
                      ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-surface-900 border-surface-900 text-white hover:bg-brand-600 hover:border-brand-600'
                "
              >
                <CheckCircle2 v-if="nextSt === 'delivered'" class="w-3.5 h-3.5" />
                <Truck v-else-if="nextSt === 'shipped'" class="w-3.5 h-3.5" />
                <XCircle v-else-if="nextSt === 'cancelled'" class="w-3.5 h-3.5" />
                <span>Mark {{ nextSt }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>

    <!-- Ship / Cancel Metadata Modal -->
    <Modal
      :show="actionModalOpen"
      :title="actionConfig.nextStatus === 'shipped' ? 'Ship Order Item' : 'Cancel Order Item'"
      max-width="max-w-md"
      @close="actionModalOpen = false"
    >
      <div v-if="actionConfig.nextStatus === 'shipped'" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Carrier (optional)</label>
          <input
            v-model="actionConfig.carrier"
            type="text"
            placeholder="DHL Express, FedEx, GIGL..."
            class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm"
          />
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Tracking Number (optional)</label>
          <input
            v-model="actionConfig.tracking_number"
            type="text"
            placeholder="TRK-12345678"
            class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm font-mono"
          />
        </div>
      </div>

      <div v-else class="space-y-3">
        <p class="text-xs text-surface-600">
          Cancelling this item will automatically restore its reserved quantity back to your product stock.
        </p>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Cancellation Reason</label>
          <textarea
            v-model="actionConfig.cancellation_reason"
            rows="3"
            placeholder="Optional explanation for the customer..."
            class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm"
          ></textarea>
        </div>
      </div>

      <template #footer>
        <button
          @click="actionModalOpen = false"
          class="px-4 py-2 rounded-xl text-xs font-bold text-surface-600 hover:bg-surface-200"
        >
          Back
        </button>
        <button
          @click="submitActionModal"
          class="px-4 py-2 rounded-xl text-xs font-bold text-white"
          :class="actionConfig.nextStatus === 'cancelled' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-brand-600 hover:bg-brand-700'"
        >
          {{ actionConfig.nextStatus === 'shipped' ? 'Confirm Shipment' : 'Confirm Cancellation' }}
        </button>
      </template>
    </Modal>

    <!-- Dispatch via Peearns Modal -->
    <Modal :show="dispatchModalOpen" title="Dispatch Order via Peearns" max-width="max-w-lg" @close="dispatchModalOpen = false">
      <form id="dispatch-peearns-form" @submit.prevent="submitDispatchPeearns" class="space-y-4">
        <PeearnsLocationPicker
          v-model="dispatchForm.from_location_id"
          scope="vendor"
          label="Pickup Location (Store)"
          required
          @select-location="dispatchForm.from_location_name = $event?.label || ''"
        />
        <PeearnsLocationPicker
          v-model="dispatchForm.to_location_id"
          scope="vendor"
          label="Drop-off Location (Customer)"
          required
          @select-location="dispatchForm.to_location_name = $event?.label || ''"
        />
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Runner Budget (₦)</label>
          <input v-model.number="dispatchForm.service_amount" type="number" min="0" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Extra Note (optional)</label>
          <textarea v-model="dispatchForm.note" rows="2" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm"></textarea>
        </div>
      </form>
      <template #footer>
        <button @click="dispatchModalOpen = false" class="px-4 py-2 rounded-xl text-xs font-bold text-surface-600 hover:bg-surface-200">Cancel</button>
        <button type="submit" form="dispatch-peearns-form" :disabled="logisticsStore.actionLoading" class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white">
          {{ logisticsStore.actionLoading ? 'Dispatching...' : 'Book Peearns Pickup' }}
        </button>
      </template>
    </Modal>

    <ErrandDetailModal
      :show="errandModalOpen"
      :errand="activeErrand"
      scope="vendor"
      @close="errandModalOpen = false"
      @updated="activeErrand = $event"
    />
  </div>
</template>
