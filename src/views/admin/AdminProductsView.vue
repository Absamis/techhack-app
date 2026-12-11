<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAdminPortalStore } from '@/stores/adminPortal'
import Modal from '@/components/common/Modal.vue'
import {
  Search,
  Package,
  Edit3,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-vue-next'

const route = useRoute()
const adminPortal = useAdminPortalStore()

const filters = reactive({
  search: typeof route.query.search === 'string' ? route.query.search : '',
  is_active: '',
  stock_status: '',
  page: 1,
})

const editModalOpen = ref(false)
const editingProduct = ref(null)
const editForm = reactive({
  name: '',
  price: 0,
  stock: 0,
  category: '',
  is_active: true,
})

const deleteModalOpen = ref(false)
const deleteTarget = ref(null)

const loadProducts = async () => {
  const params = { page: filters.page }
  if (filters.search.trim()) params.search = filters.search.trim()
  if (filters.is_active !== '') params.is_active = filters.is_active
  if (filters.stock_status) params.stock_status = filters.stock_status
  await adminPortal.fetchProducts(params)
}

const openEdit = (product) => {
  editingProduct.value = product
  Object.assign(editForm, {
    name: product.name || '',
    price: product.price ?? 0,
    stock: product.stock ?? 0,
    category: product.category || '',
    is_active: Boolean(product.is_active),
  })
  editModalOpen.value = true
}

const submitEdit = async () => {
  if (!editingProduct.value) return
  const res = await adminPortal.updateProduct(editingProduct.value.id, {
    name: editForm.name,
    price: Number(editForm.price),
    stock: Number(editForm.stock),
    category: editForm.category || null,
    is_active: Boolean(editForm.is_active),
  })
  if (res.success) {
    editModalOpen.value = false
    adminPortal.fetchDashboard()
  }
}

const confirmDelete = (product) => {
  deleteTarget.value = product
  deleteModalOpen.value = true
}

const executeDelete = async () => {
  if (!deleteTarget.value) return
  const res = await adminPortal.deleteProduct(deleteTarget.value.id)
  if (res.success) {
    deleteModalOpen.value = false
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
      loadProducts()
    }
  }
)

onMounted(() => {
  loadProducts()
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl sm:text-2xl font-extrabold text-surface-950 tracking-tight">Product Moderation</h2>
      <p class="text-xs sm:text-sm text-surface-500 mt-0.5">
        Inspect, moderate, hide, or remove products across all marketplace vendors.
      </p>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-2xl border border-surface-200/80 p-4 shadow-soft grid sm:grid-cols-12 gap-3">
      <form @submit.prevent="filters.page = 1; loadProducts()" class="sm:col-span-6 relative">
        <Search class="w-4 h-4 text-surface-400 absolute left-3.5 top-3" />
        <input
          v-model="filters.search"
          type="text"
          placeholder="Search product name, SKU, or description..."
          class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
        />
      </form>

      <div class="sm:col-span-3">
        <select
          v-model="filters.stock_status"
          @change="filters.page = 1; loadProducts()"
          class="w-full px-3 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs font-semibold"
        >
          <option value="">All Stock</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      <div class="sm:col-span-3">
        <select
          v-model="filters.is_active"
          @change="filters.page = 1; loadProducts()"
          class="w-full px-3 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs font-semibold"
        >
          <option value="">All Visibility</option>
          <option value="1">Active Only</option>
          <option value="0">Hidden Only</option>
        </select>
      </div>
    </div>

    <div class="bg-white rounded-2xl border border-surface-200/80 shadow-soft overflow-hidden">
      <div v-if="adminPortal.productsLoading" class="p-10 text-center text-xs text-surface-400">
        Loading marketplace catalog...
      </div>

      <div v-else-if="!adminPortal.products.length" class="p-12 text-center space-y-2">
        <Package class="w-8 h-8 text-surface-300 mx-auto" />
        <p class="text-sm font-bold text-surface-800">No products found</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-50 text-[11px] font-bold uppercase tracking-wider text-surface-500">
            <tr>
              <th class="px-6 py-3.5">Product</th>
              <th class="px-4 py-3.5">Vendor</th>
              <th class="px-4 py-3.5">Price</th>
              <th class="px-4 py-3.5">Stock</th>
              <th class="px-4 py-3.5">Status</th>
              <th class="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-100 text-sm">
            <tr
              v-for="product in adminPortal.products"
              :key="product.id"
              class="hover:bg-surface-50/70 transition"
            >
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <img
                    v-if="product.image_url"
                    :src="product.image_url"
                    :alt="product.name"
                    class="w-10 h-10 rounded-xl object-cover bg-surface-100 border border-surface-200 flex-shrink-0"
                  />
                  <div v-else class="w-10 h-10 rounded-xl bg-surface-100 text-surface-400 flex items-center justify-center flex-shrink-0">
                    <Package class="w-4 h-4" />
                  </div>
                  <div class="min-w-0">
                    <p class="font-bold text-surface-900 truncate max-w-[210px]">{{ product.name }}</p>
                    <p class="text-xs text-surface-400">{{ product.category || 'Uncategorized' }}</p>
                  </div>
                </div>
              </td>
              <td class="px-4 py-4 text-xs font-semibold text-surface-700">
                {{ product.vendor?.store_name || 'Direct / Legacy' }}
              </td>
              <td class="px-4 py-4 font-bold text-surface-950 tabular-nums">
                {{ formatCurrency(product.price) }}
              </td>
              <td class="px-4 py-4 text-xs font-bold tabular-nums">{{ product.stock }}</td>
              <td class="px-4 py-4">
                <button
                  @click="adminPortal.toggleProductStatus(product.id)"
                  class="px-2.5 py-1 rounded-full text-xs font-bold border transition"
                  :class="
                    product.is_active
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-surface-100 text-surface-600 border-surface-200'
                  "
                >
                  {{ product.is_active ? 'Active' : 'Hidden' }}
                </button>
              </td>
              <td class="px-6 py-4 text-right">
                <div class="inline-flex items-center gap-1.5">
                  <button
                    @click="openEdit(product)"
                    class="p-2 rounded-xl text-surface-500 hover:text-brand-600 hover:bg-brand-50 transition"
                    title="Edit product"
                  >
                    <Edit3 class="w-4 h-4" />
                  </button>
                  <button
                    @click="confirmDelete(product)"
                    class="p-2 rounded-xl text-surface-500 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Delete product"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="adminPortal.productsMeta.last_page > 1"
        class="px-6 py-4 border-t border-surface-100 flex items-center justify-between text-xs text-surface-500"
      >
        <span>
          Page <strong>{{ adminPortal.productsMeta.current_page }}</strong> of
          <strong>{{ adminPortal.productsMeta.last_page }}</strong>
        </span>
        <div class="flex gap-2">
          <button
            :disabled="filters.page <= 1"
            @click="filters.page--; loadProducts()"
            class="p-2 rounded-xl border border-surface-200 disabled:opacity-40"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <button
            :disabled="filters.page >= adminPortal.productsMeta.last_page"
            @click="filters.page++; loadProducts()"
            class="p-2 rounded-xl border border-surface-200 disabled:opacity-40"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <Modal :show="editModalOpen" title="Moderate Product" max-width="max-w-lg" @close="editModalOpen = false">
      <div class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Product Name</label>
          <input v-model="editForm.name" type="text" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-surface-700 mb-1">Price ($)</label>
            <input v-model.number="editForm.price" type="number" step="0.01" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold text-surface-700 mb-1">Stock</label>
            <input v-model.number="editForm.stock" type="number" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Category</label>
          <input v-model="editForm.category" type="text" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm" />
        </div>
        <label class="inline-flex items-center gap-2 text-xs font-bold text-surface-700">
          <input v-model="editForm.is_active" type="checkbox" class="rounded text-brand-600" />
          <span>Visible on Storefront</span>
        </label>
      </div>
      <template #footer>
        <button @click="editModalOpen = false" class="px-4 py-2 rounded-xl text-xs font-bold text-surface-600 hover:bg-surface-200">
          Cancel
        </button>
        <button @click="submitEdit" class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white">
          Save Changes
        </button>
      </template>
    </Modal>

    <Modal :show="deleteModalOpen" title="Delete Product" max-width="max-w-sm" @close="deleteModalOpen = false">
      <p class="text-sm text-surface-600">
        Remove <strong class="text-surface-900">{{ deleteTarget?.name }}</strong> from the platform?
      </p>
      <template #footer>
        <button @click="deleteModalOpen = false" class="px-4 py-2 rounded-xl text-xs font-bold text-surface-600 hover:bg-surface-200">
          Cancel
        </button>
        <button @click="executeDelete" class="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white">
          Delete
        </button>
      </template>
    </Modal>
  </div>
</template>
