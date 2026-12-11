import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'
import { useToastStore } from './toast'
import { useAuthStore } from './auth'
import { useCartStore } from './cart'

export const useCustomerStore = defineStore('customer', () => {
  const orders = ref([])
  const ordersMeta = ref({ current_page: 1, last_page: 1, total: 0, per_page: 15 })
  const ordersLoading = ref(false)
  const checkoutLoading = ref(false)
  const paymentLoading = ref(false)
  const profileLoading = ref(false)

  const placeOrder = async (payload) => {
    const toast = useToastStore()
    const authStore = useAuthStore()
    const cartStore = useCartStore()
    checkoutLoading.value = true

    try {
      const { data } = await api.post('/checkout', {
        ...payload,
        cart_token: cartStore.cartToken,
      })

      if (data.access_token && data.user) {
        authStore.setAuth(data.user, data.access_token)
      }

      cartStore.clearGuestCartToken()
      await cartStore.fetchCart()

      toast.success(data.message || 'Order placed successfully!')
      return { success: true, data }
    } catch (err) {
      const res = err.response?.data || {}
      const firstError =
        res.errors && typeof res.errors === 'object'
          ? Object.values(res.errors).flat()[0]
          : null
      toast.error(firstError || res.message || 'Checkout failed.')
      return {
        success: false,
        error: firstError || res.message,
        errors: res.errors || null,
      }
    } finally {
      checkoutLoading.value = false
    }
  }

  const payOrder = async (orderId, payload = {}) => {
    const toast = useToastStore()
    paymentLoading.value = true
    try {
      const { data } = await api.post(`/customer/orders/${orderId}/pay`, payload)
      const idx = orders.value.findIndex((o) => o.id === orderId)
      if (idx !== -1 && data.order) {
        orders.value[idx] = data.order
      }
      toast.success(data.message || 'Payment confirmed!')
      return { success: true, order: data.order }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Unable to process payment.')
      return { success: false, errors: res.errors || null }
    } finally {
      paymentLoading.value = false
    }
  }

  const fetchOrders = async (params = {}) => {
    const toast = useToastStore()
    ordersLoading.value = true
    try {
      const { data } = await api.get('/customer/orders', { params })
      orders.value = data.data || []
      ordersMeta.value = data.meta || { current_page: 1, last_page: 1, total: orders.value.length, per_page: 15 }
      return { success: true, data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load orders.')
      return { success: false }
    } finally {
      ordersLoading.value = false
    }
  }

  const fetchOrderDetail = async (idOrNumber) => {
    const toast = useToastStore()
    try {
      const { data } = await api.get(`/customer/orders/${idOrNumber}`)
      return { success: true, order: data.data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load order details.')
      return { success: false }
    }
  }

  const cancelOrder = async (orderId) => {
    const toast = useToastStore()
    try {
      const { data } = await api.post(`/customer/orders/${orderId}/cancel`)
      const idx = orders.value.findIndex((o) => o.id === orderId)
      if (idx !== -1 && data.order) {
        orders.value[idx] = data.order
      }
      toast.success(data.message || 'Order cancelled.')
      return { success: true, order: data.order }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Unable to cancel order.')
      return { success: false }
    }
  }

  const fetchProfile = async () => {
    const authStore = useAuthStore()
    profileLoading.value = true
    try {
      const { data } = await api.get('/customer/profile')
      if (data.user) {
        authStore.setAuth(data.user, authStore.token)
      }
      return { success: true, user: data.user }
    } catch {
      return { success: false }
    } finally {
      profileLoading.value = false
    }
  }

  const updateProfile = async (payload) => {
    const authStore = useAuthStore()
    const toast = useToastStore()
    profileLoading.value = true
    try {
      const { data } = await api.patch('/customer/profile', payload)
      if (data.user) {
        authStore.setAuth(data.user, authStore.token)
      }
      toast.success(data.message || 'Profile updated!')
      return { success: true, user: data.user }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to update profile.')
      return { success: false, errors: res.errors || null }
    } finally {
      profileLoading.value = false
    }
  }

  const changePassword = async (payload) => {
    const toast = useToastStore()
    profileLoading.value = true
    try {
      const { data } = await api.post('/customer/profile/change-password', payload)
      toast.success(data.message || 'Password updated!')
      return { success: true }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to change password.')
      return { success: false, errors: res.errors || null }
    } finally {
      profileLoading.value = false
    }
  }

  return {
    orders,
    ordersMeta,
    ordersLoading,
    checkoutLoading,
    paymentLoading,
    profileLoading,
    placeOrder,
    payOrder,
    fetchOrders,
    fetchOrderDetail,
    cancelOrder,
    fetchProfile,
    updateProfile,
    changePassword,
  }
})
