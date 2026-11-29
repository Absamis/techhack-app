<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import {
  ShieldCheck,
  CreditCard,
  Lock,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
  Truck,
  Sparkles,
} from 'lucide-vue-next'

const router = useRouter()
const cartStore = useCartStore()
const authStore = useAuthStore()
const toast = useToastStore()

const isProcessing = ref(false)
const orderComplete = ref(false)
const orderId = ref('')

// Form fields
const form = ref({
  email: authStore.user?.email || '',
  firstName: authStore.user?.name?.split(' ')[0] || '',
  lastName: authStore.user?.name?.split(' ')[1] || '',
  address: '450 Silicon Parkway',
  city: 'San Francisco',
  state: 'CA',
  zip: '94107',
  country: 'United States',
  cardNumber: '•••• •••• •••• 4242',
  cardExpiry: '12/28',
  cardCvc: '888',
})

const handlePlaceOrder = async () => {
  if (cartStore.items.length === 0) {
    toast.error('Your cart is empty.')
    router.push('/products')
    return
  }

  if (!form.value.email || !form.value.firstName || !form.value.address) {
    toast.error('Please complete all required shipping fields.')
    return
  }

  isProcessing.value = true

  // Simulate network payment confirmation
  setTimeout(() => {
    isProcessing.value = false
    orderId.value = 'HKT-' + Math.floor(100000 + Math.random() * 900000)
    orderComplete.value = true
    cartStore.clearCart()
    toast.success('Your order has been placed successfully!')
  }, 1500)
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <!-- Success Confirmation State -->
    <div
      v-if="orderComplete"
      class="max-w-xl mx-auto bg-white rounded-3xl p-10 border border-surface-200 shadow-elevated text-center space-y-6"
    >
      <div class="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
        <CheckCircle2 class="w-8 h-8" />
      </div>

      <div>
        <span class="text-xs uppercase font-extrabold tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          Payment Confirmed
        </span>
        <h2 class="text-2xl font-black text-surface-950 mt-3">Thank you for your order!</h2>
        <p class="text-xs text-surface-500 mt-1">
          A receipt and tracking updates have been sent to <strong>{{ form.email }}</strong>.
        </p>
      </div>

      <div class="p-4 bg-surface-50 rounded-2xl border border-surface-200 text-left text-xs space-y-2">
        <div class="flex justify-between">
          <span class="text-surface-500">Order Number:</span>
          <span class="font-mono font-bold text-surface-900">{{ orderId }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-surface-500">Estimated Delivery:</span>
          <span class="font-bold text-surface-900">2 - 3 Business Days</span>
        </div>
        <div class="flex justify-between">
          <span class="text-surface-500">Shipping To:</span>
          <span class="font-bold text-surface-900">{{ form.address }}, {{ form.city }}</span>
        </div>
      </div>

      <div class="pt-2 flex flex-col sm:flex-row gap-3">
        <router-link
          to="/products"
          class="flex-1 py-3 px-5 bg-surface-900 hover:bg-surface-800 text-white rounded-xl text-xs font-bold transition shadow-sm text-center"
        >
          Continue Shopping
        </router-link>
        <router-link
          to="/"
          class="flex-1 py-3 px-5 bg-surface-100 hover:bg-surface-200 text-surface-800 rounded-xl text-xs font-bold transition text-center"
        >
          Return Home
        </router-link>
      </div>
    </div>

    <!-- Active Checkout Form -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      <!-- Left Column: Shipping & Payment details -->
      <div class="lg:col-span-7 space-y-8">
        <div>
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 mb-2">
            <CheckCircle2 class="w-3.5 h-3.5 text-emerald-600" />
            <span>Guest Checkout Enabled • No Account or Login Required</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-black text-surface-950 tracking-tight">Express Checkout</h1>
          <p class="text-xs text-surface-500 mt-1">Encrypted with 256-bit TLS security. Complete your order directly as a guest.</p>
        </div>

        <form @submit.prevent="handlePlaceOrder" class="space-y-6">
          <!-- Contact Info -->
          <div class="bg-white rounded-3xl border border-surface-200 p-6 shadow-soft space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-bold uppercase tracking-wider text-surface-900">1. Contact Information</h3>
              <span class="text-[11px] text-surface-400 font-medium">Guest or Registered</span>
            </div>
            <div>
              <label class="block text-xs font-semibold text-surface-600 mb-1">Email Address (For receipt & shipping updates)</label>
              <input
                type="email"
                v-model="form.email"
                required
                placeholder="buyer@example.com"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          <!-- Shipping Address -->
          <div class="bg-white rounded-3xl border border-surface-200 p-6 shadow-soft space-y-4">
            <h3 class="text-sm font-bold uppercase tracking-wider text-surface-900">2. Shipping Address</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-surface-600 mb-1">First Name</label>
                <input
                  type="text"
                  v-model="form.firstName"
                  required
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-surface-600 mb-1">Last Name</label>
                <input
                  type="text"
                  v-model="form.lastName"
                  required
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-surface-600 mb-1">Street Address</label>
              <input
                type="text"
                v-model="form.address"
                required
                class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-semibold text-surface-600 mb-1">City</label>
                <input
                  type="text"
                  v-model="form.city"
                  required
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-surface-600 mb-1">State / Province</label>
                <input
                  type="text"
                  v-model="form.state"
                  required
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-surface-600 mb-1">Postal Code</label>
                <input
                  type="text"
                  v-model="form.zip"
                  required
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          <!-- Payment Simulation -->
          <div class="bg-white rounded-3xl border border-surface-200 p-6 shadow-soft space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-bold uppercase tracking-wider text-surface-900">3. Payment Details</h3>
              <div class="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                <Lock class="w-3.5 h-3.5" />
                <span>Sanctum SSL</span>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-surface-600 mb-1">Card Number</label>
              <div class="relative">
                <input
                  type="text"
                  v-model="form.cardNumber"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-surface-900 font-mono"
                />
                <CreditCard class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-surface-600 mb-1">Expiration Date</label>
                <input
                  type="text"
                  v-model="form.cardExpiry"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 font-mono"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-surface-600 mb-1">Security Code (CVC)</label>
                <input
                  type="text"
                  v-model="form.cardCvc"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 font-mono"
                />
              </div>
            </div>
          </div>

          <!-- Place Order Button -->
          <button
            type="submit"
            :disabled="isProcessing"
            class="w-full py-4 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold text-sm shadow-md shadow-brand-500/25 flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            <span v-if="isProcessing" class="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
            <span>{{ isProcessing ? 'Authorizing Payment...' : `Complete Order ($${cartStore.grandTotal.toFixed(2)})` }}</span>
          </button>
        </form>
      </div>

      <!-- Right Column: Order Summary -->
      <div class="lg:col-span-5 bg-white rounded-3xl border border-surface-200 p-6 shadow-soft space-y-6">
        <h3 class="text-base font-bold text-surface-900 pb-3 border-b border-surface-100">
          Order Summary ({{ cartStore.totalItems }} items)
        </h3>

        <!-- Mini items list -->
        <div class="divide-y divide-surface-100 max-h-80 overflow-y-auto pr-1">
          <div
            v-for="item in cartStore.items"
            :key="item.product.id"
            class="py-3 flex items-center gap-3"
          >
            <div class="w-14 h-14 rounded-xl bg-surface-100 overflow-hidden flex-shrink-0 p-1 border border-surface-200/80">
              <img
                :src="item.product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80'"
                :alt="item.product.name"
                class="w-full h-full object-cover rounded-lg"
              />
            </div>
            <div class="flex-1 min-w-0">
              <h5 class="text-xs font-bold text-surface-900 truncate">{{ item.product.name }}</h5>
              <p class="text-[11px] text-surface-500">Qty: {{ item.quantity }}</p>
            </div>
            <span class="text-xs font-bold text-surface-950 font-sans">
              ${{ (parseFloat(item.product.price) * item.quantity).toFixed(2) }}
            </span>
          </div>
        </div>

        <!-- Price breakdown -->
        <div class="space-y-2 text-xs text-surface-600 border-t border-surface-100 pt-4">
          <div class="flex justify-between">
            <span>Subtotal</span>
            <span class="font-bold text-surface-900">${{ cartStore.subtotal.toFixed(2) }}</span>
          </div>
          <div v-if="cartStore.discountAmount > 0" class="flex justify-between text-emerald-600 font-semibold">
            <span>Coupon ({{ cartStore.appliedCoupon }})</span>
            <span>-${{ cartStore.discountAmount.toFixed(2) }}</span>
          </div>
          <div class="flex justify-between">
            <span>Shipping</span>
            <span class="font-bold text-surface-900">
              {{ cartStore.shippingCost === 0 ? 'FREE' : `$${cartStore.shippingCost.toFixed(2)}` }}
            </span>
          </div>
          <div class="flex justify-between">
            <span>Sales Tax (8%)</span>
            <span class="font-bold text-surface-900">${{ cartStore.estimatedTax.toFixed(2) }}</span>
          </div>
          <div class="pt-3 border-t border-surface-200 flex justify-between text-lg font-black text-surface-950 font-sans">
            <span>Total Due</span>
            <span class="text-brand-600">${{ cartStore.grandTotal.toFixed(2) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
