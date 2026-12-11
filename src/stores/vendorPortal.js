import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'
import { useToastStore } from './toast'
import { useVendorAuthStore } from './vendorAuth'

export const useVendorPortalStore = defineStore('vendorPortal', () => {
  const dashboard = ref(null)
  const dashboardLoading = ref(false)

  const products = ref([])
  const productsMeta = ref({ current_page: 1, last_page: 1, total: 0, per_page: 15 })
  const productsLoading = ref(false)

  const orders = ref([])
  const ordersMeta = ref({ current_page: 1, last_page: 1, total: 0, per_page: 15 })
  const ordersLoading = ref(false)

  const payout = ref(null)
  const profileLoading = ref(false)

  const fetchDashboard = async (params = {}) => {
    const toast = useToastStore()
    dashboardLoading.value = true
    try {
      const { data } = await api.get('/vendor/dashboard', { params })
      dashboard.value = data.data
      return { success: true, data: data.data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load dashboard metrics.')
      return { success: false }
    } finally {
      dashboardLoading.value = false
    }
  }

  const fetchProducts = async (params = {}) => {
    const toast = useToastStore()
    productsLoading.value = true
    try {
      const { data } = await api.get('/vendor/products', { params })
      products.value = data.data || []
      productsMeta.value = data.meta || { current_page: 1, last_page: 1, total: products.value.length, per_page: 15 }
      return { success: true, data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load products.')
      return { success: false }
    } finally {
      productsLoading.value = false
    }
  }

  const createProduct = async (payload) => {
    const toast = useToastStore()
    try {
      const { data } = await api.post('/vendor/products', payload)
      toast.success(data.message || 'Product created!')
      return { success: true, product: data.product }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to create product.')
      return { success: false, errors: res.errors || null }
    }
  }

  const updateProduct = async (productId, payload) => {
    const toast = useToastStore()
    try {
      const { data } = await api.patch(`/vendor/products/${productId}`, payload)
      const idx = products.value.findIndex((p) => p.id === productId)
      if (idx !== -1 && data.product) {
        products.value[idx] = data.product
      }
      toast.success(data.message || 'Product updated!')
      return { success: true, product: data.product }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to update product.')
      return { success: false, errors: res.errors || null }
    }
  }

  const updateProductStock = async (productId, payload) => {
    const toast = useToastStore()
    try {
      const { data } = await api.patch(`/vendor/products/${productId}/stock`, payload)
      const idx = products.value.findIndex((p) => p.id === productId)
      if (idx !== -1 && data.product) {
        products.value[idx] = data.product
      }
      toast.success(data.message || 'Stock updated!')
      return { success: true, product: data.product }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to update stock.')
      return { success: false, errors: res.errors || null }
    }
  }

  const toggleProductStatus = async (productId, isActive = undefined) => {
    const toast = useToastStore()
    try {
      const body = isActive === undefined ? {} : { is_active: isActive }
      const { data } = await api.patch(`/vendor/products/${productId}/toggle-status`, body)
      const idx = products.value.findIndex((p) => p.id === productId)
      if (idx !== -1 && data.product) {
        products.value[idx] = data.product
      }
      toast.success(data.message || 'Product status updated.')
      return { success: true, product: data.product }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update product status.')
      return { success: false }
    }
  }

  const deleteProduct = async (productId) => {
    const toast = useToastStore()
    try {
      const { data } = await api.delete(`/vendor/products/${productId}`)
      products.value = products.value.filter((p) => p.id !== productId)
      toast.success(data.message || 'Product deleted.')
      return { success: true }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product.')
      return { success: false }
    }
  }

  const fetchOrders = async (params = {}) => {
    const toast = useToastStore()
    ordersLoading.value = true
    try {
      const { data } = await api.get('/vendor/orders', { params })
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

  const fetchOrderDetail = async (orderIdOrNumber) => {
    const toast = useToastStore()
    try {
      const { data } = await api.get(`/vendor/orders/${orderIdOrNumber}`)
      return { success: true, order: data.data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load order details.')
      return { success: false }
    }
  }

  const updateOrderStatus = async (orderId, payload) => {
    const toast = useToastStore()
    try {
      const { data } = await api.patch(`/vendor/orders/${orderId}/status`, payload)
      const idx = orders.value.findIndex((o) => o.id === orderId)
      if (idx !== -1 && data.order) {
        orders.value[idx] = data.order
      }
      toast.success(data.message || 'Order status updated.')
      return { success: true, order: data.order }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to update order status.')
      return { success: false, errors: res.errors || null }
    }
  }

  const updateOrderItemStatus = async (orderId, itemId, payload) => {
    const toast = useToastStore()
    try {
      const { data } = await api.patch(`/vendor/orders/${orderId}/items/${itemId}/status`, payload)
      const idx = orders.value.findIndex((o) => o.id === orderId)
      if (idx !== -1 && data.order) {
        orders.value[idx] = data.order
      }
      toast.success(data.message || 'Item fulfillment updated.')
      return { success: true, order: data.order }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to update item status.')
      return { success: false, errors: res.errors || null }
    }
  }

  const fetchProfile = async () => {
    const vendorAuth = useVendorAuthStore()
    const toast = useToastStore()
    profileLoading.value = true
    try {
      const { data } = await api.get('/vendor/profile')
      vendorAuth.updateStoredProfile(data.user, data.vendor)
      payout.value = data.payout
      return { success: true, data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load profile.')
      return { success: false }
    } finally {
      profileLoading.value = false
    }
  }

  const updateProfile = async (payload) => {
    const vendorAuth = useVendorAuthStore()
    const toast = useToastStore()
    profileLoading.value = true
    try {
      const { data } = await api.patch('/vendor/profile', payload)
      vendorAuth.updateStoredProfile(data.user, data.vendor)
      toast.success(data.message || 'Profile updated successfully.')
      return { success: true, data }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to update profile.')
      return { success: false, errors: res.errors || null }
    } finally {
      profileLoading.value = false
    }
  }

  const uploadMedia = async (formData) => {
    const vendorAuth = useVendorAuthStore()
    const toast = useToastStore()
    profileLoading.value = true
    try {
      const { data } = await api.post('/vendor/profile/media', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      vendorAuth.updateStoredProfile(null, data.vendor)
      toast.success(data.message || 'Branding updated!')
      return { success: true, vendor: data.vendor }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to upload branding images.')
      return { success: false, errors: res.errors || null }
    } finally {
      profileLoading.value = false
    }
  }

  const updatePayout = async (payload) => {
    const toast = useToastStore()
    profileLoading.value = true
    try {
      const { data } = await api.put('/vendor/profile/payout', payload)
      payout.value = data.payout
      toast.success(data.message || 'Payout settings saved.')
      return { success: true, payout: data.payout }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to update payout settings.')
      return { success: false, errors: res.errors || null }
    } finally {
      profileLoading.value = false
    }
  }

  return {
    dashboard,
    dashboardLoading,
    products,
    productsMeta,
    productsLoading,
    orders,
    ordersMeta,
    ordersLoading,
    payout,
    profileLoading,
    fetchDashboard,
    fetchProducts,
    createProduct,
    updateProduct,
    updateProductStock,
    toggleProductStatus,
    deleteProduct,
    fetchOrders,
    fetchOrderDetail,
    updateOrderStatus,
    updateOrderItemStatus,
    fetchProfile,
    updateProfile,
    uploadMedia,
    updatePayout,
  }
})
