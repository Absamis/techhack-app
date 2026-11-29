<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import Modal from '@/components/common/Modal.vue'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import {
  ShoppingBag,
  Heart,
  Plus,
  Minus,
  Check,
  ExternalLink,
  ShieldCheck,
  Truck
} from 'lucide-vue-next'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  product: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['close'])

const router = useRouter()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()

const quantity = ref(1)

const isInWishlist = computed(() => {
  return props.product ? wishlistStore.isInWishlist(props.product.id) : false
})

const isOutOfStock = computed(() => {
  return props.product?.stock !== null && props.product?.stock !== undefined && props.product?.stock <= 0
})

const handleAddToCart = () => {
  if (!props.product || isOutOfStock.value) return
  cartStore.addToCart(props.product, quantity.value, true)
  emit('close')
}

const handleToggleWishlist = () => {
  if (!props.product) return
  wishlistStore.toggleWishlist(props.product)
}

const navigateToDetail = () => {
  if (!props.product) return
  emit('close')
  router.push(`/products/${props.product.id}`)
}
</script>

<template>
  <Modal :show="show" maxWidth="max-w-3xl" @close="emit('close')">
    <div v-if="product" class="grid grid-cols-1 md:grid-cols-2 gap-6 p-2">
      <!-- Product Image -->
      <div class="aspect-square bg-surface-100 rounded-2xl overflow-hidden border border-surface-200/80 p-3 flex items-center justify-center">
        <img
          :src="product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'"
          :alt="product.name"
          class="w-full h-full object-cover rounded-xl"
        />
      </div>

      <!-- Product Info -->
      <div class="flex flex-col justify-between space-y-4">
        <div>
          <div class="flex items-center justify-between">
            <span class="text-xs uppercase font-extrabold tracking-wider text-brand-600 bg-brand-50 px-2.5 py-1 rounded-lg">
              {{ product.category || 'Lifestyle & Tech' }}
            </span>
            <span
              v-if="!isOutOfStock"
              class="text-xs font-semibold text-emerald-600 flex items-center gap-1"
            >
              <Check class="w-3.5 h-3.5" />
              In Stock ({{ product.stock ?? 10 }} units)
            </span>
            <span v-else class="text-xs font-semibold text-rose-500">
              Sold Out
            </span>
          </div>

          <h2 class="text-xl font-extrabold text-surface-900 mt-2">
            {{ product.name }}
          </h2>

          <div class="mt-2 text-2xl font-black text-surface-950 font-sans">
            ${{ parseFloat(product.price || 0).toFixed(2) }}
          </div>

          <p class="text-xs text-surface-600 leading-relaxed mt-3">
            {{ product.description || 'Engineered with premium components, designed for maximum reliability and aesthetic appeal. Experience modern e-commerce with instant order processing.' }}
          </p>
        </div>

        <!-- Quantity & Actions -->
        <div class="space-y-4 pt-4 border-t border-surface-100">
          <div class="flex items-center gap-4">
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

            <!-- Wishlist Button -->
            <button
              @click="handleToggleWishlist"
              class="p-2.5 rounded-xl border transition flex items-center justify-center gap-2 text-xs font-bold"
              :class="isInWishlist ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-surface-50 border-surface-200 text-surface-700 hover:text-rose-600'"
            >
              <Heart class="w-4 h-4" :fill="isInWishlist ? 'currentColor' : 'none'" />
              <span>{{ isInWishlist ? 'Saved' : 'Wishlist' }}</span>
            </button>
          </div>

          <!-- Add to Cart CTA -->
          <button
            @click="handleAddToCart"
            :disabled="isOutOfStock"
            class="w-full py-3 px-4 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 shadow-md transition"
            :class="isOutOfStock ? 'bg-surface-300 cursor-not-allowed' : 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/25'"
          >
            <ShoppingBag class="w-4 h-4" />
            <span>{{ isOutOfStock ? 'Item Out of Stock' : 'Add to Cart' }}</span>
          </button>

          <!-- View full detail page -->
          <button
            @click="navigateToDetail"
            class="w-full text-center text-xs text-surface-500 hover:text-brand-600 font-semibold flex items-center justify-center gap-1 transition"
          >
            <span>View Complete Specifications & Details</span>
            <ExternalLink class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  </Modal>
</template>
