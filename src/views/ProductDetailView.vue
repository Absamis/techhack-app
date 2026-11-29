<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductStore } from '@/stores/products'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import ProductCard from '@/components/products/ProductCard.vue'
import {
  Heart,
  ShoppingBag,
  Plus,
  Minus,
  Truck,
  ShieldCheck,
  RotateCcw,
  Star,
  Check,
  ChevronRight,
  Share2,
  Sparkles,
} from 'lucide-vue-next'
import { useToastStore } from '@/stores/toast'

const route = useRoute()
const router = useRouter()
const productStore = useProductStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()
const toast = useToastStore()

const quantity = ref(1)
const activeTab = ref('overview') // 'overview' | 'specs' | 'shipping'
const activeImage = ref('')

const product = computed(() => productStore.currentProduct)
const isInWishlist = computed(() => (product.value ? wishlistStore.isInWishlist(product.value.id) : false))

const isOutOfStock = computed(() => {
  return product.value?.stock !== null && product.value?.stock !== undefined && product.value?.stock <= 0
})

const isLowStock = computed(() => {
  return product.value?.stock !== null && product.value?.stock > 0 && product.value?.stock <= 5
})

const formattedPrice = computed(() => {
  return parseFloat(product.value?.price || 0).toFixed(2)
})

const fallbackImage = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'

const loadProductData = async () => {
  const id = route.params.id
  if (!id) return
  const data = await productStore.fetchProduct(id)
  if (data) {
    activeImage.value = data.image_url || fallbackImage
    // Fetch related products
    await productStore.fetchProducts({ category: data.category, per_page: 4 })
  }
}

const handleAddToCart = () => {
  if (!product.value || isOutOfStock.value) return
  cartStore.addToCart(product.value, quantity.value, true)
}

const handleBuyNow = () => {
  if (!product.value || isOutOfStock.value) return
  cartStore.addToCart(product.value, quantity.value, false)
  router.push('/checkout')
}

const toggleWishlist = () => {
  if (!product.value) return
  wishlistStore.toggleWishlist(product.value)
}

const shareProduct = () => {
  if (navigator.share) {
    navigator.share({
      title: product.value?.name,
      url: window.location.href,
    })
  } else {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Product link copied to clipboard!')
  }
}

onMounted(() => {
  loadProductData()
})

watch(
  () => route.params.id,
  () => {
    loadProductData()
  }
)
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
    <!-- Breadcrumb -->
    <nav class="flex items-center gap-2 text-xs text-surface-500 font-medium">
      <router-link to="/" class="hover:text-surface-900 transition">Home</router-link>
      <ChevronRight class="w-3.5 h-3.5 text-surface-400" />
      <router-link to="/products" class="hover:text-surface-900 transition">Products</router-link>
      <ChevronRight class="w-3.5 h-3.5 text-surface-400" />
      <span class="text-surface-900 font-bold truncate max-w-xs">
        {{ product?.name || 'Loading...' }}
      </span>
    </nav>

    <!-- Loading Skeleton -->
    <div v-if="productStore.detailLoading" class="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
      <div class="lg:col-span-7 aspect-square bg-surface-200 rounded-3xl"></div>
      <div class="lg:col-span-5 space-y-6">
        <div class="h-6 bg-surface-200 rounded w-1/4"></div>
        <div class="h-10 bg-surface-200 rounded w-3/4"></div>
        <div class="h-8 bg-surface-200 rounded w-1/3"></div>
        <div class="h-32 bg-surface-200 rounded"></div>
      </div>
    </div>

    <!-- Product not found -->
    <div
      v-else-if="!product"
      class="bg-white rounded-3xl p-16 text-center border border-surface-200 max-w-lg mx-auto space-y-4"
    >
      <h3 class="text-xl font-bold text-surface-900">Product Not Found</h3>
      <p class="text-xs text-surface-500">The product you are looking for may have been removed or is temporarily unavailable.</p>
      <router-link
        to="/products"
        class="inline-flex px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold"
      >
        Browse All Products
      </router-link>
    </div>

    <!-- Main Product Grid -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
      <!-- Left: Image Gallery Showcase -->
      <div class="lg:col-span-7 space-y-4">
        <!-- Main Hero Image -->
        <div class="relative aspect-square w-full rounded-3xl bg-surface-100 overflow-hidden border border-surface-200/90 shadow-soft group flex items-center justify-center p-8">
          <img
            :src="activeImage"
            :alt="product.name"
            class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
            @error="activeImage = fallbackImage"
          />

          <!-- Wishlist & Share buttons -->
          <div class="absolute top-5 right-5 flex items-center gap-2">
            <button
              @click="shareProduct"
              class="w-10 h-10 rounded-2xl bg-white/90 hover:bg-white text-surface-700 shadow-md flex items-center justify-center backdrop-blur-md transition border border-surface-200/60"
              title="Share"
            >
              <Share2 class="w-4 h-4" />
            </button>
            <button
              @click="toggleWishlist"
              class="w-10 h-10 rounded-2xl shadow-md flex items-center justify-center backdrop-blur-md transition border"
              :class="isInWishlist ? 'bg-rose-50 text-rose-500 border-rose-200' : 'bg-white/90 text-surface-700 hover:text-rose-500 border-surface-200/60'"
              title="Wishlist"
            >
              <Heart class="w-4 h-4" :fill="isInWishlist ? 'currentColor' : 'none'" />
            </button>
          </div>
        </div>
      </div>

      <!-- Right: Product Overview & Actions -->
      <div class="lg:col-span-5 space-y-6">
        <div>
          <!-- Category & Stock Status -->
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-xs uppercase font-extrabold tracking-wider text-brand-600 bg-brand-50 px-3 py-1 rounded-xl">
              {{ product.category || 'Tech & Lifestyle' }}
            </span>

            <span
              v-if="!isOutOfStock"
              class="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl flex items-center gap-1.5 border border-emerald-200/60"
            >
              <Check class="w-3.5 h-3.5 text-emerald-600" />
              In Stock ({{ product.stock ?? 10 }} units)
            </span>
            <span
              v-else
              class="text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-xl border border-rose-200/60"
            >
              Out of Stock
            </span>
          </div>

          <!-- Product Name -->
          <h1 class="text-2xl sm:text-3xl font-black text-surface-950 tracking-tight leading-tight">
            {{ product.name }}
          </h1>

          <!-- Reviews summary -->
          <div class="flex items-center gap-2 mt-3">
            <div class="flex items-center text-amber-400">
              <Star class="w-4 h-4 fill-current" />
              <Star class="w-4 h-4 fill-current" />
              <Star class="w-4 h-4 fill-current" />
              <Star class="w-4 h-4 fill-current" />
              <Star class="w-4 h-4 fill-current text-surface-200" />
            </div>
            <span class="text-xs font-bold text-surface-800">4.9</span>
            <span class="text-xs text-surface-400">• 38 Verified Reviews</span>
          </div>

          <!-- Price -->
          <div class="mt-4 flex items-baseline gap-3">
            <span class="text-3xl sm:text-4xl font-black text-surface-950 font-sans">
              ${{ formattedPrice }}
            </span>
            <span class="text-xs text-surface-500 font-medium">USD • Tax included at checkout</span>
          </div>
        </div>

        <!-- Description -->
        <p class="text-sm text-surface-600 leading-relaxed border-t border-b border-surface-200/70 py-4">
          {{ product.description || 'Crafted with premium materials and engineered for superior day-to-day performance. Each component is thoroughly tested to ensure high reliability and lasting value.' }}
        </p>

        <!-- Low Stock Alert -->
        <div v-if="isLowStock" class="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-2 text-xs font-bold text-amber-900">
          <Sparkles class="w-4 h-4 text-amber-600 animate-pulse" />
          <span>Hurry! Only {{ product.stock }} units remaining in stock.</span>
        </div>

        <!-- Quantity & Purchasing Options -->
        <div class="space-y-4 pt-2">
          <div class="flex items-center gap-4">
            <span class="text-xs font-bold uppercase tracking-wider text-surface-600">Quantity</span>
            <div class="flex items-center border border-surface-200 rounded-xl bg-surface-50 p-1">
              <button
                @click="quantity = Math.max(1, quantity - 1)"
                class="p-1.5 hover:bg-white text-surface-700 rounded-lg transition"
              >
                <Minus class="w-4 h-4" />
              </button>
              <span class="w-10 text-center text-sm font-bold text-surface-900">
                {{ quantity }}
              </span>
              <button
                @click="quantity++"
                class="p-1.5 hover:bg-white text-surface-700 rounded-lg transition"
              >
                <Plus class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row gap-3 pt-2">
            <!-- Add to Cart -->
            <button
              @click="handleAddToCart"
              :disabled="isOutOfStock"
              class="flex-1 py-3.5 px-6 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all shadow-md"
              :class="isOutOfStock ? 'bg-surface-300 cursor-not-allowed' : 'bg-surface-900 hover:bg-surface-800'"
            >
              <ShoppingBag class="w-4 h-4" />
              <span>{{ isOutOfStock ? 'Out of Stock' : 'Add to Cart' }}</span>
            </button>

            <!-- Buy Now -->
            <button
              @click="handleBuyNow"
              :disabled="isOutOfStock"
              class="flex-1 py-3.5 px-6 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all shadow-md"
              :class="isOutOfStock ? 'bg-surface-300 cursor-not-allowed' : 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/25'"
            >
              <span>Instant Checkout</span>
            </button>
          </div>
        </div>

        <!-- Trust Badges List -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-surface-200/80">
          <div class="p-3 bg-surface-50 rounded-xl border border-surface-200/60 text-center">
            <Truck class="w-5 h-5 text-brand-600 mx-auto mb-1" />
            <p class="text-[11px] font-bold text-surface-800">Fast Shipping</p>
            <p class="text-[10px] text-surface-500">Free over $100</p>
          </div>
          <div class="p-3 bg-surface-50 rounded-xl border border-surface-200/60 text-center">
            <ShieldCheck class="w-5 h-5 text-brand-600 mx-auto mb-1" />
            <p class="text-[11px] font-bold text-surface-800">1-Year Warranty</p>
            <p class="text-[10px] text-surface-500">Official guarantee</p>
          </div>
          <div class="p-3 bg-surface-50 rounded-xl border border-surface-200/60 text-center">
            <RotateCcw class="w-5 h-5 text-brand-600 mx-auto mb-1" />
            <p class="text-[11px] font-bold text-surface-800">30-Day Returns</p>
            <p class="text-[10px] text-surface-500">No hassle refund</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Details Accordion / Tabs Section -->
    <div class="bg-white rounded-3xl border border-surface-200 p-6 sm:p-8 shadow-soft">
      <div class="flex items-center gap-6 border-b border-surface-200 pb-4">
        <button
          @click="activeTab = 'overview'"
          class="text-sm font-bold pb-2 -mb-4 transition relative"
          :class="activeTab === 'overview' ? 'text-brand-600 border-b-2 border-brand-600' : 'text-surface-500 hover:text-surface-800'"
        >
          Product Overview
        </button>
        <button
          @click="activeTab = 'specs'"
          class="text-sm font-bold pb-2 -mb-4 transition relative"
          :class="activeTab === 'specs' ? 'text-brand-600 border-b-2 border-brand-600' : 'text-surface-500 hover:text-surface-800'"
        >
          Specifications
        </button>
        <button
          @click="activeTab = 'shipping'"
          class="text-sm font-bold pb-2 -mb-4 transition relative"
          :class="activeTab === 'shipping' ? 'text-brand-600 border-b-2 border-brand-600' : 'text-surface-500 hover:text-surface-800'"
        >
          Shipping & Returns
        </button>
      </div>

      <div class="pt-6">
        <div v-if="activeTab === 'overview'" class="space-y-4 text-xs sm:text-sm text-surface-600 leading-relaxed">
          <p>{{ product.description || 'Designed from scratch with high-grade components for reliable everyday performance.' }}</p>
          <ul class="list-disc list-inside space-y-1.5 text-surface-700">
            <li>Precision engineered architecture and ergonomic aesthetics</li>
            <li>Optimized power efficiency and robust construction</li>
            <li>Fully covered under our standard comprehensive hardware warranty</li>
          </ul>
        </div>

        <div v-if="activeTab === 'specs'" class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div class="p-3 bg-surface-50 rounded-xl flex justify-between">
            <span class="text-surface-500 font-medium">SKU / Identifier:</span>
            <span class="font-bold text-surface-800">HKT-{{ product.id }}</span>
          </div>
          <div class="p-3 bg-surface-50 rounded-xl flex justify-between">
            <span class="text-surface-500 font-medium">Category:</span>
            <span class="font-bold text-surface-800">{{ product.category || 'General' }}</span>
          </div>
          <div class="p-3 bg-surface-50 rounded-xl flex justify-between">
            <span class="text-surface-500 font-medium">Available Inventory:</span>
            <span class="font-bold text-surface-800">{{ product.stock }} units</span>
          </div>
          <div class="p-3 bg-surface-50 rounded-xl flex justify-between">
            <span class="text-surface-500 font-medium">Status:</span>
            <span class="font-bold text-emerald-600">{{ product.is_active ? 'Active Listing' : 'Archived' }}</span>
          </div>
        </div>

        <div v-if="activeTab === 'shipping'" class="space-y-3 text-xs sm:text-sm text-surface-600">
          <p>Orders are dispatched within 24 hours of confirmation. Orders exceeding $100 qualify for free tracked standard shipping worldwide.</p>
          <p>If you are not completely satisfied with your purchase, you may initiate a return within 30 days for a full refund or replacement.</p>
        </div>
      </div>
    </div>

    <!-- Related Products -->
    <div v-if="productStore.products.length > 1" class="space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-xl sm:text-2xl font-black text-surface-950">Similar Curated Items</h2>
        <router-link to="/products" class="text-xs font-bold text-brand-600 hover:text-brand-800">
          View All
        </router-link>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <ProductCard
          v-for="p in productStore.products.filter(item => item.id !== product.id).slice(0, 4)"
          :key="p.id"
          :product="p"
        />
      </div>
    </div>
  </div>
</template>
