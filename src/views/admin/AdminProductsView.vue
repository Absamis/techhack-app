<script setup>
import { ref, onMounted, computed } from 'vue'
import { useProductStore } from '@/stores/products'
import { useAuthStore } from '@/stores/auth'
import Modal from '@/components/common/Modal.vue'
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Package,
  CheckCircle2,
  AlertTriangle,
  DollarSign,
  Layers,
  Sparkles,
  ExternalLink,
  RotateCcw,
} from 'lucide-vue-next'

const productStore = useProductStore()
const authStore = useAuthStore()

// State
const searchQuery = ref('')
const selectedCategory = ref('')
const isModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const editingProduct = ref(null)
const deletingProduct = ref(null)

// Form state
const form = ref({
  name: '',
  slug: '',
  category: 'Electronics',
  price: '',
  stock: 10,
  image_url: '',
  description: '',
  is_active: true,
})

const formErrors = ref({})

// KPI Computations
const totalProducts = computed(() => productStore.userProducts.length)
const activeProductsCount = computed(() => productStore.userProducts.filter((p) => p.is_active).length)
const lowStockCount = computed(() => productStore.userProducts.filter((p) => p.stock > 0 && p.stock <= 5).length)
const totalInventoryValue = computed(() => {
  return productStore.userProducts.reduce((acc, p) => acc + parseFloat(p.price || 0) * (p.stock || 0), 0)
})

// Filtered admin products (User's own products)
const filteredAdminProducts = computed(() => {
  return productStore.userProducts.filter((p) => {
    const matchesSearch =
      !searchQuery.value ||
      p.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.value.toLowerCase()))
    const matchesCategory = !selectedCategory.value || p.category === selectedCategory.value
    return matchesSearch && matchesCategory
  })
})

const openCreateModal = () => {
  editingProduct.value = null
  form.value = {
    name: '',
    slug: '',
    category: 'Electronics',
    price: '',
    stock: 20,
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
    description: '',
    is_active: true,
  }
  formErrors.value = {}
  isModalOpen.value = true
}

const openEditModal = (product) => {
  editingProduct.value = product
  form.value = {
    name: product.name,
    slug: product.slug,
    category: product.category || 'Electronics',
    price: product.price,
    stock: product.stock,
    image_url: product.image_url || '',
    description: product.description || '',
    is_active: Boolean(product.is_active),
  }
  formErrors.value = {}
  isModalOpen.value = true
}

const handleSaveProduct = async () => {
  formErrors.value = {}

  const payload = {
    name: form.value.name,
    slug: form.value.slug || undefined,
    category: form.value.category,
    price: parseFloat(form.value.price),
    stock: parseInt(form.value.stock, 10),
    image_url: form.value.image_url || undefined,
    description: form.value.description,
    is_active: Boolean(form.value.is_active),
  }

  let result
  if (editingProduct.value) {
    result = await productStore.updateProduct(editingProduct.value.id, payload)
  } else {
    result = await productStore.createProduct(payload)
  }

  if (result.success) {
    isModalOpen.value = false
  } else if (result.details) {
    formErrors.value = result.details
  }
}

const confirmDelete = (product) => {
  deletingProduct.value = product
  isDeleteModalOpen.value = true
}

const handleDelete = async () => {
  if (!deletingProduct.value) return
  await productStore.deleteProduct(deletingProduct.value.id)
  isDeleteModalOpen.value = false
  deletingProduct.value = null
}

const handleToggleStatus = async (product) => {
  await productStore.toggleProductStatus(product)
}

onMounted(async () => {
  // Fetch only authenticated merchant's products
  await productStore.fetchUserProducts({ per_page: 100 })
})
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
    <!-- Top Bar -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 pb-6">
      <div>
        <div class="flex items-center gap-2">
          <span class="text-xs uppercase font-extrabold tracking-wider text-brand-600 bg-brand-50 px-2.5 py-1 rounded-lg">
            Merchant Portal
          </span>
          <span class="text-xs text-surface-400">Authenticated via Laravel Sanctum</span>
        </div>
        <h1 class="text-3xl font-black text-surface-950 tracking-tight mt-1">Product Inventory</h1>
      </div>

      <div class="flex items-center gap-2">
        <router-link
          to="/admin/upload"
          class="inline-flex items-center gap-2 px-5 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-brand-500/25"
        >
          <Plus class="w-4 h-4" />
          <span>Upload Product</span>
        </router-link>
      </div>
    </div>

    <!-- KPI Metric Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="bg-white rounded-2xl p-5 border border-surface-200 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-surface-500 uppercase tracking-wider">Total Products</span>
          <div class="p-2.5 bg-brand-50 text-brand-600 rounded-xl">
            <Package class="w-5 h-5" />
          </div>
        </div>
        <p class="text-2xl font-black text-surface-950 mt-3 font-sans">{{ totalProducts }}</p>
        <p class="text-[11px] text-surface-400 mt-1">Total items in database</p>
      </div>

      <div class="bg-white rounded-2xl p-5 border border-surface-200 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-surface-500 uppercase tracking-wider">Active Listings</span>
          <div class="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 class="w-5 h-5" />
          </div>
        </div>
        <p class="text-2xl font-black text-surface-950 mt-3 font-sans">{{ activeProductsCount }}</p>
        <p class="text-[11px] text-emerald-600 font-semibold mt-1">Live in customer storefront</p>
      </div>

      <div class="bg-white rounded-2xl p-5 border border-surface-200 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-surface-500 uppercase tracking-wider">Low Stock Watch</span>
          <div class="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
            <AlertTriangle class="w-5 h-5" />
          </div>
        </div>
        <p class="text-2xl font-black text-surface-950 mt-3 font-sans">{{ lowStockCount }}</p>
        <p class="text-[11px] text-amber-600 font-semibold mt-1">Needs reordering (≤ 5 units)</p>
      </div>

      <div class="bg-white rounded-2xl p-5 border border-surface-200 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-surface-500 uppercase tracking-wider">Inventory Value</span>
          <div class="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <DollarSign class="w-5 h-5" />
          </div>
        </div>
        <p class="text-2xl font-black text-surface-950 mt-3 font-sans">${{ totalInventoryValue.toFixed(2) }}</p>
        <p class="text-[11px] text-surface-400 mt-1">Asset valuation</p>
      </div>
    </div>

    <!-- Filter & Search Controls -->
    <div class="bg-white rounded-2xl p-4 border border-surface-200 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-4">
      <div class="relative flex-1 w-full sm:max-w-md">
        <input
          type="text"
          v-model="searchQuery"
          placeholder="Filter table by title or description..."
          class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
        />
        <Search class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
      </div>

      <div class="flex items-center gap-3 w-full sm:w-auto">
        <select
          v-model="selectedCategory"
          class="bg-surface-50 border border-surface-200 rounded-xl px-3 py-2.5 text-xs font-medium text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
        >
          <option value="">All Categories</option>
          <option v-for="cat in productStore.categories" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>

        <button
          @click="productStore.fetchUserProducts({ per_page: 100 })"
          class="p-2.5 border border-surface-200 rounded-xl hover:bg-surface-50 text-surface-600 transition"
          title="Reload table"
        >
          <RotateCcw class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Products Data Table -->
    <div class="bg-white rounded-3xl border border-surface-200 shadow-soft overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-surface-50/80 border-b border-surface-200 text-[11px] uppercase tracking-wider font-bold text-surface-500">
              <th class="py-3.5 px-6">Product</th>
              <th class="py-3.5 px-6">Category</th>
              <th class="py-3.5 px-6">Price</th>
              <th class="py-3.5 px-6">Inventory</th>
              <th class="py-3.5 px-6">Status</th>
              <th class="py-3.5 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-100 text-xs">
            <tr v-if="filteredAdminProducts.length === 0">
              <td colspan="6" class="py-12 text-center text-surface-400 font-medium">
                No products found matching filters.
              </td>
            </tr>

            <tr
              v-for="product in filteredAdminProducts"
              :key="product.id"
              class="hover:bg-surface-50/60 transition group"
            >
              <!-- Thumbnail & Name -->
              <td class="py-4 px-6 flex items-center gap-3">
                <div class="w-12 h-12 rounded-xl bg-surface-100 overflow-hidden flex-shrink-0 border border-surface-200 p-1">
                  <img
                    :src="product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&q=80'"
                    :alt="product.name"
                    class="w-full h-full object-cover rounded-lg"
                  />
                </div>
                <div class="min-w-0 max-w-xs">
                  <span class="font-bold text-surface-900 truncate block">{{ product.name }}</span>
                  <span class="text-[11px] text-surface-400 font-mono truncate block">/{{ product.slug }}</span>
                </div>
              </td>

              <!-- Category -->
              <td class="py-4 px-6">
                <span class="px-2.5 py-1 rounded-lg bg-surface-100 text-surface-700 font-semibold text-[11px]">
                  {{ product.category || 'General' }}
                </span>
              </td>

              <!-- Price -->
              <td class="py-4 px-6 font-bold text-surface-950 font-sans">
                ${{ parseFloat(product.price).toFixed(2) }}
              </td>

              <!-- Inventory -->
              <td class="py-4 px-6">
                <span
                  class="font-semibold px-2 py-0.5 rounded-md"
                  :class="product.stock <= 5 ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'text-surface-700'"
                >
                  {{ product.stock }} units
                </span>
              </td>

              <!-- Status Switch -->
              <td class="py-4 px-6">
                <button
                  @click="handleToggleStatus(product)"
                  class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition"
                  :class="product.is_active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-surface-100 text-surface-500 border border-surface-200'"
                >
                  <span class="w-1.5 h-1.5 rounded-full" :class="product.is_active ? 'bg-emerald-500' : 'bg-surface-400'"></span>
                  <span>{{ product.is_active ? 'Active' : 'Archived' }}</span>
                </button>
              </td>

              <!-- Actions -->
              <td class="py-4 px-6 text-right space-x-1">
                <router-link
                  :to="`/products/${product.id}`"
                  target="_blank"
                  class="p-2 text-surface-400 hover:text-surface-800 transition inline-block rounded-lg hover:bg-surface-100"
                  title="View Public Store Page"
                >
                  <ExternalLink class="w-4 h-4" />
                </router-link>

                <button
                  @click="openEditModal(product)"
                  class="p-2 text-surface-400 hover:text-brand-600 transition rounded-lg hover:bg-surface-100"
                  title="Edit Product"
                >
                  <Edit2 class="w-4 h-4" />
                </button>

                <button
                  @click="confirmDelete(product)"
                  class="p-2 text-surface-400 hover:text-rose-600 transition rounded-lg hover:bg-rose-50"
                  title="Delete Product"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create / Edit Product Modal -->
    <Modal
      :show="isModalOpen"
      :title="editingProduct ? 'Edit Product Details' : 'Add New Catalog Product'"
      maxWidth="max-w-2xl"
      @close="isModalOpen = false"
    >
      <form @submit.prevent="handleSaveProduct" class="space-y-4">
        <!-- Name -->
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-surface-600 mb-1">Product Title *</label>
          <input
            type="text"
            v-model="form.name"
            required
            placeholder="e.g. Wireless Noise-Cancelling Headphones"
            class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
          <p v-if="formErrors.name" class="text-[11px] text-rose-500 mt-1">{{ formErrors.name[0] }}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Slug -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-600 mb-1">Slug (Optional)</label>
            <input
              type="text"
              v-model="form.slug"
              placeholder="auto-generated-if-empty"
              class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 font-mono"
            />
          </div>

          <!-- Category -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-600 mb-1">Category</label>
            <input
              type="text"
              v-model="form.category"
              list="category-suggestions"
              placeholder="e.g. Electronics, Audio"
              class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900"
            />
            <datalist id="category-suggestions">
              <option v-for="c in productStore.categories" :key="c" :value="c" />
            </datalist>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Price -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-600 mb-1">Price ($ USD) *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              v-model="form.price"
              required
              placeholder="99.99"
              class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 font-sans"
            />
            <p v-if="formErrors.price" class="text-[11px] text-rose-500 mt-1">{{ formErrors.price[0] }}</p>
          </div>

          <!-- Stock -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-600 mb-1">Inventory Stock Units</label>
            <input
              type="number"
              min="0"
              v-model="form.stock"
              placeholder="50"
              class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900"
            />
          </div>
        </div>

        <!-- Image URL -->
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-surface-600 mb-1">Product Image URL</label>
          <input
            type="url"
            v-model="form.image_url"
            placeholder="https://images.unsplash.com/..."
            class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900"
          />
        </div>

        <!-- Description -->
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-surface-600 mb-1">Description</label>
          <textarea
            v-model="form.description"
            rows="3"
            placeholder="Detailed overview and technical highlights..."
            class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2 text-xs text-surface-900"
          ></textarea>
        </div>

        <!-- Is Active Toggle -->
        <div class="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="is_active"
            v-model="form.is_active"
            class="w-4 h-4 text-brand-600 rounded border-surface-300 focus:ring-brand-500"
          />
          <label for="is_active" class="text-xs font-semibold text-surface-800 cursor-pointer">
            Publish item immediately to storefront
          </label>
        </div>

        <!-- Modal Submit -->
        <div class="pt-4 border-t border-surface-100 flex items-center justify-end gap-3">
          <button
            type="button"
            @click="isModalOpen = false"
            class="px-4 py-2.5 rounded-xl text-xs font-semibold text-surface-600 hover:bg-surface-100 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="productStore.actionLoading"
            class="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
          >
            <span v-if="productStore.actionLoading" class="animate-spin w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full"></span>
            <span>{{ editingProduct ? 'Save Changes' : 'Create Product' }}</span>
          </button>
        </div>
      </form>
    </Modal>

    <!-- Delete Confirmation Modal -->
    <Modal
      :show="isDeleteModalOpen"
      title="Delete Product"
      maxWidth="max-w-md"
      @close="isDeleteModalOpen = false"
    >
      <div class="space-y-4">
        <p class="text-xs text-surface-600 leading-relaxed">
          Are you sure you want to delete <strong class="text-surface-900">{{ deletingProduct?.name }}</strong>? This action will permanently remove it from the Laravel database.
        </p>

        <div class="flex items-center justify-end gap-3 pt-4 border-t border-surface-100">
          <button
            @click="isDeleteModalOpen = false"
            class="px-4 py-2.5 rounded-xl text-xs font-semibold text-surface-600 hover:bg-surface-100 transition"
          >
            Cancel
          </button>
          <button
            @click="handleDelete"
            :disabled="productStore.actionLoading"
            class="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            Delete Permanently
          </button>
        </div>
      </div>
    </Modal>
  </div>
</template>
