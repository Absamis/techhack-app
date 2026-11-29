<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Tag,
  Check,
  ChevronLeft,
} from 'lucide-vue-next'

const router = useRouter()
const cartStore = useCartStore()

const couponInput = ref('')

const handleApplyCoupon = () => {
  if (!couponInput.value.trim()) return
  cartStore.applyCoupon(couponInput.value)
  couponInput.value = ''
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
    <!-- Header -->
    <div class="border-b border-surface-200 pb-6">
      <h1 class="text-3xl font-black text-surface-950 tracking-tight">Shopping Bag</h1>
      <p class="text-xs text-surface-500 mt-1">
        Review your chosen items before checking out securely
      </p>
    </div>

    <!-- Empty State -->
    <div
      v-if="cartStore.items.length === 0"
      class="bg-white rounded-3xl p-16 text-center border border-surface-200 shadow-soft max-w-lg mx-auto space-y-4"
    >
      <div class="w-20 h-20 rounded-3xl bg-surface-100 text-surface-400 flex items-center justify-center mx-auto">
        <ShoppingBag class="w-10 h-10" />
      </div>
      <h3 class="text-xl font-bold text-surface-900">Your shopping bag is empty</h3>
      <p class="text-xs text-surface-500 max-w-sm mx-auto">
        Discover new arrivals, high-performance audio, and essentials designed to elevate your everyday setup.
      </p>
      <router-link
        to="/products"
        class="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
      >
        <span>Explore Collection</span>
        <ArrowRight class="w-4 h-4" />
      </router-link>
    </div>

    <!-- Active Cart Content -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Left: Line items -->
      <div class="lg:col-span-8 space-y-4">
        <!-- Free shipping bar -->
        <div class="p-4 bg-brand-50/80 border border-brand-200/80 rounded-2xl text-xs">
          <div class="flex items-center justify-between font-medium text-brand-950 mb-2">
            <span v-if="cartStore.amountToFreeShipping > 0" class="flex items-center gap-1.5">
              <Sparkles class="w-4 h-4 text-brand-600" />
              Add <strong class="text-brand-700 font-bold">${{ cartStore.amountToFreeShipping.toFixed(2) }}</strong> more to enjoy <strong>FREE shipping</strong>!
            </span>
            <span v-else class="text-emerald-700 font-bold flex items-center gap-1.5">
              <Check class="w-4 h-4 text-emerald-600" />
              Congratulations! You've unlocked FREE standard delivery.
            </span>
            <span class="font-bold text-brand-700">{{ cartStore.freeShippingProgress }}%</span>
          </div>
          <div class="w-full bg-brand-200/60 rounded-full h-2 overflow-hidden">
            <div
              class="h-full bg-brand-600 rounded-full transition-all duration-500"
              :style="{ width: `${cartStore.freeShippingProgress}%` }"
            ></div>
          </div>
        </div>

        <!-- Items Table Container -->
        <div class="bg-white rounded-3xl border border-surface-200 shadow-soft overflow-hidden divide-y divide-surface-100">
          <div
            v-for="item in cartStore.items"
            :key="item.product.id"
            class="p-6 flex flex-col sm:flex-row items-center gap-6 group"
          >
            <!-- Thumbnail -->
            <div class="w-24 h-24 rounded-2xl bg-surface-100 overflow-hidden flex-shrink-0 border border-surface-200/80 p-2">
              <img
                :src="item.product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&q=80'"
                :alt="item.product.name"
                class="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
              />
            </div>

            <!-- Details -->
            <div class="flex-1 min-w-0 text-center sm:text-left">
              <span class="text-[10px] uppercase font-bold tracking-wider text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md">
                {{ item.product.category || 'Lifestyle' }}
              </span>
              <h3 class="text-base font-bold text-surface-900 mt-1 truncate">
                {{ item.product.name }}
              </h3>
              <p class="text-xs text-surface-400 mt-0.5 font-medium">
                Unit price: ${{ parseFloat(item.product.price).toFixed(2) }}
              </p>
            </div>

            <!-- Quantity Selector -->
            <div class="flex items-center border border-surface-200 rounded-xl bg-surface-50 p-1">
              <button
                @click="cartStore.updateQuantity(item.product.id, item.quantity - 1)"
                class="p-1.5 hover:bg-white text-surface-700 rounded-lg transition"
              >
                <Minus class="w-3.5 h-3.5" />
              </button>
              <span class="w-10 text-center text-xs font-bold text-surface-900">
                {{ item.quantity }}
              </span>
              <button
                @click="cartStore.updateQuantity(item.product.id, item.quantity + 1)"
                class="p-1.5 hover:bg-white text-surface-700 rounded-lg transition"
              >
                <Plus class="w-3.5 h-3.5" />
              </button>
            </div>

            <!-- Line Total -->
            <div class="text-right min-w-[5rem]">
              <span class="text-base font-black text-surface-950 font-sans">
                ${{ (parseFloat(item.product.price) * item.quantity).toFixed(2) }}
              </span>
            </div>

            <!-- Remove Button -->
            <button
              @click="cartStore.removeFromCart(item.product.id)"
              class="text-surface-400 hover:text-rose-500 p-2 rounded-xl transition"
              title="Delete item"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between pt-2">
          <router-link
            to="/products"
            class="text-xs font-bold text-surface-600 hover:text-surface-950 flex items-center gap-1 transition"
          >
            <ChevronLeft class="w-4 h-4" />
            <span>Continue Shopping</span>
          </router-link>

          <button
            @click="cartStore.clearCart"
            class="text-xs text-rose-500 hover:text-rose-700 font-semibold transition"
          >
            Empty Entire Bag
          </button>
        </div>
      </div>

      <!-- Right: Summary Card -->
      <div class="lg:col-span-4 space-y-6">
        <div class="bg-white rounded-3xl border border-surface-200 p-6 shadow-soft space-y-6">
          <h2 class="text-lg font-bold text-surface-900 pb-3 border-b border-surface-100">
            Order Summary
          </h2>

          <!-- Promo Code -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-500 mb-2">Discount Code</label>
            <div v-if="!cartStore.appliedCoupon" class="flex gap-2">
              <div class="relative flex-1">
                <Tag class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
                <input
                  type="text"
                  v-model="couponInput"
                  placeholder="e.g. HACKIT10"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-9 pr-3 py-2 text-xs uppercase placeholder-normal text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
              <button
                @click="handleApplyCoupon"
                class="px-4 py-2 bg-surface-900 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition shadow-sm"
              >
                Apply
              </button>
            </div>
            <div v-else class="flex items-center justify-between bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-xs">
              <span class="font-medium">Coupon <strong>{{ cartStore.appliedCoupon }}</strong> ({{ cartStore.couponDiscount }}% OFF)</span>
              <button @click="cartStore.removeCoupon" class="text-emerald-700 hover:text-emerald-950 font-bold underline">
                Remove
              </button>
            </div>
          </div>

          <!-- Price Calculations -->
          <div class="space-y-3 text-xs text-surface-600 border-t border-surface-100 pt-4">
            <div class="flex justify-between">
              <span>Subtotal</span>
              <span class="font-bold text-surface-900">${{ cartStore.subtotal.toFixed(2) }}</span>
            </div>
            <div v-if="cartStore.discountAmount > 0" class="flex justify-between text-emerald-600 font-semibold">
              <span>Coupon Discount ({{ cartStore.couponDiscount }}%)</span>
              <span>-${{ cartStore.discountAmount.toFixed(2) }}</span>
            </div>
            <div class="flex justify-between">
              <span>Standard Delivery</span>
              <span class="font-bold text-surface-900">
                {{ cartStore.shippingCost === 0 ? 'FREE' : `$${cartStore.shippingCost.toFixed(2)}` }}
              </span>
            </div>
            <div class="flex justify-between">
              <span>Estimated Sales Tax (8%)</span>
              <span class="font-bold text-surface-900">${{ cartStore.estimatedTax.toFixed(2) }}</span>
            </div>

            <div class="pt-3 border-t border-surface-200 flex justify-between text-lg font-black text-surface-950 font-sans">
              <span>Grand Total</span>
              <span class="text-brand-600">${{ cartStore.grandTotal.toFixed(2) }}</span>
            </div>
          </div>

          <!-- Checkout CTA -->
          <button
            @click="router.push('/checkout')"
            class="w-full py-4 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold text-sm shadow-md shadow-brand-500/25 flex items-center justify-center gap-2 group transition"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <!-- Security note -->
          <div class="flex items-center justify-center gap-2 text-xs text-surface-400 pt-2">
            <ShieldCheck class="w-4 h-4 text-emerald-500" />
            <span>Guaranteed Safe & Secure Checkout</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
