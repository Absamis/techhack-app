<script setup>
import { reactive, ref } from 'vue'
import { useCartStore } from '@/stores/cart'
import { useAuthStore } from '@/stores/auth'
import { useCustomerStore } from '@/stores/customer'
import PeearnsLocationPicker from '@/components/logistics/PeearnsLocationPicker.vue'
import {
  ShieldCheck,
  CreditCard,
  Lock,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
  Eye,
  EyeOff,
  Building2,
  Truck,
  UserCheck,
} from 'lucide-vue-next'

const cartStore = useCartStore()
const authStore = useAuthStore()
const customerStore = useCustomerStore()

const showPassword = ref(false)
const errors = ref({})
const checkoutStep = ref('details') // 'details' | 'payment' | 'confirmed'
const placedOrder = ref(null)

const form = reactive({
  customer_name: authStore.user?.name || '',
  customer_email: authStore.user?.email || '',
  customer_phone: authStore.user?.phone || '',
  password: '',
  shipping_address: '',
  shipping_city: '',
  shipping_state: '',
  shipping_country: 'Nigeria',
  peearns_location_id: null,
  peearns_location_name: '',
  notes: '',
  payment_method: 'card',
})

const fieldError = (key) => errors.value?.[key]?.[0] || ''

const handlePlaceOrder = async () => {
  errors.value = {}

  const payload = {
    customer_name: form.customer_name,
    customer_email: form.customer_email,
    customer_phone: form.customer_phone || null,
    shipping_address: form.shipping_address,
    shipping_city: form.shipping_city,
    shipping_state: form.shipping_state || null,
    shipping_country: form.shipping_country,
    peearns_location_id: form.peearns_location_id || null,
    peearns_location_name: form.peearns_location_name || null,
    notes: form.notes || null,
    payment_method: form.payment_method,
  }

  if (!authStore.isAuthenticated) {
    payload.password = form.password
  }

  const res = await customerStore.placeOrder(payload)
  if (res.success) {
    placedOrder.value = res.data.order
    checkoutStep.value = form.payment_method === 'pay_on_delivery' ? 'confirmed' : 'payment'
  } else if (res.errors) {
    errors.value = res.errors
  }
}

const handleCompletePayment = async () => {
  if (!placedOrder.value) return
  const res = await customerStore.payOrder(placedOrder.value.id, {
    payment_method: form.payment_method,
  })
  if (res.success) {
    placedOrder.value = res.order
    checkoutStep.value = 'confirmed'
  }
}

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val) || 0)
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <!-- Step 3: Confirmed Order / Payment Receipt -->
    <div
      v-if="checkoutStep === 'confirmed' && placedOrder"
      class="max-w-xl mx-auto bg-white rounded-3xl p-8 sm:p-10 border border-surface-200 shadow-elevated text-center space-y-6"
    >
      <div class="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
        <CheckCircle2 class="w-8 h-8" />
      </div>

      <div>
        <span class="text-xs uppercase font-extrabold tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          {{ placedOrder.payment_status === 'paid' ? 'Payment Confirmed' : 'Order Placed' }}
        </span>
        <h2 class="text-2xl font-black text-surface-950 mt-3">Thank you, {{ placedOrder.customer?.name }}!</h2>
        <p class="text-xs text-surface-500 mt-1">
          Your order is saved to your account (<strong>{{ placedOrder.customer?.email }}</strong>). You can sign in anytime to track fulfillment.
        </p>
      </div>

      <div class="p-4 bg-surface-50 rounded-2xl border border-surface-200 text-left text-xs space-y-2">
        <div class="flex justify-between">
          <span class="text-surface-500">Order Number:</span>
          <span class="font-mono font-bold text-surface-900">{{ placedOrder.order_number }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-surface-500">Payment Status:</span>
          <span class="font-bold capitalize text-surface-900">{{ placedOrder.payment_status }}</span>
        </div>
        <div v-if="placedOrder.payment_reference" class="flex justify-between">
          <span class="text-surface-500">Payment Reference:</span>
          <span class="font-mono font-bold text-surface-900">{{ placedOrder.payment_reference }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-surface-500">Total Amount:</span>
          <span class="font-extrabold text-brand-600">{{ formatCurrency(placedOrder.total) }}</span>
        </div>
      </div>

      <div class="pt-2 flex flex-col sm:flex-row gap-3">
        <router-link
          to="/orders"
          class="flex-1 py-3 px-5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-sm text-center"
        >
          View My Orders
        </router-link>
        <router-link
          to="/products"
          class="flex-1 py-3 px-5 bg-surface-100 hover:bg-surface-200 text-surface-800 rounded-xl text-xs font-bold transition text-center"
        >
          Continue Shopping
        </router-link>
      </div>
    </div>

    <!-- Step 2: Immediate Payment Step -->
    <div
      v-else-if="checkoutStep === 'payment' && placedOrder"
      class="max-w-xl mx-auto bg-white rounded-3xl p-8 sm:p-10 border border-surface-200 shadow-elevated space-y-6"
    >
      <div class="flex items-center justify-between border-b border-surface-100 pb-4">
        <div>
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-brand-600">Step 2 of 2 · Payment</span>
          <h2 class="text-xl font-black text-surface-950 mt-0.5">Complete Your Payment</h2>
        </div>
        <div class="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
          <Lock class="w-4 h-4" />
          <span>Secured</span>
        </div>
      </div>

      <div class="p-4 rounded-2xl bg-surface-50 border border-surface-200 space-y-2 text-xs">
        <div class="flex justify-between">
          <span class="text-surface-500">Order Reference</span>
          <span class="font-mono font-bold text-surface-900">{{ placedOrder.order_number }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-surface-500">Account</span>
          <span class="font-semibold text-surface-900">{{ placedOrder.customer?.email }}</span>
        </div>
        <div class="flex justify-between text-base font-black text-surface-950 pt-2 border-t border-surface-200">
          <span>Amount Due</span>
          <span class="text-brand-600">{{ formatCurrency(placedOrder.total) }}</span>
        </div>
      </div>

      <div class="space-y-2 max-h-48 overflow-y-auto divide-y divide-surface-100">
        <div
          v-for="item in placedOrder.items"
          :key="item.id"
          class="py-2.5 flex items-center justify-between text-xs"
        >
          <div>
            <p class="font-bold text-surface-900">{{ item.product_name }}</p>
            <p class="text-surface-500">
              Qty: {{ item.quantity }}
              <span v-if="item.vendor"> · Sold by {{ item.vendor.store_name }}</span>
            </p>
          </div>
          <span class="font-bold text-surface-900">{{ formatCurrency(item.subtotal) }}</span>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          @click="handleCompletePayment"
          :disabled="customerStore.paymentLoading"
          class="flex-1 py-3.5 px-5 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-brand-600/25 transition"
        >
          <CreditCard class="w-4 h-4" />
          <span>{{ customerStore.paymentLoading ? 'Confirming Payment...' : `Pay Now (${formatCurrency(placedOrder.total)})` }}</span>
        </button>

        <router-link
          to="/orders"
          class="py-3.5 px-4 bg-surface-100 hover:bg-surface-200 text-surface-700 rounded-xl text-xs font-bold text-center transition"
        >
          Pay Later
        </router-link>
      </div>
    </div>

    <!-- Empty Cart Fallback -->
    <div
      v-else-if="cartStore.items.length === 0"
      class="max-w-lg mx-auto bg-white rounded-3xl p-12 border border-surface-200 shadow-soft text-center space-y-4"
    >
      <div class="w-16 h-16 rounded-3xl bg-surface-100 text-surface-400 flex items-center justify-center mx-auto">
        <ShoppingBag class="w-8 h-8" />
      </div>
      <h2 class="text-xl font-bold text-surface-900">Your cart is empty</h2>
      <p class="text-xs text-surface-500">Add products to your cart before proceeding to checkout.</p>
      <router-link
        to="/products"
        class="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-xl text-xs font-bold"
      >
        <span>Browse Products</span>
        <ArrowRight class="w-4 h-4" />
      </router-link>
    </div>

    <!-- Step 1: Checkout Form with Inline Account Password -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      <div class="lg:col-span-7 space-y-6">
        <div>
          <div
            v-if="authStore.isAuthenticated"
            class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 mb-2"
          >
            <UserCheck class="w-3.5 h-3.5" />
            <span>Signed in as {{ authStore.user?.name }}</span>
          </div>
          <div
            v-else
            class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold border border-brand-200 mb-2"
          >
            <ShieldCheck class="w-3.5 h-3.5" />
            <span>One-Step Checkout · Create or verify your account inline</span>
          </div>

          <h1 class="text-2xl sm:text-3xl font-black text-surface-950 tracking-tight">Checkout</h1>
          <p class="text-xs text-surface-500 mt-1">
            Fill in your shipping details and proceed directly to payment without switching pages.
          </p>
        </div>

        <form @submit.prevent="handlePlaceOrder" class="space-y-6">
          <!-- Contact & Inline Password -->
          <div class="bg-white rounded-3xl border border-surface-200 p-6 shadow-soft space-y-4">
            <h3 class="text-sm font-bold uppercase tracking-wider text-surface-900">
              1. Contact & Account Details
            </h3>

            <div class="grid sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-surface-700 mb-1">Full Name *</label>
                <input
                  v-model="form.customer_name"
                  type="text"
                  required
                  placeholder="Chidi Nwosu"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
                <p v-if="fieldError('customer_name')" class="text-xs text-rose-600 mt-1">{{ fieldError('customer_name') }}</p>
              </div>

              <div>
                <label class="block text-xs font-semibold text-surface-700 mb-1">Phone Number</label>
                <input
                  v-model="form.customer_phone"
                  type="text"
                  placeholder="+234 800 000 0000"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-surface-700 mb-1">Email Address *</label>
              <input
                v-model="form.customer_email"
                type="email"
                required
                placeholder="you@example.com"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
              <p v-if="fieldError('customer_email')" class="text-xs text-rose-600 mt-1">{{ fieldError('customer_email') }}</p>
            </div>

            <div v-if="!authStore.isAuthenticated" class="pt-1">
              <label class="block text-xs font-semibold text-surface-700 mb-1">
                Account Password *
              </label>
              <div class="relative">
                <Lock class="w-4 h-4 text-surface-400 absolute left-3.5 top-3" />
                <input
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  placeholder="Min. 8 characters (or your existing password)"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-10 pr-10 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute right-3 top-2.5 p-1 text-surface-400 hover:text-surface-700"
                >
                  <EyeOff v-if="showPassword" class="w-4 h-4" />
                  <Eye v-else class="w-4 h-4" />
                </button>
              </div>
              <p class="text-[11px] text-surface-500 mt-1">
                Used to save your order history so you can sign in anytime to track orders & manage your profile.
              </p>
              <p v-if="fieldError('password')" class="text-xs text-rose-600 mt-1">{{ fieldError('password') }}</p>
            </div>
          </div>

          <!-- Shipping Address -->
          <div class="bg-white rounded-3xl border border-surface-200 p-6 shadow-soft space-y-4">
            <h3 class="text-sm font-bold uppercase tracking-wider text-surface-900">2. Shipping Address</h3>

            <div>
              <label class="block text-xs font-semibold text-surface-700 mb-1">Street Address *</label>
              <input
                v-model="form.shipping_address"
                type="text"
                required
                placeholder="14 Marina Street"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div class="grid sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-semibold text-surface-700 mb-1">City *</label>
                <input
                  v-model="form.shipping_city"
                  type="text"
                  required
                  placeholder="Lagos"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-surface-700 mb-1">State / Region</label>
                <input
                  v-model="form.shipping_state"
                  type="text"
                  placeholder="Lagos State"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-surface-700 mb-1">Country *</label>
                <input
                  v-model="form.shipping_country"
                  type="text"
                  required
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <PeearnsLocationPicker
                v-model="form.peearns_location_id"
                scope="customer"
                label="Peearns Delivery Drop-off Location (optional for Peearns dispatch)"
                placeholder="Select nearest Peearns drop-off point..."
                @select-location="form.peearns_location_name = $event?.label || ''"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-surface-700 mb-1">Order Notes (optional)</label>
              <textarea
                v-model="form.notes"
                rows="2"
                placeholder="Delivery instructions for the rider..."
                class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2 text-sm"
              ></textarea>
            </div>
          </div>

          <!-- Payment Method -->
          <div class="bg-white rounded-3xl border border-surface-200 p-6 shadow-soft space-y-3">
            <h3 class="text-sm font-bold uppercase tracking-wider text-surface-900">3. Payment Method</h3>
            <div class="grid sm:grid-cols-3 gap-3">
              <button
                type="button"
                @click="form.payment_method = 'card'"
                class="p-3.5 rounded-2xl border text-left transition"
                :class="form.payment_method === 'card' ? 'border-brand-600 bg-brand-50/70' : 'border-surface-200 hover:bg-surface-50'"
              >
                <CreditCard class="w-4 h-4 text-brand-600 mb-1.5" />
                <div class="text-xs font-bold text-surface-900">Card Payment</div>
                <div class="text-[11px] text-surface-500">Instant confirmation</div>
              </button>

              <button
                type="button"
                @click="form.payment_method = 'bank_transfer'"
                class="p-3.5 rounded-2xl border text-left transition"
                :class="form.payment_method === 'bank_transfer' ? 'border-brand-600 bg-brand-50/70' : 'border-surface-200 hover:bg-surface-50'"
              >
                <Building2 class="w-4 h-4 text-brand-600 mb-1.5" />
                <div class="text-xs font-bold text-surface-900">Bank Transfer</div>
                <div class="text-[11px] text-surface-500">Pay via transfer</div>
              </button>

              <button
                type="button"
                @click="form.payment_method = 'pay_on_delivery'"
                class="p-3.5 rounded-2xl border text-left transition"
                :class="form.payment_method === 'pay_on_delivery' ? 'border-brand-600 bg-brand-50/70' : 'border-surface-200 hover:bg-surface-50'"
              >
                <Truck class="w-4 h-4 text-brand-600 mb-1.5" />
                <div class="text-xs font-bold text-surface-900">Pay on Delivery</div>
                <div class="text-[11px] text-surface-500">Cash or POS</div>
              </button>
            </div>
          </div>

          <button
            type="submit"
            :disabled="customerStore.checkoutLoading"
            class="w-full py-4 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white rounded-2xl font-bold text-sm shadow-md shadow-brand-500/25 flex items-center justify-center gap-2 transition"
          >
            <span>
              {{
                customerStore.checkoutLoading
                  ? 'Placing Order...'
                  : form.payment_method === 'pay_on_delivery'
                    ? `Place Order (${formatCurrency(cartStore.subtotal)})`
                    : `Continue to Payment (${formatCurrency(cartStore.subtotal)})`
              }}
            </span>
            <ArrowRight class="w-4 h-4" />
          </button>
        </form>
      </div>

      <!-- Right Column: Cart Summary -->
      <div class="lg:col-span-5 bg-white rounded-3xl border border-surface-200 p-6 shadow-soft space-y-5">
        <h3 class="text-base font-bold text-surface-900 pb-3 border-b border-surface-100">
          Order Summary ({{ cartStore.totalItems }} items)
        </h3>

        <div class="divide-y divide-surface-100 max-h-80 overflow-y-auto pr-1">
          <div
            v-for="item in cartStore.items"
            :key="item.id || item.product?.id"
            class="py-3 flex items-center gap-3"
          >
            <div class="w-14 h-14 rounded-xl bg-surface-100 overflow-hidden flex-shrink-0 p-1 border border-surface-200/80">
              <img
                :src="item.product?.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80'"
                :alt="item.product?.name"
                class="w-full h-full object-cover rounded-lg"
              />
            </div>
            <div class="flex-1 min-w-0">
              <h5 class="text-xs font-bold text-surface-900 truncate">{{ item.product?.name }}</h5>
              <p class="text-[11px] text-surface-500">
                Qty: {{ item.quantity }}
                <span v-if="item.product?.vendor"> · {{ item.product.vendor.store_name }}</span>
              </p>
            </div>
            <span class="text-xs font-bold text-surface-950">
              {{ formatCurrency(item.line_subtotal ?? (parseFloat(item.product?.price || 0) * item.quantity)) }}
            </span>
          </div>
        </div>

        <div class="space-y-2 text-xs text-surface-600 border-t border-surface-100 pt-4">
          <div class="flex justify-between">
            <span>Subtotal</span>
            <span class="font-bold text-surface-900">{{ formatCurrency(cartStore.subtotal) }}</span>
          </div>
          <div class="flex justify-between">
            <span>Shipping</span>
            <span class="font-bold text-emerald-600">FREE</span>
          </div>
          <div class="pt-3 border-t border-surface-200 flex justify-between text-lg font-black text-surface-950">
            <span>Total Due</span>
            <span class="text-brand-600">{{ formatCurrency(cartStore.subtotal) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
