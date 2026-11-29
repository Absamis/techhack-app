<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import {
  Heart,
  ShoppingBag,
  Eye,
  Star,
  Check,
  AlertCircle
} from 'lucide-vue-next'

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['quick-view'])

const router = useRouter()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()

const isInWishlist = computed(() => wishlistStore.isInWishlist(props.product.id))

const isOutOfStock = computed(() => {
  return props.product.stock !== null && props.product.stock !== undefined && props.product.stock <= 0
})

const isLowStock = computed(() => {
  return props.product.stock !== null && props.product.stock > 0 && props.product.stock <= 5
})

const formattedPrice = computed(() => {
  return parseFloat(props.product.price || 0).toFixed(2)
})

const fallbackImage = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'

const handleAddToCart = (e) => {
  e.stopPropagation()
  if (isOutOfStock.value) return
  cartStore.addToCart(props.product, 1, true)
}

const handleToggleWishlist = (e) => {
  e.stopPropagation()
  wishlistStore.toggleWishlist(props.product)
}

const handleQuickView = (e) => {
  e.stopPropagation()
  emit('quick-view', props.product)
}

const navigateToDetail = () => {
  router.push(`/products/${props.product.id}`)
}
</script>

<template>
  <div
    @click="navigateToDetail"
    class="group relative bg-white rounded-2xl border border-surface-200/90 overflow-hidden shadow-soft hover:shadow-elevated transition-all duration-300 flex flex-col cursor-pointer"
  >
    <!-- Image Showcase Container -->
    <div class="relative aspect-square w-full bg-surface-100 overflow-hidden flex items-center justify-center p-4">
      <img
        :src="product.image_url || fallbackImage"
        :alt="product.name"
        class="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-500 rounded-xl"
        @error="$event.target.src = fallbackImage"
      />

      <!-- Badges: Category & Stock -->
      <div class="absolute top-3 left-3 flex flex-col gap-1 items-start z-10">
        <span
          v-if="product.category"
          class="bg-white/90 backdrop-blur-md text-surface-800 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-surface-200/60 shadow-sm"
        >
          {{ product.category }}
        </span>

        <span
          v-if="isOutOfStock"
          class="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm"
        >
          Out of Stock
        </span>
        <span
          v-else-if="isLowStock"
          class="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm"
        >
          Only {{ product.stock }} left!
        </span>
      </div>

      <!-- Quick Action Buttons on Image Hover -->
      <div class="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
        <!-- Wishlist Button -->
        <button
          @click="handleToggleWishlist"
          class="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 backdrop-blur-md shadow-sm"
          :class="isInWishlist ? 'bg-rose-50 text-rose-500 border border-rose-200' : 'bg-white/90 text-surface-600 hover:text-rose-500 hover:bg-white border border-surface-200/70'"
          title="Save to Wishlist"
        >
          <Heart class="w-4 h-4" :fill="isInWishlist ? 'currentColor' : 'none'" />
        </button>

        <!-- Quick View Button -->
        <button
          @click="handleQuickView"
          class="w-9 h-9 rounded-xl bg-white/90 hover:bg-white text-surface-600 hover:text-brand-600 flex items-center justify-center transition-all duration-200 backdrop-blur-md border border-surface-200/70 shadow-sm opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0"
          title="Quick View"
        >
          <Eye class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Card Content -->
    <div class="p-5 flex-1 flex flex-col justify-between">
      <div>
        <!-- Rating mock -->
        <div class="flex items-center gap-1.5 mb-1.5">
          <div class="flex items-center text-amber-400">
            <Star class="w-3.5 h-3.5 fill-current" />
            <Star class="w-3.5 h-3.5 fill-current" />
            <Star class="w-3.5 h-3.5 fill-current" />
            <Star class="w-3.5 h-3.5 fill-current" />
            <Star class="w-3.5 h-3.5 fill-current text-surface-200" />
          </div>
          <span class="text-[11px] font-semibold text-surface-400">4.8 (24)</span>
        </div>

        <!-- Title -->
        <h3 class="text-sm font-bold text-surface-900 group-hover:text-brand-600 transition-colors line-clamp-1 leading-snug">
          {{ product.name }}
        </h3>

        <!-- Description preview -->
        <p class="text-xs text-surface-500 line-clamp-2 mt-1 leading-relaxed">
          {{ product.description || 'Premium design with state-of-the-art materials crafted for everyday excellence.' }}
        </p>
      </div>

      <!-- Price & Add to Cart -->
      <div class="mt-4 pt-3 border-t border-surface-100 flex items-center justify-between">
        <div>
          <span class="text-xs text-surface-400 font-medium block">Price</span>
          <span class="text-lg font-extrabold text-surface-950 font-sans">
            ${{ formattedPrice }}
          </span>
        </div>

        <button
          @click="handleAddToCart"
          :disabled="isOutOfStock"
          class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
          :class="isOutOfStock ? 'bg-surface-200 text-surface-400 cursor-not-allowed' : 'bg-surface-900 hover:bg-brand-600 text-white active:scale-95 group-hover:shadow-brand-500/20'"
        >
          <ShoppingBag class="w-3.5 h-3.5" />
          <span>{{ isOutOfStock ? 'Sold Out' : 'Add' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
