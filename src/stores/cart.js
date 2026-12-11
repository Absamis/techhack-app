import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import api from '@/services/api'
import { useToastStore } from './toast'

export const useCartStore = defineStore('cart', () => {
  const items = ref([])
  const cartToken = ref(localStorage.getItem('guest_cart_token') || null)
  const serverSubtotal = ref(0)
  const loading = ref(false)
  const isDrawerOpen = ref(false)
  const appliedCoupon = ref(JSON.parse(localStorage.getItem('hackit_coupon') || 'null'))
  const couponDiscount = ref(Number(localStorage.getItem('hackit_discount') || 0))

  const applyServerCart = (cartData) => {
    if (!cartData) return
    items.value = cartData.items || []
    serverSubtotal.value = Number(cartData.subtotal ?? 0)
    if (cartData.cart_token) {
      cartToken.value = cartData.cart_token
      localStorage.setItem('guest_cart_token', cartData.cart_token)
    }
  }

  const clearGuestCartToken = () => {
    cartToken.value = null
    localStorage.removeItem('guest_cart_token')
  }

  const totalItems = computed(() =>
    items.value.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
  )

  const subtotal = computed(() => {
    if (items.value.length === 0) return 0
    return items.value.reduce((sum, item) => {
      const price = parseFloat(item.unit_price ?? item.product?.price ?? 0)
      return sum + price * (Number(item.quantity) || 0)
    }, 0)
  })

  // Free shipping threshold at $100
  const freeShippingThreshold = 100
  const amountToFreeShipping = computed(() => {
    const remaining = freeShippingThreshold - subtotal.value
    return remaining > 0 ? remaining : 0
  })

  const freeShippingProgress = computed(() => {
    if (subtotal.value >= freeShippingThreshold) return 100
    return Math.min(100, Math.round((subtotal.value / freeShippingThreshold) * 100))
  })

  const shippingCost = computed(() => {
    if (items.value.length === 0) return 0
    return subtotal.value >= freeShippingThreshold ? 0 : 10
  })

  const discountAmount = computed(() => {
    if (!appliedCoupon.value || couponDiscount.value <= 0) return 0
    return (subtotal.value * couponDiscount.value) / 100
  })

  const estimatedTax = computed(() => {
    const taxableAmount = Math.max(0, subtotal.value - discountAmount.value)
    return taxableAmount * 0.08
  })

  const grandTotal = computed(() => {
    if (items.value.length === 0) return 0
    return Math.max(0, subtotal.value - discountAmount.value) + shippingCost.value + estimatedTax.value
  })

  const openDrawer = () => {
    isDrawerOpen.value = true
  }

  const closeDrawer = () => {
    isDrawerOpen.value = false
  }

  const toggleDrawer = () => {
    isDrawerOpen.value = !isDrawerOpen.value
  }

  const fetchCart = async () => {
    loading.value = true
    try {
      const { data } = await api.get('/cart')
      applyServerCart(data.cart)
      return data.cart
    } catch {
      return null
    } finally {
      loading.value = false
    }
  }

  const addToCart = async (product, quantity = 1, showDrawer = true) => {
    const toast = useToastStore()
    if (!product || !product.id) return false

    try {
      const { data } = await api.post('/cart/items', {
        product_id: product.id,
        quantity,
        cart_token: cartToken.value,
      })
      applyServerCart(data.cart)
      toast.success(`"${product.name}" added to cart!`)
      if (showDrawer) {
        openDrawer()
      }
      return true
    } catch (err) {
      const msg =
        err.response?.data?.errors?.quantity?.[0] ||
        err.response?.data?.errors?.product_id?.[0] ||
        err.response?.data?.message ||
        'Unable to add product to cart.'
      toast.warning(msg)
      return false
    }
  }

  const findCartItem = (productIdOrItemId) => {
    return items.value.find(
      (i) => i.product_id === productIdOrItemId || i.product?.id === productIdOrItemId || i.id === productIdOrItemId
    )
  }

  const updateQuantity = async (productId, quantity) => {
    const toast = useToastStore()
    const item = findCartItem(productId)
    if (!item) return false

    if (quantity <= 0) {
      return removeFromCart(productId)
    }

    try {
      const { data } = await api.patch(`/cart/items/${item.id}`, {
        quantity,
        cart_token: cartToken.value,
      })
      applyServerCart(data.cart)
      return true
    } catch (err) {
      const msg =
        err.response?.data?.errors?.quantity?.[0] ||
        err.response?.data?.message ||
        'Unable to update quantity.'
      toast.warning(msg)
      return false
    }
  }

  const removeFromCart = async (productId) => {
    const toast = useToastStore()
    const item = findCartItem(productId)
    if (!item) return false

    const removedName = item.product?.name || 'Item'
    try {
      const { data } = await api.delete(`/cart/items/${item.id}`, {
        data: { cart_token: cartToken.value },
      })
      applyServerCart(data.cart)
      toast.info(`"${removedName}" removed from cart.`)
      return true
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to remove item.')
      return false
    }
  }

  const clearCart = async () => {
    try {
      const { data } = await api.delete('/cart', {
        data: { cart_token: cartToken.value },
      })
      applyServerCart(data.cart)
    } catch {
      items.value = []
    }
    removeCoupon()
  }

  const applyCoupon = (code) => {
    const toast = useToastStore()
    const trimmed = code.trim().toUpperCase()

    if (trimmed === 'HACKIT10') {
      appliedCoupon.value = 'HACKIT10'
      couponDiscount.value = 10
      localStorage.setItem('hackit_coupon', JSON.stringify('HACKIT10'))
      localStorage.setItem('hackit_discount', '10')
      toast.success('Coupon HACKIT10 applied! 10% discount added.')
      return true
    }
    if (trimmed === 'HACKIT20' || trimmed === 'WELCOME20') {
      appliedCoupon.value = trimmed
      couponDiscount.value = 20
      localStorage.setItem('hackit_coupon', JSON.stringify(trimmed))
      localStorage.setItem('hackit_discount', '20')
      toast.success(`Coupon ${trimmed} applied! 20% discount added.`)
      return true
    }

    toast.error('Invalid coupon code. Try "HACKIT10" or "WELCOME20"')
    return false
  }

  const removeCoupon = () => {
    appliedCoupon.value = null
    couponDiscount.value = 0
    localStorage.removeItem('hackit_coupon')
    localStorage.removeItem('hackit_discount')
  }

  return {
    items,
    cartToken,
    loading,
    isDrawerOpen,
    totalItems,
    subtotal,
    freeShippingThreshold,
    amountToFreeShipping,
    freeShippingProgress,
    shippingCost,
    discountAmount,
    estimatedTax,
    grandTotal,
    appliedCoupon,
    couponDiscount,
    openDrawer,
    closeDrawer,
    toggleDrawer,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    clearGuestCartToken,
    applyCoupon,
    removeCoupon,
  }
})
