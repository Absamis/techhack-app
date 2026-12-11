<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import { useVendorPortalStore } from '@/stores/vendorPortal'
import RevenueChartCard from '@/components/vendor/RevenueChartCard.vue'
import Modal from '@/components/common/Modal.vue'
import {
  DollarSign,
  ShoppingBag,
  Package,
  Layers,
  RefreshCw,
  AlertTriangle,
  ArrowUpRight,
  Calendar,
} from 'lucide-vue-next'

const vendorAuth = useVendorAuthStore()
const vendorPortal = useVendorPortalStore()

const activePeriod = ref('30d')
const customDates = reactive({ start_date: '', end_date: '' })

const restockModalOpen = ref(false)
const restockTarget = ref(null)
const restockQuantity = ref(10)

const periods = [
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
  { key: '12m', label: '12M' },
  { key: 'all', label: 'All' },
  { key: 'custom', label: 'Custom' },
]

const overview = computed(() => vendorPortal.dashboard)
const summary = computed(() => overview.value?.summary || {})
const productsSummary = computed(() => overview.value?.products_summary || {})
const ordersByStatus = computed(() => overview.value?.orders_by_status || {})
const topProducts = computed(() => overview.value?.top_products || [])
const lowStockAlerts = computed(() => overview.value?.low_stock_alerts || [])
const recentOrders = computed(() => overview.value?.recent_orders || [])

const loadDashboard = async () => {
  const params = { period: activePeriod.value }
  if (activePeriod.value === 'custom') {
    if (!customDates.start_date || !customDates.end_date) return
    params.start_date = customDates.start_date
    params.end_date = customDates.end_date
  }
  await vendorPortal.fetchDashboard(params)
}

const selectPeriod = (key) => {
  activePeriod.value = key
  if (key !== 'custom') {
    loadDashboard()
  }
}

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val) || 0)

const statusBadgeClass = (status) => {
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

const totalOrdersInBreakdown = computed(() => {
  const vals = Object.values(ordersByStatus.value)
  const sum = vals.reduce((acc, n) => acc + (Number(n) || 0), 0)
  return sum > 0 ? sum : 1
})

const openQuickRestock = (item) => {
  restockTarget.value = item
  restockQuantity.value = Math.max(10, item.stock + 10)
  restockModalOpen.value = true
}

const submitQuickRestock = async () => {
  if (!restockTarget.value) return
  const res = await vendorPortal.updateProductStock(restockTarget.value.id, {
    stock: Number(restockQuantity.value),
  })
  if (res.success) {
    restockModalOpen.value = false
    loadDashboard()
  }
}

onMounted(() => {
  loadDashboard()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Top Welcome & Period Controls -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 class="text-xl sm:text-2xl font-extrabold text-surface-950 tracking-tight">
          Welcome back, {{ vendorAuth.vendor?.store_name || 'Seller' }}
        </h2>
        <p class="text-xs sm:text-sm text-surface-500 mt-0.5">
          Real-time store revenue, order fulfillment pipeline, and inventory health.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="inline-flex items-center bg-white border border-surface-200 rounded-xl p-1 shadow-sm">
          <button
            v-for="p in periods"
            :key="p.key"
            @click="selectPeriod(p.key)"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition"
            :class="
              activePeriod === p.key
                ? 'bg-slate-950 text-white shadow-sm'
                : 'text-surface-600 hover:text-surface-950 hover:bg-surface-100'
            "
          >
            {{ p.label }}
          </button>
        </div>

        <button
          @click="loadDashboard"
          :disabled="vendorPortal.dashboardLoading"
          class="p-2.5 rounded-xl bg-white border border-surface-200 text-surface-600 hover:text-surface-950 hover:bg-surface-50 shadow-sm transition"
          title="Refresh metrics"
        >
          <RefreshCw class="w-4 h-4" :class="vendorPortal.dashboardLoading ? 'animate-spin' : ''" />
        </button>
      </div>
    </div>

    <!-- Custom Date Picker Row -->
    <div
      v-if="activePeriod === 'custom'"
      class="bg-white rounded-2xl border border-surface-200 p-4 flex flex-wrap items-end gap-3 shadow-sm"
    >
      <div>
        <label class="block text-[11px] font-bold uppercase text-surface-500 mb-1">Start Date</label>
        <input
          v-model="customDates.start_date"
          type="date"
          class="px-3 py-2 rounded-xl border border-surface-200 text-xs font-semibold"
        />
      </div>
      <div>
        <label class="block text-[11px] font-bold uppercase text-surface-500 mb-1">End Date</label>
        <input
          v-model="customDates.end_date"
          type="date"
          class="px-3 py-2 rounded-xl border border-surface-200 text-xs font-semibold"
        />
      </div>
      <button
        @click="loadDashboard"
        class="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5"
      >
        <Calendar class="w-3.5 h-3.5" />
        <span>Apply Range</span>
      </button>
    </div>

    <!-- 4 KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div class="bg-white rounded-2xl border border-surface-200/80 p-5 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-surface-400">Period Revenue</span>
          <div class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-3 text-2xl font-extrabold text-surface-950 tabular-nums">
          {{ formatCurrency(summary.total_revenue) }}
        </div>
        <div class="mt-1.5 text-xs text-surface-500">
          All-time: <strong class="text-surface-800">{{ formatCurrency(summary.all_time_revenue) }}</strong>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-surface-200/80 p-5 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-surface-400">Vendor Orders</span>
          <div class="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <ShoppingBag class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-3 text-2xl font-extrabold text-surface-950 tabular-nums">
          {{ summary.total_orders ?? 0 }}
        </div>
        <div class="mt-1.5 text-xs text-surface-500">
          Pending fulfillment:
          <strong class="text-amber-600">{{ summary.pending_orders ?? 0 }}</strong>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-surface-200/80 p-5 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-surface-400">Units Sold</span>
          <div class="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Layers class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-3 text-2xl font-extrabold text-surface-950 tabular-nums">
          {{ summary.total_units_sold ?? 0 }}
        </div>
        <div class="mt-1.5 text-xs text-surface-500">
          Avg order value: <strong class="text-surface-800">{{ formatCurrency(summary.average_order_value) }}</strong>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-surface-200/80 p-5 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-surface-400">Catalog Health</span>
          <div class="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Package class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-3 text-2xl font-extrabold text-surface-950 tabular-nums">
          {{ productsSummary.active_products ?? 0 }}
          <span class="text-sm font-semibold text-surface-400">/ {{ productsSummary.total_products ?? 0 }} active</span>
        </div>
        <div class="mt-1.5 text-xs text-surface-500 flex items-center gap-3">
          <span>Low: <strong class="text-amber-600">{{ productsSummary.low_stock_products ?? 0 }}</strong></span>
          <span>Out: <strong class="text-rose-600">{{ productsSummary.out_of_stock_products ?? 0 }}</strong></span>
        </div>
      </div>
    </div>

    <!-- Chart + Status Pipeline -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div class="xl:col-span-8">
        <RevenueChartCard
          :data="overview?.revenue_chart || []"
          :loading="vendorPortal.dashboardLoading"
        />
      </div>

      <div class="xl:col-span-4 bg-white rounded-2xl border border-surface-200/80 shadow-soft p-5 sm:p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-extrabold text-surface-950">Fulfillment Breakdown</h3>
          <router-link to="/vendor/orders" class="text-xs font-bold text-brand-600 hover:text-brand-700">
            Manage →
          </router-link>
        </div>

        <div class="space-y-3">
          <div
            v-for="(count, statusKey) in ordersByStatus"
            :key="statusKey"
            class="space-y-1"
          >
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold capitalize text-surface-700">{{ statusKey }}</span>
              <span class="font-bold text-surface-900 tabular-nums">{{ count }}</span>
            </div>
            <div class="h-2 rounded-full bg-surface-100 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="statusKey === 'delivered' ? 'bg-emerald-500' : statusKey === 'cancelled' || statusKey === 'refunded' ? 'bg-rose-400' : 'bg-brand-500'"
                :style="{ width: `${Math.min(100, (count / totalOrdersInBreakdown) * 100)}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Top Products + Low Stock Alerts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Top Products -->
      <div class="bg-white rounded-2xl border border-surface-200/80 shadow-soft p-5 sm:p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-extrabold text-surface-950">Top Performing Products</h3>
          <router-link to="/vendor/products" class="text-xs font-bold text-brand-600 hover:text-brand-700">
            All Products →
          </router-link>
        </div>

        <div v-if="!topProducts.length" class="py-8 text-center text-xs text-surface-400">
          No product sales recorded in this period yet.
        </div>

        <div v-else class="divide-y divide-surface-100">
          <div
            v-for="(prod, idx) in topProducts"
            :key="`${prod.product_id}-${idx}`"
            class="py-3 flex items-center justify-between gap-3"
          >
            <div class="min-w-0">
              <p class="text-sm font-bold text-surface-900 truncate">{{ prod.name }}</p>
              <p class="text-xs text-surface-500">
                {{ prod.units_sold }} units sold · Stock: {{ prod.current_stock ?? 'N/A' }}
              </p>
            </div>
            <div class="text-sm font-extrabold text-emerald-600 tabular-nums">
              {{ formatCurrency(prod.revenue) }}
            </div>
          </div>
        </div>
      </div>

      <!-- Low Stock Alerts -->
      <div class="bg-white rounded-2xl border border-surface-200/80 shadow-soft p-5 sm:p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-extrabold text-surface-950 flex items-center gap-2">
            <AlertTriangle class="w-4 h-4 text-amber-500" />
            <span>Low Stock Alerts</span>
          </h3>
          <router-link
            to="/vendor/products?stock_status=low_stock"
            class="text-xs font-bold text-brand-600 hover:text-brand-700"
          >
            View Stock →
          </router-link>
        </div>

        <div v-if="!lowStockAlerts.length" class="py-8 text-center text-xs text-surface-400">
          Every active product has healthy inventory levels.
        </div>

        <div v-else class="divide-y divide-surface-100">
          <div
            v-for="item in lowStockAlerts"
            :key="item.id"
            class="py-3 flex items-center justify-between gap-3"
          >
            <div class="min-w-0">
              <p class="text-sm font-bold text-surface-900 truncate">{{ item.name }}</p>
              <p class="text-xs text-surface-500">
                {{ item.category || 'Uncategorized' }} · {{ formatCurrency(item.price) }}
              </p>
            </div>
            <div class="flex items-center gap-2.5 flex-shrink-0">
              <span
                class="px-2.5 py-1 rounded-full text-xs font-extrabold border"
                :class="item.stock <= 0 ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-700 border-amber-200'"
              >
                {{ item.stock }} left
              </span>
              <button
                @click="openQuickRestock(item)"
                class="px-3 py-1.5 rounded-xl bg-surface-900 hover:bg-brand-600 text-white text-xs font-bold transition"
              >
                Restock
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Orders Table -->
    <div class="bg-white rounded-2xl border border-surface-200/80 shadow-soft overflow-hidden">
      <div class="px-5 sm:px-6 py-4 border-b border-surface-100 flex items-center justify-between">
        <h3 class="text-sm font-extrabold text-surface-950">Recent Orders</h3>
        <router-link
          to="/vendor/orders"
          class="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
        >
          <span>View All Orders</span>
          <ArrowUpRight class="w-3.5 h-3.5" />
        </router-link>
      </div>

      <div v-if="!recentOrders.length" class="p-8 text-center text-xs text-surface-400">
        No orders have been placed for your store yet.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-50 text-[11px] font-bold uppercase tracking-wider text-surface-500">
            <tr>
              <th class="px-6 py-3">Order</th>
              <th class="px-6 py-3">Customer</th>
              <th class="px-6 py-3">Items</th>
              <th class="px-6 py-3">Subtotal</th>
              <th class="px-6 py-3">Payment</th>
              <th class="px-6 py-3">Fulfillment</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-100 text-sm">
            <tr
              v-for="order in recentOrders"
              :key="order.order_id"
              class="hover:bg-surface-50/80 transition"
            >
              <td class="px-6 py-3.5 font-bold text-surface-900">
                <router-link :to="`/vendor/orders?search=${order.order_number}`" class="hover:text-brand-600">
                  {{ order.order_number }}
                </router-link>
              </td>
              <td class="px-6 py-3.5 text-surface-700">{{ order.customer_name }}</td>
              <td class="px-6 py-3.5 text-surface-600 tabular-nums">{{ order.items_count }}</td>
              <td class="px-6 py-3.5 font-bold text-surface-900 tabular-nums">
                {{ formatCurrency(order.vendor_subtotal) }}
              </td>
              <td class="px-6 py-3.5">
                <span
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize"
                  :class="statusBadgeClass(order.payment_status)"
                >
                  {{ order.payment_status }}
                </span>
              </td>
              <td class="px-6 py-3.5">
                <span
                  v-for="st in order.fulfillment_statuses"
                  :key="st"
                  class="inline-block mr-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize"
                  :class="statusBadgeClass(st)"
                >
                  {{ st }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Quick Restock Modal -->
    <Modal :show="restockModalOpen" title="Quick Stock Update" max-width="max-w-sm" @close="restockModalOpen = false">
      <div class="space-y-4">
        <p class="text-sm text-surface-600">
          Set new stock quantity for <strong class="text-surface-900">{{ restockTarget?.name }}</strong>.
        </p>
        <div>
          <label class="block text-xs font-bold uppercase text-surface-500 mb-1">Stock Quantity</label>
          <input
            v-model.number="restockQuantity"
            type="number"
            min="0"
            class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
        </div>
      </div>
      <template #footer>
        <button
          @click="restockModalOpen = false"
          class="px-4 py-2 rounded-xl text-xs font-bold text-surface-600 hover:bg-surface-200 transition"
        >
          Cancel
        </button>
        <button
          @click="submitQuickRestock"
          class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white transition"
        >
          Save Stock
        </button>
      </template>
    </Modal>
  </div>
</template>
