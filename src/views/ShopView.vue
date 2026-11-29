<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductStore } from '@/stores/products'
import ProductCard from '@/components/products/ProductCard.vue'
import ProductFilter from '@/components/products/ProductFilter.vue'
import ProductQuickView from '@/components/products/ProductQuickView.vue'
import {
  Grid,
  List,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  SlidersHorizontal,
  X,
  Search,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const productStore = useProductStore()

const viewMode = ref('grid') // 'grid' | 'list'
const isMobileFilterOpen = ref(false)
const quickViewProduct = ref(null)
const isQuickViewOpen = ref(false)

const openQuickView = (product) => {
  quickViewProduct.value = product
  isQuickViewOpen.value = true
}

const syncFiltersFromRoute = () => {
  if (route.query.search) {
    productStore.filters.search = route.query.search
  }
  if (route.query.category) {
    productStore.filters.category = route.query.category
  }
  if (route.query.min_price) {
    productStore.filters.min_price = route.query.min_price
  }
  if (route.query.max_price) {
    productStore.filters.max_price = route.query.max_price
  }
  if (route.query.sort_by) {
    productStore.filters.sort_by = route.query.sort_by
  }
  if (route.query.sort_order) {
    productStore.filters.sort_order = route.query.sort_order
  }
  if (route.query.page) {
    productStore.filters.page = parseInt(route.query.page, 10) || 1
  }
}

const changePage = (newPage) => {
  if (newPage < 1 || newPage > productStore.pagination.lastPage) return
  productStore.filters.page = newPage
  router.push({
    query: {
      ...route.query,
      page: newPage,
    },
  })
  productStore.fetchProducts()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const removeFilter = (key) => {
  if (key === 'search') productStore.filters.search = ''
  if (key === 'category') productStore.filters.category = ''
  if (key === 'price') {
    productStore.filters.min_price = ''
    productStore.filters.max_price = ''
  }
  productStore.filters.page = 1
  productStore.fetchProducts()
}

onMounted(async () => {
  syncFiltersFromRoute()
  await productStore.fetchProducts()
})

watch(
  () => route.query,
  () => {
    syncFiltersFromRoute()
    productStore.fetchProducts()
  }
)
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
    <!-- Breadcrumb & Page Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-surface-200 pb-6">
      <div>
        <nav class="flex items-center gap-2 text-xs text-surface-500 mb-2 font-medium">
          <router-link to="/" class="hover:text-surface-900 transition">Home</router-link>
          <span>/</span>
          <span class="text-surface-900 font-bold">Catalog</span>
          <span v-if="productStore.filters.category">/</span>
          <span v-if="productStore.filters.category" class="text-brand-600 font-bold">
            {{ productStore.filters.category }}
          </span>
        </nav>
        <h1 class="text-3xl font-black text-surface-950 tracking-tight">
          {{ productStore.filters.category || 'All Products' }}
        </h1>
        <p class="text-xs text-surface-500 mt-1">
          Showing {{ productStore.pagination.total }} products matching your preferences
        </p>
      </div>

      <!-- Mobile Filter Trigger -->
      <div class="flex items-center gap-3 md:hidden">
        <button
          @click="isMobileFilterOpen = true"
          class="flex-1 py-2.5 px-4 bg-white border border-surface-200 rounded-xl text-xs font-bold text-surface-800 flex items-center justify-center gap-2 shadow-sm"
        >
          <SlidersHorizontal class="w-4 h-4 text-brand-600" />
          <span>Filters & Sort</span>
        </button>
      </div>
    </div>

    <!-- Active Filters Tags (if any) -->
    <div v-if="productStore.hasActiveFilters" class="flex flex-wrap items-center gap-2 pt-1">
      <span class="text-xs text-surface-400 font-medium">Active Filters:</span>
      <span
        v-if="productStore.filters.category"
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-brand-50 text-brand-700 text-xs font-semibold border border-brand-200"
      >
        Category: {{ productStore.filters.category }}
        <button @click="removeFilter('category')" class="hover:text-brand-900"><X class="w-3.5 h-3.5" /></button>
      </span>

      <span
        v-if="productStore.filters.search"
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-surface-100 text-surface-700 text-xs font-semibold border border-surface-200"
      >
        Search: "{{ productStore.filters.search }}"
        <button @click="removeFilter('search')" class="hover:text-surface-900"><X class="w-3.5 h-3.5" /></button>
      </span>

      <span
        v-if="productStore.filters.min_price || productStore.filters.max_price"
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-surface-100 text-surface-700 text-xs font-semibold border border-surface-200"
      >
        Price: ${{ productStore.filters.min_price || 0 }} - ${{ productStore.filters.max_price || '∞' }}
        <button @click="removeFilter('price')" class="hover:text-surface-900"><X class="w-3.5 h-3.5" /></button>
      </span>

      <button
        @click="productStore.resetFilters(); productStore.fetchProducts()"
        class="text-xs text-brand-600 hover:text-brand-800 font-bold underline ml-2"
      >
        Clear All
      </button>
    </div>

    <!-- Main Shop Layout: Sidebar + Product Grid -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
      <!-- Desktop Sidebar -->
      <aside class="hidden md:block md:col-span-1 sticky top-24">
        <ProductFilter />
      </aside>

      <!-- Main Content Area -->
      <div class="md:col-span-3 space-y-6">
        <!-- Control Bar: Results count & Grid/List view toggle -->
        <div class="flex items-center justify-between bg-white rounded-2xl p-3 border border-surface-200 shadow-soft">
          <span class="text-xs text-surface-600 font-medium px-2">
            Showing <strong class="text-surface-900">{{ productStore.products.length }}</strong> of
            <strong class="text-surface-900">{{ productStore.pagination.total }}</strong> items
          </span>

          <div class="flex items-center gap-1">
            <button
              @click="viewMode = 'grid'"
              class="p-2 rounded-lg transition"
              :class="viewMode === 'grid' ? 'bg-surface-900 text-white' : 'text-surface-500 hover:bg-surface-100'"
              title="Grid View"
            >
              <Grid class="w-4 h-4" />
            </button>
            <button
              @click="viewMode = 'list'"
              class="p-2 rounded-lg transition"
              :class="viewMode === 'list' ? 'bg-surface-900 text-white' : 'text-surface-500 hover:bg-surface-100'"
              title="List View"
            >
              <List class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Skeleton Loading State -->
        <div v-if="productStore.loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="n in 6" :key="n" class="bg-white rounded-2xl p-4 border border-surface-200 animate-pulse space-y-4">
            <div class="aspect-square bg-surface-200 rounded-xl"></div>
            <div class="h-4 bg-surface-200 rounded w-3/4"></div>
            <div class="h-3 bg-surface-200 rounded w-1/2"></div>
            <div class="h-8 bg-surface-200 rounded"></div>
          </div>
        </div>

        <!-- Empty Products State -->
        <div
          v-else-if="productStore.products.length === 0"
          class="bg-white rounded-3xl p-12 text-center border border-surface-200 space-y-4"
        >
          <div class="w-16 h-16 rounded-3xl bg-surface-100 text-surface-400 flex items-center justify-center mx-auto">
            <Search class="w-8 h-8" />
          </div>
          <h3 class="text-lg font-bold text-surface-900">No matching products found</h3>
          <p class="text-xs text-surface-500 max-w-sm mx-auto">
            Try adjusting your search criteria, category filters, or price range to find what you're looking for.
          </p>
          <button
            @click="productStore.resetFilters(); productStore.fetchProducts()"
            class="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            Reset All Filters
          </button>
        </div>

        <!-- Product Grid View -->
        <div
          v-else-if="viewMode === 'grid'"
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <ProductCard
            v-for="product in productStore.products"
            :key="product.id"
            :product="product"
            @quick-view="openQuickView"
          />
        </div>

        <!-- Product List View -->
        <div v-else class="space-y-4">
          <div
            v-for="product in productStore.products"
            :key="product.id"
            @click="router.push(`/products/${product.id}`)"
            class="bg-white rounded-2xl border border-surface-200 p-4 shadow-soft hover:shadow-elevated transition flex flex-col sm:flex-row items-center gap-5 cursor-pointer group"
          >
            <div class="w-full sm:w-40 aspect-square rounded-xl bg-surface-100 overflow-hidden flex-shrink-0">
              <img
                :src="product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'"
                :alt="product.name"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>

            <div class="flex-1 min-w-0 space-y-2">
              <div class="flex items-center gap-2">
                <span class="text-[10px] uppercase font-bold tracking-wider text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md">
                  {{ product.category || 'General' }}
                </span>
                <span v-if="product.stock > 0" class="text-xs text-emerald-600 font-semibold">
                  In Stock ({{ product.stock }})
                </span>
                <span v-else class="text-xs text-rose-500 font-semibold">
                  Out of Stock
                </span>
              </div>

              <h3 class="text-base font-bold text-surface-900 group-hover:text-brand-600 transition-colors">
                {{ product.name }}
              </h3>

              <p class="text-xs text-surface-500 line-clamp-2">
                {{ product.description || 'Precision design crafted for everyday excellence and high durability.' }}
              </p>
            </div>

            <div class="sm:text-right flex sm:flex-col justify-between items-center sm:items-end w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-surface-100">
              <span class="text-xl font-black text-surface-950 font-sans">
                ${{ parseFloat(product.price || 0).toFixed(2) }}
              </span>
              <button
                @click.stop="openQuickView(product)"
                class="mt-2 px-4 py-2 bg-surface-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition"
              >
                Quick View
              </button>
            </div>
          </div>
        </div>

        <!-- Pagination Controls -->
        <div
          v-if="productStore.pagination.lastPage > 1"
          class="flex items-center justify-between bg-white rounded-2xl p-4 border border-surface-200 shadow-soft"
        >
          <button
            @click="changePage(productStore.pagination.currentPage - 1)"
            :disabled="productStore.pagination.currentPage === 1"
            class="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-surface-200 transition"
            :class="productStore.pagination.currentPage === 1 ? 'opacity-40 cursor-not-allowed bg-surface-50' : 'hover:bg-surface-100 text-surface-800'"
          >
            <ChevronLeft class="w-4 h-4" />
            <span>Previous</span>
          </button>

          <div class="flex items-center gap-1">
            <button
              v-for="page in productStore.pagination.lastPage"
              :key="page"
              @click="changePage(page)"
              class="w-8 h-8 rounded-xl text-xs font-bold transition"
              :class="page === productStore.pagination.currentPage ? 'bg-brand-600 text-white shadow-sm' : 'text-surface-600 hover:bg-surface-100'"
            >
              {{ page }}
            </button>
          </div>

          <button
            @click="changePage(productStore.pagination.currentPage + 1)"
            :disabled="productStore.pagination.currentPage === productStore.pagination.lastPage"
            class="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-surface-200 transition"
            :class="productStore.pagination.currentPage === productStore.pagination.lastPage ? 'opacity-40 cursor-not-allowed bg-surface-50' : 'hover:bg-surface-100 text-surface-800'"
          >
            <span>Next</span>
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Drawer for Filters -->
    <div
      v-if="isMobileFilterOpen"
      class="fixed inset-0 z-50 bg-surface-950/60 backdrop-blur-sm md:hidden flex justify-end"
      @click="isMobileFilterOpen = false"
    >
      <div
        class="w-full max-w-xs bg-white h-full p-6 overflow-y-auto space-y-6"
        @click.stop
      >
        <div class="flex items-center justify-between pb-4 border-b border-surface-100">
          <h3 class="text-base font-bold text-surface-900">Filters</h3>
          <button @click="isMobileFilterOpen = false" class="p-1 text-surface-500">
            <X class="w-5 h-5" />
          </button>
        </div>
        <ProductFilter />
        <button
          @click="isMobileFilterOpen = false"
          class="w-full py-3 bg-brand-600 text-white font-bold text-xs rounded-xl shadow-sm"
        >
          Apply Filters
        </button>
      </div>
    </div>

    <!-- Quick View Modal -->
    <ProductQuickView
      :show="isQuickViewOpen"
      :product="quickViewProduct"
      @close="isQuickViewOpen = false"
    />
  </div>
</template>
