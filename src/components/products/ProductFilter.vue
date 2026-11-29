<script setup>
import { computed } from 'vue'
import { useProductStore } from '@/stores/products'
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Check,
  DollarSign,
  ArrowUpDown,
} from 'lucide-vue-next'

const productStore = useProductStore()

const sortOptions = [
  { label: 'Newest Arrivals', sortBy: 'created_at', sortOrder: 'desc' },
  { label: 'Price: Low to High', sortBy: 'price', sortOrder: 'asc' },
  { label: 'Price: High to Low', sortBy: 'price', sortOrder: 'desc' },
  { label: 'Alphabetical: A - Z', sortBy: 'name', sortOrder: 'asc' },
  { label: 'In Stock Availability', sortBy: 'stock', sortOrder: 'desc' },
]

const currentSortKey = computed({
  get() {
    return `${productStore.filters.sort_by}_${productStore.filters.sort_order}`
  },
  set(val) {
    const [by, order] = val.split('_')
    productStore.filters.sort_by = by
    productStore.filters.sort_order = order
    productStore.filters.page = 1
    productStore.fetchProducts()
  },
})

const handleCategorySelect = (cat) => {
  if (productStore.filters.category === cat) {
    productStore.filters.category = ''
  } else {
    productStore.filters.category = cat
  }
  productStore.filters.page = 1
  productStore.fetchProducts()
}

const applyPriceFilter = () => {
  productStore.filters.page = 1
  productStore.fetchProducts()
}

const handleReset = () => {
  productStore.resetFilters()
  productStore.fetchProducts()
}
</script>

<template>
  <div class="bg-white rounded-2xl border border-surface-200/90 p-5 shadow-soft space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between pb-3 border-b border-surface-100">
      <div class="flex items-center gap-2 text-surface-900 font-bold text-sm">
        <SlidersHorizontal class="w-4 h-4 text-brand-600" />
        <span>Filters & Sort</span>
      </div>
      <button
        v-if="productStore.hasActiveFilters"
        @click="handleReset"
        class="text-xs text-brand-600 hover:text-brand-800 font-semibold flex items-center gap-1 transition"
      >
        <RotateCcw class="w-3.5 h-3.5" />
        <span>Reset</span>
      </button>
    </div>

    <!-- Search in catalog -->
    <div>
      <label class="block text-xs font-bold uppercase tracking-wider text-surface-500 mb-2">Search Catalog</label>
      <div class="relative">
        <input
          type="text"
          v-model="productStore.filters.search"
          @keyup.enter="productStore.fetchProducts()"
          placeholder="Filter by name..."
          class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-9 pr-3 py-2 text-xs text-surface-800 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
        />
        <Search class="w-3.5 h-3.5 text-surface-400 absolute left-3 top-2.5" />
      </div>
    </div>

    <!-- Categories -->
    <div>
      <label class="block text-xs font-bold uppercase tracking-wider text-surface-500 mb-2">Category</label>
      <div class="flex flex-wrap gap-1.5">
        <button
          @click="handleCategorySelect('')"
          class="text-xs px-3 py-1.5 rounded-lg font-medium transition"
          :class="!productStore.filters.category ? 'bg-surface-900 text-white font-bold shadow-sm' : 'bg-surface-100 text-surface-600 hover:bg-surface-200/80'"
        >
          All
        </button>
        <button
          v-for="cat in productStore.categories"
          :key="cat"
          @click="handleCategorySelect(cat)"
          class="text-xs px-3 py-1.5 rounded-lg font-medium transition"
          :class="productStore.filters.category === cat ? 'bg-brand-600 text-white font-bold shadow-sm' : 'bg-surface-100 text-surface-600 hover:bg-surface-200/80'"
        >
          {{ cat }}
        </button>
      </div>
    </div>

    <!-- Price Range Filter -->
    <div>
      <label class="block text-xs font-bold uppercase tracking-wider text-surface-500 mb-2">Price Range ($)</label>
      <div class="flex items-center gap-2">
        <div class="relative flex-1">
          <input
            type="number"
            v-model="productStore.filters.min_price"
            placeholder="Min"
            class="w-full bg-surface-50 border border-surface-200 rounded-xl px-2.5 py-1.5 text-xs text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
        </div>
        <span class="text-surface-400 text-xs">-</span>
        <div class="relative flex-1">
          <input
            type="number"
            v-model="productStore.filters.max_price"
            placeholder="Max"
            class="w-full bg-surface-50 border border-surface-200 rounded-xl px-2.5 py-1.5 text-xs text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
        </div>
        <button
          @click="applyPriceFilter"
          class="px-3 py-1.5 bg-surface-900 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition shadow-sm"
        >
          Go
        </button>
      </div>
    </div>

    <!-- Sorting -->
    <div>
      <label class="block text-xs font-bold uppercase tracking-wider text-surface-500 mb-2">Sort By</label>
      <div class="relative">
        <select
          v-model="currentSortKey"
          class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3 py-2 text-xs font-medium text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer appearance-none"
        >
          <option
            v-for="opt in sortOptions"
            :key="`${opt.sortBy}_${opt.sortOrder}`"
            :value="`${opt.sortBy}_${opt.sortOrder}`"
          >
            {{ opt.label }}
          </option>
        </select>
        <ArrowUpDown class="w-3.5 h-3.5 text-surface-400 absolute right-3 top-2.5 pointer-events-none" />
      </div>
    </div>
  </div>
</template>
