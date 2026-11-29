<script setup>
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useProductStore } from '@/stores/products'
import { useAuthStore } from '@/stores/auth'
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  DollarSign,
  PlusCircle,
  ArrowRight,
  Sparkles,
  ExternalLink,
  Edit2,
  TrendingUp,
} from 'lucide-vue-next'

const router = useRouter()
const productStore = useProductStore()
const authStore = useAuthStore()

// KPI Computations from user's products
const totalProducts = computed(() => productStore.userProducts.length)
const activeProductsCount = computed(() => productStore.userProducts.filter((p) => p.is_active).length)
const lowStockCount = computed(() => productStore.userProducts.filter((p) => p.stock > 0 && p.stock <= 5).length)
const totalInventoryValue = computed(() => {
  return productStore.userProducts.reduce((acc, p) => acc + parseFloat(p.price || 0) * (p.stock || 0), 0)
})

const recentProducts = computed(() => {
  return [...productStore.userProducts].slice(0, 5)
})

onMounted(async () => {
  await productStore.fetchUserProducts({ per_page: 50 })
})
</script>

<template>
  <div class="space-y-8 max-w-7xl mx-auto">
    <!-- Welcome Header Banner -->
    <div class="relative rounded-3xl bg-gradient-to-r from-surface-900 via-surface-950 to-brand-950 text-white p-6 sm:p-8 overflow-hidden shadow-elevated">
      <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="space-y-2">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold border border-brand-500/30">
            <Sparkles class="w-3.5 h-3.5 text-brand-400" />
            <span>Merchant Hub Online</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-black tracking-tight">
            Welcome back, {{ authStore.user?.name || 'Partner' }}!
          </h1>
          <p class="text-xs sm:text-sm text-surface-400 max-w-xl">
            Manage your personal product catalog, check live customer listings, and upload new hardware items seamlessly.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <router-link
            to="/admin/upload"
            class="px-5 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition shadow-md shadow-brand-500/30 flex items-center gap-2"
          >
            <PlusCircle class="w-4 h-4" />
            <span>Upload Product</span>
          </router-link>

          <router-link
            to="/admin/products"
            class="px-5 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-xs font-bold transition flex items-center gap-2"
          >
            <span>View All ({{ totalProducts }})</span>
            <ArrowRight class="w-4 h-4" />
          </router-link>
        </div>
      </div>
    </div>

    <!-- 4 KPI Metrics -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div class="bg-white rounded-2xl p-5 border border-surface-200 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-surface-500 uppercase tracking-wider">My Products</span>
          <div class="p-2.5 bg-brand-50 text-brand-600 rounded-xl">
            <Package class="w-5 h-5" />
          </div>
        </div>
        <p class="text-2xl font-black text-surface-950 mt-3 font-sans">{{ totalProducts }}</p>
        <p class="text-[11px] text-surface-400 mt-1">Total items in your inventory</p>
      </div>

      <div class="bg-white rounded-2xl p-5 border border-surface-200 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-surface-500 uppercase tracking-wider">Active in Shop</span>
          <div class="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 class="w-5 h-5" />
          </div>
        </div>
        <p class="text-2xl font-black text-surface-950 mt-3 font-sans">{{ activeProductsCount }}</p>
        <p class="text-[11px] text-emerald-600 font-semibold mt-1">Visible to buyers</p>
      </div>

      <div class="bg-white rounded-2xl p-5 border border-surface-200 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-surface-500 uppercase tracking-wider">Low Stock Watch</span>
          <div class="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
            <AlertTriangle class="w-5 h-5" />
          </div>
        </div>
        <p class="text-2xl font-black text-surface-950 mt-3 font-sans">{{ lowStockCount }}</p>
        <p class="text-[11px] text-amber-600 font-semibold mt-1">Units ≤ 5 (Action needed)</p>
      </div>

      <div class="bg-white rounded-2xl p-5 border border-surface-200 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-surface-500 uppercase tracking-wider">Catalog Valuation</span>
          <div class="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <DollarSign class="w-5 h-5" />
          </div>
        </div>
        <p class="text-2xl font-black text-surface-950 mt-3 font-sans">${{ totalInventoryValue.toFixed(2) }}</p>
        <p class="text-[11px] text-surface-400 mt-1">Total stock asset value</p>
      </div>
    </div>

    <!-- Quick Action / Upload Banner -->
    <div class="bg-white rounded-3xl p-6 sm:p-8 border border-surface-200 shadow-soft flex flex-col md:flex-row items-center justify-between gap-6">
      <div class="flex items-center gap-5">
        <div class="w-14 h-14 rounded-2xl bg-brand-50 border border-brand-200/80 flex items-center justify-center text-brand-600 flex-shrink-0">
          <PlusCircle class="w-7 h-7" />
        </div>
        <div>
          <h3 class="text-base font-bold text-surface-900">Have new items to sell?</h3>
          <p class="text-xs text-surface-500 mt-0.5">
            Use the dedicated product upload studio to configure specs, upload images, set pricing, and publish immediately.
          </p>
        </div>
      </div>

      <router-link
        to="/admin/upload"
        class="px-5 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm flex-shrink-0"
      >
        <span>Go to Upload Studio</span>
        <ArrowRight class="w-4 h-4" />
      </router-link>
    </div>

    <!-- Recent Products Table -->
    <div class="bg-white rounded-3xl border border-surface-200 shadow-soft overflow-hidden">
      <div class="px-6 py-5 border-b border-surface-100 flex items-center justify-between">
        <div>
          <h2 class="text-base font-bold text-surface-900">Your Recent Listings</h2>
          <p class="text-xs text-surface-500">Recently published catalog items</p>
        </div>

        <router-link
          to="/admin/products"
          class="text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1 transition"
        >
          <span>View All Inventory</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </router-link>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-surface-50/80 border-b border-surface-200 text-[11px] uppercase tracking-wider font-bold text-surface-500">
              <th class="py-3 px-6">Product</th>
              <th class="py-3 px-6">Category</th>
              <th class="py-3 px-6">Price</th>
              <th class="py-3 px-6">Stock</th>
              <th class="py-3 px-6">Status</th>
              <th class="py-3 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-100 text-xs">
            <tr v-if="recentProducts.length === 0">
              <td colspan="6" class="py-12 text-center text-surface-400">
                You haven't uploaded any products yet.
                <router-link to="/admin/upload" class="text-brand-600 font-bold underline ml-1">
                  Upload your first product now
                </router-link>
              </td>
            </tr>

            <tr
              v-for="product in recentProducts"
              :key="product.id"
              class="hover:bg-surface-50/50 transition"
            >
              <td class="py-3.5 px-6 flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-surface-100 overflow-hidden flex-shrink-0 border border-surface-200 p-0.5">
                  <img
                    :src="product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&q=80'"
                    :alt="product.name"
                    class="w-full h-full object-cover rounded"
                  />
                </div>
                <span class="font-bold text-surface-900 truncate max-w-xs">{{ product.name }}</span>
              </td>
              <td class="py-3.5 px-6">
                <span class="px-2 py-0.5 rounded-md bg-surface-100 text-surface-700 font-semibold text-[11px]">
                  {{ product.category || 'General' }}
                </span>
              </td>
              <td class="py-3.5 px-6 font-bold text-surface-900 font-sans">
                ${{ parseFloat(product.price).toFixed(2) }}
              </td>
              <td class="py-3.5 px-6">
                <span
                  class="font-semibold"
                  :class="product.stock <= 5 ? 'text-amber-600' : 'text-surface-700'"
                >
                  {{ product.stock }} units
                </span>
              </td>
              <td class="py-3.5 px-6">
                <span
                  class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                  :class="product.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-surface-100 text-surface-500'"
                >
                  <span class="w-1.5 h-1.5 rounded-full" :class="product.is_active ? 'bg-emerald-500' : 'bg-surface-400'"></span>
                  <span>{{ product.is_active ? 'Active' : 'Archived' }}</span>
                </span>
              </td>
              <td class="py-3.5 px-6 text-right space-x-2">
                <router-link
                  :to="`/products/${product.id}`"
                  target="_blank"
                  class="text-surface-400 hover:text-surface-900 inline-block p-1"
                  title="View Storefront Page"
                >
                  <ExternalLink class="w-4 h-4" />
                </router-link>
                <router-link
                  to="/admin/products"
                  class="text-surface-400 hover:text-brand-600 inline-block p-1"
                  title="Manage in Products"
                >
                  <Edit2 class="w-4 h-4" />
                </router-link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
