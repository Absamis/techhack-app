import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useToastStore } from './toast'

export const useCartStore = defineStore('cart', () => {
  const items = ref(JSON.parse(localStorage.getItem('hackit_cart') || '[]'))
  const isDrawerOpen = ref(false)
  const appliedCoupon = ref(JSON.parse(localStorage.getItem('hackit_coupon') || 'null'))
  const couponDiscount = ref(Number(localStorage.getItem('hackit_discount') || 0))

  // Sync with localStorage
  watch(
    items,
    (newItems) => {
      localStorage.setItem('hackit_cart', JSON.stringify(newItems))
    },
    { deep: true }
  )

  const totalItems = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const subtotal = computed(() => {
    return items.value.reduce((sum, item) => {
      const price = parseFloat(item.product?.price || 0)
      return sum + price * item.quantity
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

  const addToCart = (product, quantity = 1, showDrawer = true) => {
    const toast = useToastStore()
    if (!product || !product.id) return

    // Verify stock
    const existingIndex = items.value.findIndex((item) => item.product.id === product.id)
    const availableStock = product.stock ?? 999

    let currentQtyInCart = 0
    if (existingIndex > -1) {
      currentQtyInCart = items.value[existingIndex].quantity
    }

    if (currentQtyInCart + quantity > availableStock) {
      toast.warning(`Sorry, only ${availableStock} items are available in stock.`)
      return false
    }

    if (existingIndex > -1) {
      items.value[existingIndex].quantity += quantity
    } else {
      items.value.push({
        product: { ...product },
        quantity,
      })
    }

    toast.success(`"${product.name}" added to cart!`)

    if (showDrawer) {
      openDrawer()
    }

    return true
  }

  const updateQuantity = (productId, quantity) => {
    const toast = useToastStore()
    const item = items.value.find((i) => i.product.id === productId)
    if (!item) return

    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }

    const availableStock = item.product.stock ?? 999
    if (quantity > availableStock) {
      toast.warning(`Only ${availableStock} units available.`)
      item.quantity = availableStock
      return
    }

    item.quantity = quantity
  }

  const removeFromCart = (productId) => {
    const toast = useToastStore()
    const index = items.value.findIndex((i) => i.product.id === productId)
    if (index > -1) {
      const removed = items.value[index]
      items.value.splice(index, 1)
      toast.info(`"${removed.product.name}" removed from cart.`)
    }
  }

  const clearCart = () => {
    items.value = []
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
    } else if (trimmed === 'HACKIT20' || trimmed === 'WELCOME20') {
      appliedCoupon.value = trimmed
      couponDiscount.value = 20
      localStorage.setItem('hackit_coupon', JSON.stringify(trimmed))
      localStorage.setItem('hackit_discount', '20')
      toast.success(`Coupon ${trimmed} applied! 20% discount added.`)
      return true
    } else {
      toast.error('Invalid coupon code. Try "HACKIT10" or "WELCOME20"')
      return false
    }
  }

  const removeCoupon = () => {
    appliedCoupon.value = null
    couponDiscount.value = 0
    localStorage.removeItem('hackit_coupon')
    localStorage.removeItem('hackit_discount')
  }

  return {
    items,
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
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
  }
})
