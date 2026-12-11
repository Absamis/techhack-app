<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVendorPortalStore } from '@/stores/vendorPortal'
import Modal from '@/components/common/Modal.vue'
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Package,
  Boxes,
  ChevronLeft,
  ChevronRight,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const vendorPortal = useVendorPortalStore()

const filters = reactive({
  search: typeof route.query.search === 'string' ? route.query.search : '',
  stock_status: typeof route.query.stock_status === 'string' ? route.query.stock_status : '',
  is_active: typeof route.query.is_active === 'string' ? route.query.is_active : '',
  sort_by: 'created_at',
  sort_order: 'desc',
  page: 1,
})

const productModalOpen = ref(false)
const editingProduct = ref(null)
const formErrors = ref({})
const savingProduct = ref(false)

const productForm = reactive({
  name: '',
  slug: '',
  sku: '',
  category: '',
  price: '',
  compare_at_price: '',
  stock: 0,
  image_url: '',
  images_text: '',
  description: '',
  is_active: true,
})

const stockModalOpen = ref(false)
const stockTarget = ref(null)
const stockMode = ref('set')
const stockValue = ref(0)

const deleteModalOpen = ref(false)
const deleteTarget = ref(null)

const loadProducts = async () => {
  const params = {
    page: filters.page,
    sort_by: filters.sort_by,
    sort_order: filters.sort_order,
  }
  if (filters.search.trim()) params.search = filters.search.trim()
  if (filters.stock_status) params.stock_status = filters.stock_status
  if (filters.is_active !== '') params.is_active = filters.is_active
  await vendorPortal.fetchProducts(params)
}

const openCreateModal = () => {
  editingProduct.value = null
  formErrors.value = {}
  Object.assign(productForm, {
    name: '',
    slug: '',
    sku: '',
    category: '',
    price: '',
    compare_at_price: '',
    stock: 0,
    image_url: '',
    images_text: '',
    description: '',
    is_active: true,
  })
  productModalOpen.value = true
}

const openEditModal = (product) => {
  editingProduct.value = product
  formErrors.value = {}
  Object.assign(productForm, {
    name: product.name || '',
    slug: product.slug || '',
    sku: product.sku || '',
    category: product.category || '',
    price: product.price ?? '',
    compare_at_price: product.compare_at_price ?? '',
    stock: product.stock ?? 0,
    image_url: product.image_url || '',
    images_text: Array.isArray(product.images) ? product.images.join('\n') : '',
    description: product.description || '',
    is_active: Boolean(product.is_active),
  })
  productModalOpen.value = true
}

const submitProductForm = async () => {
  savingProduct.value = true
  formErrors.value = {}

  const images = productForm.images_text
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)

  const payload = {
    name: productForm.name,
    slug: productForm.slug || null,
    sku: productForm.sku || null,
    category: productForm.category || null,
    price: Number(productForm.price),
    compare_at_price: productForm.compare_at_price !== '' && productForm.compare_at_price !== null
      ? Number(productForm.compare_at_price)
      : null,
    stock: Number(productForm.stock),
    image_url: productForm.image_url || null,
    images,
    description: productForm.description || null,
    is_active: Boolean(productForm.is_active),
  }

  const res = editingProduct.value
    ? await vendorPortal.updateProduct(editingProduct.value.id, payload)
    : await vendorPortal.createProduct(payload)

  savingProduct.value = false

  if (res.success) {
    productModalOpen.value = false
    await loadProducts()
    vendorPortal.fetchDashboard({ period: '30d' })
  } else if (res.errors) {
    formErrors.value = res.errors
  }
}

const openStockModal = (product) => {
  stockTarget.value = product
  stockMode.value = 'set'
  stockValue.value = product.stock
  stockModalOpen.value = true
}

const submitStockUpdate = async () => {
  if (!stockTarget.value) return
  const payload =
    stockMode.value === 'set'
      ? { stock: Number(stockValue.value) }
      : { adjustment: Number(stockValue.value) }

  const res = await vendorPortal.updateProductStock(stockTarget.value.id, payload)
  if (res.success) {
    stockModalOpen.value = false
    vendorPortal.fetchDashboard({ period: '30d' })
  }
}

const confirmDelete = (product) => {
  deleteTarget.value = product
  deleteModalOpen.value = true
}

const executeDelete = async () => {
  if (!deleteTarget.value) return
  const res = await vendorPortal.deleteProduct(deleteTarget.value.id)
  if (res.success) {
    deleteModalOpen.value = false
    vendorPortal.fetchDashboard({ period: '30d' })
  }
}

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val) || 0)

watch(
  () => route.query,
  (q) => {
    if (typeof q.search === 'string') filters.search = q.search
    if (typeof q.stock_status === 'string') filters.stock_status = q.stock_status
    if (q.action === 'new') {
      openCreateModal()
      router.replace({ path: '/vendor/products', query: {} })
    } else {
      loadProducts()
    }
  }
)

onMounted(() => {
  if (route.query.action === 'new') {
    openCreateModal()
    router.replace({ path: '/vendor/products', query: {} })
  }
  loadProducts()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 class="text-xl sm:text-2xl font-extrabold text-surface-950 tracking-tight">
          Product Catalog
        </h2>
        <p class="text-xs sm:text-sm text-surface-500 mt-0.5">
          Manage pricing, SKUs, stock quantities, and storefront visibility.
        </p>
      </div>

      <button
        @click="openCreateModal"
        class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-600/20 transition"
      >
        <Plus class="w-4 h-4" />
        <span>Add Product</span>
      </button>
    </div>

    <!-- Filter Bar -->
    <div class="bg-white rounded-2xl border border-surface-200/80 p-4 shadow-soft grid grid-cols-1 md:grid-cols-12 gap-3">
      <form @submit.prevent="filters.page = 1; loadProducts()" class="md:col-span-5 relative">
        <Search class="w-4 h-4 text-surface-400 absolute left-3.5 top-3" />
        <input
          v-model="filters.search"
          type="text"
          placeholder="Search product name, description, or SKU..."
          class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
        />
      </form>

      <div class="md:col-span-3">
        <select
          v-model="filters.stock_status"
          @change="filters.page = 1; loadProducts()"
          class="w-full px-3 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs font-semibold text-surface-700 focus:outline-none"
        >
          <option value="">All Stock Levels</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock (≤ 5)</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      <div class="md:col-span-2">
        <select
          v-model="filters.is_active"
          @change="filters.page = 1; loadProducts()"
          class="w-full px-3 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs font-semibold text-surface-700 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="1">Active Only</option>
          <option value="0">Draft / Hidden</option>
        </select>
      </div>

      <div class="md:col-span-2">
        <select
          v-model="filters.sort_by"
          @change="filters.page = 1; loadProducts()"
          class="w-full px-3 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs font-semibold text-surface-700 focus:outline-none"
        >
          <option value="created_at">Newest First</option>
          <option value="name">Name</option>
          <option value="price">Price</option>
          <option value="stock">Stock</option>
        </select>
      </div>
    </div>

    <!-- Product Table Card -->
    <div class="bg-white rounded-2xl border border-surface-200/80 shadow-soft overflow-hidden">
      <div v-if="vendorPortal.productsLoading" class="p-10 text-center text-xs text-surface-400">
        Loading your product catalog...
      </div>

      <div
        v-else-if="!vendorPortal.products.length"
        class="p-12 text-center space-y-3"
      >
        <div class="w-14 h-14 rounded-2xl bg-surface-100 text-surface-400 flex items-center justify-center mx-auto">
          <Package class="w-7 h-7" />
        </div>
        <h3 class="text-base font-bold text-surface-900">No products match your filters</h3>
        <p class="text-xs text-surface-500 max-w-sm mx-auto">
          Add a new product to your catalog or clear your active search filters.
        </p>
        <button
          @click="openCreateModal"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold"
        >
          <Plus class="w-4 h-4" />
          <span>Create Product</span>
        </button>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-50 text-[11px] font-bold uppercase tracking-wider text-surface-500">
            <tr>
              <th class="px-6 py-3.5">Product</th>
              <th class="px-4 py-3.5">SKU / Category</th>
              <th class="px-4 py-3.5">Price</th>
              <th class="px-4 py-3.5">Stock</th>
              <th class="px-4 py-3.5">Visibility</th>
              <th class="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-100 text-sm">
            <tr
              v-for="product in vendorPortal.products"
              :key="product.id"
              class="hover:bg-surface-50/70 transition"
            >
              <td class="px-6 py-4">
                <div class="flex items-center gap-3.5">
                  <img
                    v-if="product.image_url"
                    :src="product.image_url"
                    :alt="product.name"
                    class="w-11 h-11 rounded-xl object-cover bg-surface-100 border border-surface-200 flex-shrink-0"
                  />
                  <div
                    v-else
                    class="w-11 h-11 rounded-xl bg-surface-100 text-surface-400 flex items-center justify-center flex-shrink-0"
                  >
                    <Package class="w-5 h-5" />
                  </div>
                  <div class="min-w-0">
                    <p class="font-bold text-surface-900 truncate max-w-[230px]">{{ product.name }}</p>
                    <p class="text-xs text-surface-400 truncate max-w-[230px]">/{{ product.slug }}</p>
                  </div>
                </div>
              </td>

              <td class="px-4 py-4">
                <div class="space-y-1">
                  <span
                    v-if="product.sku"
                    class="inline-block px-2 py-0.5 rounded-md bg-surface-100 text-surface-700 font-mono text-[11px] font-bold"
                  >
                    {{ product.sku }}
                  </span>
                  <p class="text-xs text-surface-500">{{ product.category || 'Uncategorized' }}</p>
                </div>
              </td>

              <td class="px-4 py-4 tabular-nums">
                <p class="font-bold text-surface-950">{{ formatCurrency(product.price) }}</p>
                <p
                  v-if="product.compare_at_price"
                  class="text-xs text-surface-400 line-through"
                >
                  {{ formatCurrency(product.compare_at_price) }}
                </p>
              </td>

              <td class="px-4 py-4">
                <button
                  @click="openStockModal(product)"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold border transition hover:scale-105"
                  :class="
                    product.stock <= 0
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : product.stock <= 5
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  "
                  title="Click to adjust stock"
                >
                  <Boxes class="w-3.5 h-3.5" />
                  <span>{{ product.stock }}</span>
                </button>
              </td>

              <td class="px-4 py-4">
                <button
                  @click="vendorPortal.toggleProductStatus(product.id)"
                  class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-bold border transition"
                  :class="
                    product.is_active
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-surface-100 text-surface-600 border-surface-200 hover:bg-surface-200'
                  "
                >
                  <span
                    class="w-1.5 h-1.5 rounded-full"
                    :class="product.is_active ? 'bg-emerald-500' : 'bg-surface-400'"
                  ></span>
                  <span>{{ product.is_active ? 'Active' : 'Hidden' }}</span>
                </button>
              </td>

              <td class="px-6 py-4 text-right">
                <div class="inline-flex items-center gap-1.5">
                  <button
                    @click="openEditModal(product)"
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

      <!-- Pagination -->
      <div
        v-if="vendorPortal.productsMeta.last_page > 1"
        class="px-6 py-4 border-t border-surface-100 flex items-center justify-between text-xs text-surface-500"
      >
        <span>
          Page <strong>{{ vendorPortal.productsMeta.current_page }}</strong> of
          <strong>{{ vendorPortal.productsMeta.last_page }}</strong>
          ({{ vendorPortal.productsMeta.total }} total)
        </span>
        <div class="flex items-center gap-2">
          <button
            :disabled="filters.page <= 1"
            @click="filters.page--; loadProducts()"
            class="p-2 rounded-xl border border-surface-200 disabled:opacity-40 hover:bg-surface-50"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <button
            :disabled="filters.page >= vendorPortal.productsMeta.last_page"
            @click="filters.page++; loadProducts()"
            class="p-2 rounded-xl border border-surface-200 disabled:opacity-40 hover:bg-surface-50"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Create / Edit Product Modal -->
    <Modal
      :show="productModalOpen"
      :title="editingProduct ? 'Edit Product' : 'Add New Product'"
      max-width="max-w-2xl"
      @close="productModalOpen = false"
    >
      <form id="vendor-product-form" @submit.prevent="submitProductForm" class="space-y-4">
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-surface-700 mb-1">Product Name *</label>
            <input
              v-model="productForm.name"
              type="text"
              required
              placeholder="Wireless Noise-Canceling Headphones"
              class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
            <p v-if="formErrors.name" class="text-xs text-rose-600 mt-1">{{ formErrors.name[0] }}</p>
          </div>

          <div>
            <label class="block text-xs font-bold text-surface-700 mb-1">SKU (unique to store)</label>
            <input
              v-model="productForm.sku"
              type="text"
              placeholder="AUDIO-WH-01"
              class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
            <p v-if="formErrors.sku" class="text-xs text-rose-600 mt-1">{{ formErrors.sku[0] }}</p>
          </div>
        </div>

        <div class="grid sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-bold text-surface-700 mb-1">Price ($) *</label>
            <input
              v-model="productForm.price"
              type="number"
              step="0.01"
              min="0"
              required
              class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
            <p v-if="formErrors.price" class="text-xs text-rose-600 mt-1">{{ formErrors.price[0] }}</p>
          </div>

          <div>
            <label class="block text-xs font-bold text-surface-700 mb-1">Compare-at Price ($)</label>
            <input
              v-model="productForm.compare_at_price"
              type="number"
              step="0.01"
              min="0"
              placeholder="Optional"
              class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
            <p v-if="formErrors.compare_at_price" class="text-xs text-rose-600 mt-1">{{ formErrors.compare_at_price[0] }}</p>
          </div>

          <div>
            <label class="block text-xs font-bold text-surface-700 mb-1">Stock Quantity</label>
            <input
              v-model.number="productForm.stock"
              type="number"
              min="0"
              class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
        </div>

        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-surface-700 mb-1">Category</label>
            <input
              v-model="productForm.category"
              type="text"
              placeholder="Electronics"
              class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-surface-700 mb-1">Custom Slug (optional)</label>
            <input
              v-model="productForm.slug"
              type="text"
              placeholder="auto-generated-from-name"
              class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
            <p v-if="formErrors.slug" class="text-xs text-rose-600 mt-1">{{ formErrors.slug[0] }}</p>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Primary Image URL</label>
          <input
            v-model="productForm.image_url"
            type="url"
            placeholder="https://..."
            class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Gallery Image URLs (one per line)</label>
          <textarea
            v-model="productForm.images_text"
            rows="2"
            placeholder="https://example.com/gallery-1.jpg"
            class="w-full px-3.5 py-2 rounded-xl border border-surface-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          ></textarea>
        </div>

        <div>
          <label class="block text-xs font-bold text-surface-700 mb-1">Description</label>
          <textarea
            v-model="productForm.description"
            rows="3"
            placeholder="Describe key specs, materials, and warranty..."
            class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          ></textarea>
        </div>

        <label class="inline-flex items-center gap-2.5 cursor-pointer pt-1">
          <input
            v-model="productForm.is_active"
            type="checkbox"
            class="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
          />
          <span class="text-xs font-bold text-surface-700">Publish immediately to storefront</span>
        </label>
      </form>

      <template #footer>
        <button
          type="button"
          @click="productModalOpen = false"
          class="px-4 py-2 rounded-xl text-xs font-bold text-surface-600 hover:bg-surface-200 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          form="vendor-product-form"
          :disabled="savingProduct"
          class="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white transition"
        >
          {{ savingProduct ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product' }}
        </button>
      </template>
    </Modal>

    <!-- Stock Adjust Modal -->
    <Modal :show="stockModalOpen" title="Update Inventory Stock" max-width="max-w-sm" @close="stockModalOpen = false">
      <div class="space-y-4">
        <p class="text-xs text-surface-600">
          Product: <strong class="text-surface-900">{{ stockTarget?.name }}</strong> (Current: {{ stockTarget?.stock }})
        </p>

        <div class="grid grid-cols-2 gap-2 p-1 bg-surface-100 rounded-xl">
          <button
            @click="stockMode = 'set'; stockValue = stockTarget?.stock ?? 0"
            class="py-1.5 rounded-lg text-xs font-bold transition"
            :class="stockMode === 'set' ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-500'"
          >
            Set Exact
          </button>
          <button
            @click="stockMode = 'adjust'; stockValue = 5"
            class="py-1.5 rounded-lg text-xs font-bold transition"
            :class="stockMode === 'adjust' ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-500'"
          >
            Adjust (+/-)
          </button>
        </div>

        <div>
          <label class="block text-xs font-bold text-surface-600 mb-1">
            {{ stockMode === 'set' ? 'New Stock Total' : 'Adjustment Delta (e.g. 10 or -2)' }}
          </label>
          <input
            v-model.number="stockValue"
            type="number"
            :min="stockMode === 'set' ? 0 : undefined"
            class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 text-sm font-bold"
          />
        </div>
      </div>

      <template #footer>
        <button
          @click="stockModalOpen = false"
          class="px-4 py-2 rounded-xl text-xs font-bold text-surface-600 hover:bg-surface-200"
        >
          Cancel
        </button>
        <button
          @click="submitStockUpdate"
          class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white"
        >
          Update Stock
        </button>
      </template>
    </Modal>

    <!-- Delete Confirmation Modal -->
    <Modal :show="deleteModalOpen" title="Delete Product" max-width="max-w-sm" @close="deleteModalOpen = false">
      <p class="text-sm text-surface-600">
        Permanently delete <strong class="text-surface-900">{{ deleteTarget?.name }}</strong>? Existing order history will keep item snapshots.
      </p>
      <template #footer>
        <button
          @click="deleteModalOpen = false"
          class="px-4 py-2 rounded-xl text-xs font-bold text-surface-600 hover:bg-surface-200"
        >
          Cancel
        </button>
        <button
          @click="executeDelete"
          class="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
        >
          Delete Product
        </button>
      </template>
    </Modal>
  </div>
</template>
