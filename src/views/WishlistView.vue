<script setup>
import { useWishlistStore } from '@/stores/wishlist'
import { useCartStore } from '@/stores/cart'
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Check,
  Star,
} from 'lucide-vue-next'

const wishlistStore = useWishlistStore()
const cartStore = useCartStore()

const moveAllToCart = () => {
  const itemsCopy = [...wishlistStore.items]
  itemsCopy.forEach((product) => {
    wishlistStore.moveToCart(product)
  })
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 pb-6">
      <div>
        <h1 class="text-3xl font-black text-surface-950 tracking-tight">Saved Wishlist</h1>
        <p class="text-xs text-surface-500 mt-1">
          Items you've bookmarked for your collection ({{ wishlistStore.items.length }} items)
        </p>
      </div>

      <button
        v-if="wishlistStore.items.length > 0"
        @click="moveAllToCart"
        class="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
      >
        <ShoppingBag class="w-4 h-4" />
        <span>Move All to Bag</span>
      </button>
    </div>

    <!-- Empty State -->
    <div
      v-if="wishlistStore.items.length === 0"
      class="bg-white rounded-3xl p-16 text-center border border-surface-200 shadow-soft max-w-lg mx-auto space-y-4"
    >
      <div class="w-20 h-20 rounded-3xl bg-rose-50 text-rose-400 flex items-center justify-center mx-auto">
        <Heart class="w-10 h-10" />
      </div>
      <h3 class="text-xl font-bold text-surface-900">Your wishlist is empty</h3>
      <p class="text-xs text-surface-500 max-w-sm mx-auto">
        Browse our curated electronics and lifestyle tech to save your favorites for later.
      </p>
      <router-link
        to="/products"
        class="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
      >
        <span>Explore Collection</span>
        <ArrowRight class="w-4 h-4" />
      </router-link>
    </div>

    <!-- Wishlist Grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div
        v-for="product in wishlistStore.items"
        :key="product.id"
        class="bg-white rounded-2xl border border-surface-200 overflow-hidden shadow-soft hover:shadow-elevated transition flex flex-col justify-between group"
      >
        <div class="relative aspect-square bg-surface-100 p-4 flex items-center justify-center">
          <img
            :src="product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'"
            :alt="product.name"
            class="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
          />
          <button
            @click="wishlistStore.removeFromWishlist(product.id)"
            class="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/90 text-surface-500 hover:text-rose-600 flex items-center justify-center transition shadow-sm"
            title="Remove from wishlist"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>

        <div class="p-5 flex-1 flex flex-col justify-between">
          <div>
            <span class="text-[10px] uppercase font-bold tracking-wider text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
              {{ product.category || 'Tech' }}
            </span>
            <h3 class="text-sm font-bold text-surface-900 mt-1 line-clamp-1">
              {{ product.name }}
            </h3>
            <p class="text-base font-black text-surface-950 font-sans mt-2">
              ${{ parseFloat(product.price || 0).toFixed(2) }}
            </p>
          </div>

          <div class="mt-4 pt-3 border-t border-surface-100 flex items-center gap-2">
            <button
              @click="wishlistStore.moveToCart(product)"
              class="flex-1 py-2 px-3 bg-surface-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
            >
              <ShoppingBag class="w-3.5 h-3.5" />
              <span>Move to Cart</span>
            </button>
            <router-link
              :to="`/products/${product.id}`"
              class="py-2 px-3 border border-surface-200 hover:bg-surface-50 text-surface-700 rounded-xl text-xs font-semibold transition"
            >
              View
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
