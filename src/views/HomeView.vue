<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProductStore } from '@/stores/products'
import ProductCard from '@/components/products/ProductCard.vue'
import ProductQuickView from '@/components/products/ProductQuickView.vue'
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Zap,
  ShoppingBag,
  Star,
  Copy,
  Check,
} from 'lucide-vue-next'
import { useToastStore } from '@/stores/toast'

const router = useRouter()
const productStore = useProductStore()
const toast = useToastStore()

const quickViewProduct = ref(null)
const isQuickViewOpen = ref(false)
const copiedCoupon = ref(false)

const openQuickView = (product) => {
  quickViewProduct.value = product
  isQuickViewOpen.value = true
}

const copyCoupon = () => {
  navigator.clipboard.writeText('HACKIT10')
  copiedCoupon.value = true
  toast.success('Coupon HACKIT10 copied to clipboard!')
  setTimeout(() => {
    copiedCoupon.value = false
  }, 3000)
}

const categories = [
  {
    name: 'Electronics',
    tag: 'Next-Gen Computing',
    image: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&q=80',
  },
  {
    name: 'Audio',
    tag: 'Studio Fidelity',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
  },
  {
    name: 'Wearables',
    tag: 'Smart Performance',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
  },
  {
    name: 'Gaming',
    tag: 'High Precision',
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80',
  },
]

const filterByCategory = (catName) => {
  productStore.resetFilters()
  productStore.filters.category = catName
  router.push('/products')
}

onMounted(async () => {
  await productStore.fetchProducts({ per_page: 8 })
})
</script>

<template>
  <div class="space-y-20 pb-20">
    <!-- Hero Section -->
    <section class="relative overflow-hidden pt-8 pb-16 lg:py-24 bg-gradient-to-b from-brand-50/40 via-surface-50 to-surface-50 border-b border-surface-200/60">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <!-- Left Copy -->
          <div class="lg:col-span-7 space-y-6">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-brand-200/80 shadow-soft text-brand-700 text-xs font-bold">
              <Sparkles class="w-4 h-4 text-brand-600 animate-spin" />
              <span>Spring 2026 Hardware Drop</span>
              <span class="w-1.5 h-1.5 rounded-full bg-brand-500"></span>
              <span class="text-surface-600 font-medium">Free Express Shipping</span>
            </div>

            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-black text-surface-950 tracking-tight leading-[1.08]">
              Next-Gen Tech Essentials. <br />
              <span class="bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Engineered For Creators.
              </span>
            </h1>

            <p class="text-base sm:text-lg text-surface-600 max-w-xl leading-relaxed">
              Curated hardware, audio fidelity, and modern lifestyle accessories powered by real-time Laravel 11 RESTful APIs and ultra-fast Vue 3.
            </p>

            <!-- Hero CTAs -->
            <div class="flex flex-wrap items-center gap-4 pt-2">
              <router-link
                to="/products"
                class="px-7 py-3.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-brand-500/30 flex items-center gap-2 group transition-all"
              >
                <span>Explore Catalog</span>
                <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </router-link>

              <router-link
                to="/admin/products"
                class="px-6 py-3.5 bg-white hover:bg-surface-100 text-surface-800 rounded-xl font-bold text-sm border border-surface-300 shadow-sm flex items-center gap-2 transition-all"
              >
                <Zap class="w-4 h-4 text-brand-600" />
                <span>Merchant Portal</span>
              </router-link>
            </div>

            <!-- Trust Metrics -->
            <div class="grid grid-cols-3 gap-6 pt-6 border-t border-surface-200/80 max-w-md">
              <div>
                <p class="text-2xl font-black text-surface-900 font-sans">99.8%</p>
                <p class="text-xs text-surface-500 font-medium mt-0.5">Satisfaction Rate</p>
              </div>
              <div>
                <p class="text-2xl font-black text-surface-900 font-sans">24h</p>
                <p class="text-xs text-surface-500 font-medium mt-0.5">Dispatch Guarantee</p>
              </div>
              <div>
                <p class="text-2xl font-black text-surface-900 font-sans">256-bit</p>
                <p class="text-xs text-surface-500 font-medium mt-0.5">Sanctum Security</p>
              </div>
            </div>
          </div>

          <!-- Right Showcase Card -->
          <div class="lg:col-span-5 relative">
            <div class="relative mx-auto max-w-md lg:max-w-none">
              <!-- Glow blob -->
              <div class="absolute -top-10 -right-10 w-72 h-72 bg-brand-400/20 rounded-full blur-3xl pointer-events-none"></div>

              <!-- Showcase image card -->
              <div class="relative rounded-3xl bg-white p-4 shadow-elevated border border-surface-200">
                <div class="aspect-[4/3] rounded-2xl overflow-hidden bg-surface-100 relative group">
                  <img
                    src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"
                    alt="Hero Featured Product"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-surface-950/80 via-transparent to-transparent flex flex-col justify-end p-6 text-white">
                    <span class="text-xs font-bold uppercase tracking-widest text-brand-300">Featured Innovation</span>
                    <h3 class="text-xl font-extrabold mt-1">Acoustic Pro Wireless </h3>
                    <p class="text-xs text-surface-300 mt-1">Active Noise Cancellation • 40h Battery</p>
                    <div class="mt-3 flex items-center justify-between">
                      <span class="text-2xl font-black font-sans">$249.00</span>
                      <router-link
                        to="/products"
                        class="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition shadow-sm"
                      >
                        Buy Now
                      </router-link>
                    </div>
                  </div>
                </div>

                <!-- Floating Badge 1 -->
                <div class="absolute -bottom-5 -left-5 bg-white rounded-2xl p-3.5 shadow-elevated border border-surface-200 flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    <ShieldCheck class="w-6 h-6" />
                  </div>
                  <div>
                    <h5 class="text-xs font-bold text-surface-900">Verified Seller</h5>
                    <p class="text-[11px] text-surface-500">Official Brand Warranty</p>
                  </div>
                </div>

                <!-- Floating Badge 2 -->
                <div class="absolute -top-4 -right-4 bg-white rounded-2xl px-3.5 py-2 shadow-elevated border border-surface-200 flex items-center gap-1.5">
                  <Star class="w-4 h-4 text-amber-400 fill-current" />
                  <span class="text-xs font-extrabold text-surface-900">4.9 / 5.0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Categories Grid -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
        <div>
          <span class="text-xs font-extrabold tracking-wider uppercase text-brand-600">Curated Collections</span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-surface-950 mt-1">Shop by Department</h2>
        </div>
        <router-link
          to="/products"
          class="text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1 group"
        >
          <span>View All Departments</span>
          <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </router-link>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          v-for="cat in categories"
          :key="cat.name"
          @click="filterByCategory(cat.name)"
          class="group relative h-64 rounded-2xl overflow-hidden cursor-pointer shadow-soft hover:shadow-elevated transition-all duration-300"
        >
          <img
            :src="cat.image"
            :alt="cat.name"
            class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-surface-950/80 via-surface-950/20 to-transparent"></div>
          <div class="absolute bottom-5 left-5 right-5 text-white">
            <span class="text-[10px] font-extrabold uppercase tracking-wider text-brand-300">{{ cat.tag }}</span>
            <h3 class="text-xl font-bold mt-0.5 group-hover:text-brand-300 transition-colors">{{ cat.name }}</h3>
            <span class="mt-2 text-xs font-semibold text-surface-200 inline-flex items-center gap-1">
              Shop Now <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Products Showcase -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
        <div>
          <span class="text-xs font-extrabold tracking-wider uppercase text-brand-600">Hand-Picked Selections</span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-surface-950 mt-1">Trending Products</h2>
        </div>
        <router-link
          to="/products"
          class="text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1 group"
        >
          <span>Explore Entire Catalog</span>
          <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </router-link>
      </div>

      <!-- Loading skeleton -->
      <div v-if="productStore.loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="n in 4" :key="n" class="bg-white rounded-2xl p-4 border border-surface-200 animate-pulse space-y-4">
          <div class="aspect-square bg-surface-200 rounded-xl"></div>
          <div class="h-4 bg-surface-200 rounded w-3/4"></div>
          <div class="h-3 bg-surface-200 rounded w-1/2"></div>
          <div class="h-8 bg-surface-200 rounded"></div>
        </div>
      </div>

      <!-- Empty state if no products -->
      <div
        v-else-if="productStore.products.length === 0"
        class="bg-white rounded-3xl p-12 text-center border border-surface-200 max-w-xl mx-auto"
      >
        <ShoppingBag class="w-12 h-12 text-surface-400 mx-auto mb-4" />
        <h3 class="text-lg font-bold text-surface-900">No products available yet</h3>
        <p class="text-xs text-surface-500 mt-1">
          Be the first merchant to add items using the Admin Portal or seed the database!
        </p>
        <router-link
          to="/admin/products"
          class="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-700 transition"
        >
          <Zap class="w-4 h-4" />
          <span>Add Products in Merchant Portal</span>
        </router-link>
      </div>

      <!-- Products Grid -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <ProductCard
          v-for="product in productStore.products.slice(0, 8)"
          :key="product.id"
          :product="product"
          @quick-view="openQuickView"
        />
      </div>
    </section>

    <!-- Promo Banner Strip -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="relative rounded-3xl bg-gradient-to-r from-surface-900 via-surface-950 to-brand-950 text-white p-8 sm:p-12 overflow-hidden shadow-elevated">
        <div class="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div class="space-y-4">
            <span class="text-xs uppercase font-extrabold tracking-widest text-brand-400 bg-brand-950/80 px-3 py-1 rounded-full border border-brand-800">
              Limited Time Welcome Offer
            </span>
            <h2 class="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Enjoy 10% Off Your First Order.
            </h2>
            <p class="text-sm text-surface-300 max-w-md">
              Upgrade your setup today. Apply coupon code at checkout or directly in the cart drawer.
            </p>
            <div class="flex items-center gap-3 pt-2">
              <div class="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-4 py-2.5 font-mono text-sm font-bold text-brand-300">
                <span>HACKIT10</span>
                <button
                  @click="copyCoupon"
                  class="text-surface-300 hover:text-white transition ml-2"
                  title="Copy coupon"
                >
                  <Check v-if="copiedCoupon" class="w-4 h-4 text-emerald-400" />
                  <Copy v-else class="w-4 h-4" />
                </button>
              </div>
              <router-link
                to="/products"
                class="px-5 py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-bold text-xs rounded-xl transition shadow-sm"
              >
                Shop Now
              </router-link>
            </div>
          </div>

          <div class="hidden lg:flex justify-end">
            <div class="w-80 h-80 rounded-2xl bg-white/5 border border-white/10 p-6 flex flex-col justify-center text-center backdrop-blur-md">
              <ShoppingBag class="w-16 h-16 text-brand-400 mx-auto mb-4" />
              <h4 class="text-xl font-bold">Seamless API Experience</h4>
              <p class="text-xs text-surface-300 mt-2">
                Built specifically to consume your Laravel Sanctum & Product endpoints with full CRUD support.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Quick View Modal -->
    <ProductQuickView
      :show="isQuickViewOpen"
      :product="quickViewProduct"
      @close="isQuickViewOpen = false"
    />
  </div>
</template>
