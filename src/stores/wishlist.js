import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { useCartStore } from './cart'
import { useToastStore } from './toast'

export const useWishlistStore = defineStore('wishlist', () => {
  const items = ref(JSON.parse(localStorage.getItem('hackit_wishlist') || '[]'))

  watch(
    items,
    (newItems) => {
      localStorage.setItem('hackit_wishlist', JSON.stringify(newItems))
    },
    { deep: true }
  )

  const isInWishlist = (productId) => {
    return items.value.some((p) => p.id === productId)
  }

  const toggleWishlist = (product) => {
    const toast = useToastStore()
    const index = items.value.findIndex((p) => p.id === product.id)
    if (index > -1) {
      items.value.splice(index, 1)
      toast.info(`"${product.name}" removed from wishlist.`)
      return false
    } else {
      items.value.push({ ...product })
      toast.success(`"${product.name}" saved to wishlist!`)
      return true
    }
  }

  const removeFromWishlist = (productId) => {
    const toast = useToastStore()
    const index = items.value.findIndex((p) => p.id === productId)
    if (index > -1) {
      const removed = items.value[index]
      items.value.splice(index, 1)
      toast.info(`"${removed.name}" removed from wishlist.`)
    }
  }

  const moveToCart = (product) => {
    const cart = useCartStore()
    const added = cart.addToCart(product, 1, false)
    if (added) {
      removeFromWishlist(product.id)
    }
  }

  return {
    items,
    isInWishlist,
    toggleWishlist,
    removeFromWishlist,
    moveToCart,
  }
})
