<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  Tag,
  Check,
} from 'lucide-vue-next'

const router = useRouter()
const cartStore = useCartStore()

const couponCode = ref('')
const isApplyingCoupon = ref(false)

const handleApplyCoupon = () => {
  if (!couponCode.value.trim()) return
  isApplyingCoupon.value = true
  cartStore.applyCoupon(couponCode.value)
  couponCode.value = ''
  isApplyingCoupon.value = false
}

const goToCheckout = () => {
  cartStore.closeDrawer()
  router.push('/checkout')
}

const goToShop = () => {
  cartStore.closeDrawer()
  router.push('/products')
}
</script>

<template>
  <teleport to="body">
    <!-- Backdrop -->
    <transition name="drawer-backdrop">
      <div
        v-if="cartStore.isDrawerOpen"
        class="fixed inset-0 z-50 bg-surface-950/60 backdrop-blur-sm"
        @click="cartStore.closeDrawer"
      ></div>
    </transition>

    <!-- Slide-over Drawer Panel -->
    <transition name="drawer-slide">
      <div
        v-if="cartStore.isDrawerOpen"
        class="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col justify-between overflow-hidden"
      >
        <!-- Header -->
        <div class="px-6 py-5 border-b border-surface-100 flex items-center justify-between bg-surface-50/50">
          <div class="flex items-center gap-2.5">
            <div class="p-2 bg-brand-50 text-brand-600 rounded-xl">
              <ShoppingBag class="w-5 h-5" />
            </div>
            <div>
              <h3 class="text-base font-bold text-surface-900">Your Cart</h3>
              <p class="text-xs text-surface-500">
                {{ cartStore.totalItems }} {{ cartStore.totalItems === 1 ? 'item' : 'items' }} selected
              </p>
            </div>
          </div>
          <button
            @click="cartStore.closeDrawer"
            class="p-2 text-surface-400 hover:text-surface-700 hover:bg-surface-100 rounded-xl transition"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Free shipping progress bar -->
        <div class="px-6 py-3 bg-brand-50/70 border-b border-brand-100 text-xs">
          <div class="flex items-center justify-between mb-1.5 font-medium text-brand-950">
            <span v-if="cartStore.amountToFreeShipping > 0" class="flex items-center gap-1.5">
              <Sparkles class="w-3.5 h-3.5 text-brand-600" />
              Add <strong class="font-bold text-brand-700">${{ cartStore.amountToFreeShipping.toFixed(2) }}</strong> more for <strong>FREE shipping</strong>
            </span>
            <span v-else class="text-emerald-700 font-bold flex items-center gap-1">
              <Check class="w-4 h-4 text-emerald-600" />
              You've unlocked FREE standard delivery!
            </span>
            <span class="font-semibold text-brand-700">{{ cartStore.freeShippingProgress }}%</span>
          </div>
          <div class="w-full bg-brand-200/60 rounded-full h-1.5 overflow-hidden">
            <div
              class="h-full bg-brand-600 rounded-full transition-all duration-500"
              :style="{ width: `${cartStore.freeShippingProgress}%` }"
            ></div>
          </div>
        </div>

        <!-- Cart Items List (Scrollable) -->
        <div class="flex-1 overflow-y-auto px-6 py-4 divide-y divide-surface-100">
          <div v-if="cartStore.items.length === 0" class="h-full flex flex-col items-center justify-center text-center py-12">
            <div class="w-16 h-16 rounded-3xl bg-surface-100 text-surface-400 flex items-center justify-center mb-4">
              <ShoppingBag class="w-8 h-8" />
            </div>
            <h4 class="text-base font-bold text-surface-800">Your cart is empty</h4>
            <p class="text-xs text-surface-500 mt-1 max-w-xs">
              Explore our tech & lifestyle catalog to find cutting-edge products you'll love.
            </p>
            <button
              @click="goToShop"
              class="mt-6 px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-700 transition shadow-sm"
            >
              Start Shopping Now
            </button>
          </div>

          <div
            v-for="item in cartStore.items"
            :key="item.product.id"
            class="py-4 flex gap-4 items-center group"
          >
            <!-- Product Image -->
            <div class="w-20 h-20 rounded-xl bg-surface-100 overflow-hidden flex-shrink-0 border border-surface-200/80 p-1">
              <img
                :src="item.product.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80'"
                :alt="item.product.name"
                class="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                @error="$event.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80'"
              />
            </div>

            <!-- Details -->
            <div class="flex-1 min-w-0">
              <span class="text-[10px] uppercase font-bold tracking-wider text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
                {{ item.product.category || 'General' }}
              </span>
              <h5 class="text-sm font-semibold text-surface-900 truncate mt-1">
                {{ item.product.name }}
              </h5>
              <div class="text-xs font-bold text-surface-900 mt-0.5">
                ${{ (parseFloat(item.product.price) * item.quantity).toFixed(2) }}
                <span class="text-[11px] font-normal text-surface-400 ml-1">
                  (${{ parseFloat(item.product.price).toFixed(2) }} each)
                </span>
              </div>

              <!-- Quantity Selector -->
              <div class="flex items-center gap-3 mt-2.5">
                <div class="flex items-center border border-surface-200 rounded-lg bg-surface-50">
                  <button
                    @click="cartStore.updateQuantity(item.product.id, item.quantity - 1)"
                    class="p-1 hover:bg-white text-surface-600 rounded-l transition"
                    title="Decrease"
                  >
                    <Minus class="w-3.5 h-3.5" />
                  </button>
                  <span class="w-8 text-center text-xs font-bold text-surface-800">
                    {{ item.quantity }}
                  </span>
                  <button
                    @click="cartStore.updateQuantity(item.product.id, item.quantity + 1)"
                    class="p-1 hover:bg-white text-surface-600 rounded-r transition"
                    title="Increase"
                  >
                    <Plus class="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  @click="cartStore.removeFromCart(item.product.id)"
                  class="text-surface-400 hover:text-rose-500 transition p-1"
                  title="Remove item"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer / Checkout Breakdown -->
        <div v-if="cartStore.items.length > 0" class="border-t border-surface-200 bg-surface-50/80 p-6 space-y-4">
          <!-- Coupon input -->
          <div v-if="!cartStore.appliedCoupon" class="flex gap-2">
            <div class="relative flex-1">
              <Tag class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
              <input
                type="text"
                v-model="couponCode"
                placeholder="Promo code (e.g. HACKIT10)"
                class="w-full bg-white border border-surface-200 rounded-xl pl-9 pr-3 py-2 text-xs uppercase placeholder-normal text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
            <button
              @click="handleApplyCoupon"
              class="px-4 py-2 bg-surface-900 hover:bg-surface-800 text-white text-xs font-bold rounded-xl transition"
            >
              Apply
            </button>
          </div>
          <div v-else class="flex items-center justify-between bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl px-3 py-2 text-xs">
            <span class="font-medium">Coupon <strong>{{ cartStore.appliedCoupon }}</strong> ({{ cartStore.couponDiscount }}% OFF)</span>
            <button @click="cartStore.removeCoupon" class="text-emerald-700 hover:text-emerald-950 font-bold underline">
              Remove
            </button>
          </div>

          <!-- Price summary -->
          <div class="space-y-1.5 text-xs text-surface-600">
            <div class="flex justify-between">
              <span>Subtotal</span>
              <span class="font-medium text-surface-900">${{ cartStore.subtotal.toFixed(2) }}</span>
            </div>
            <div v-if="cartStore.discountAmount > 0" class="flex justify-between text-emerald-600 font-medium">
              <span>Promo Discount ({{ cartStore.couponDiscount }}%)</span>
              <span>-${{ cartStore.discountAmount.toFixed(2) }}</span>
            </div>
            <div class="flex justify-between">
              <span>Standard Shipping</span>
              <span class="font-medium text-surface-900">
                {{ cartStore.shippingCost === 0 ? 'FREE' : `$${cartStore.shippingCost.toFixed(2)}` }}
              </span>
            </div>
            <div class="flex justify-between">
              <span>Estimated Tax (8%)</span>
              <span class="font-medium text-surface-900">${{ cartStore.estimatedTax.toFixed(2) }}</span>
            </div>
            <div class="pt-2 border-t border-surface-200 flex justify-between text-base font-extrabold text-surface-950">
              <span>Total</span>
              <span class="text-brand-600">${{ cartStore.grandTotal.toFixed(2) }}</span>
            </div>
          </div>

          <!-- Checkout CTA -->
          <div class="space-y-2 pt-2">
            <button
              @click="goToCheckout"
              class="w-full bg-brand-600 hover:bg-brand-700 text-white py-3 px-4 rounded-xl font-bold text-sm shadow-md shadow-brand-500/25 flex items-center justify-center gap-2 transition group"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <router-link
              to="/cart"
              @click="cartStore.closeDrawer"
              class="block text-center text-xs text-surface-500 hover:text-surface-900 font-medium py-1 transition"
            >
              View Detailed Cart Page
            </router-link>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<style scoped>
.drawer-backdrop-enter-active,
.drawer-backdrop-leave-active {
  transition: opacity 0.3s ease;
}
.drawer-backdrop-enter-from,
.drawer-backdrop-leave-to {
  opacity: 0;
}

.drawer-slide-enter-active,
.drawer-slide-leave-active {
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}
.drawer-slide-enter-from,
.drawer-slide-leave-to {
  transform: translateX(100%);
}
</style>
