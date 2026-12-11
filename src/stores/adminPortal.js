import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'
import { useToastStore } from './toast'

export const useAdminPortalStore = defineStore('adminPortal', () => {
  const dashboard = ref(null)
  const dashboardLoading = ref(false)

  const vendors = ref([])
  const vendorsMeta = ref({ current_page: 1, last_page: 1, total: 0, per_page: 15 })
  const vendorsLoading = ref(false)

  const products = ref([])
  const productsMeta = ref({ current_page: 1, last_page: 1, total: 0, per_page: 15 })
  const productsLoading = ref(false)

  const customers = ref([])
  const customersMeta = ref({ current_page: 1, last_page: 1, total: 0, per_page: 15 })
  const customersLoading = ref(false)

  const orders = ref([])
  const ordersMeta = ref({ current_page: 1, last_page: 1, total: 0, per_page: 15 })
  const ordersLoading = ref(false)

  const fetchDashboard = async () => {
    const toast = useToastStore()
    dashboardLoading.value = true
    try {
      const { data } = await api.get('/admin/dashboard')
      dashboard.value = data.data
      return { success: true, data: data.data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load admin overview.')
      return { success: false }
    } finally {
      dashboardLoading.value = false
    }
  }

  // Vendors
  const fetchVendors = async (params = {}) => {
    const toast = useToastStore()
    vendorsLoading.value = true
    try {
      const { data } = await api.get('/admin/vendors', { params })
      vendors.value = data.data || []
      vendorsMeta.value = data.meta || { current_page: 1, last_page: 1, total: vendors.value.length, per_page: 15 }
      return { success: true, data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load vendors.')
      return { success: false }
    } finally {
      vendorsLoading.value = false
    }
  }

  const fetchVendorDetail = async (vendorId) => {
    const toast = useToastStore()
    try {
      const { data } = await api.get(`/admin/vendors/${vendorId}`)
      return { success: true, vendor: data.data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load vendor details.')
      return { success: false }
    }
  }

  const runVendorAction = async (vendorId, action, payload = {}) => {
    const toast = useToastStore()
    try {
      const { data } = await api.post(`/admin/vendors/${vendorId}/${action}`, payload)
      const idx = vendors.value.findIndex((v) => v.id === vendorId)
      if (idx !== -1 && data.vendor) {
        vendors.value[idx] = { ...vendors.value[idx], ...data.vendor }
      }
      toast.success(data.message || 'Vendor updated.')
      return { success: true, vendor: data.vendor }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || `Failed to ${action} vendor.`)
      return { success: false, errors: res.errors || null }
    }
  }

  // Products
  const fetchProducts = async (params = {}) => {
    const toast = useToastStore()
    productsLoading.value = true
    try {
      const { data } = await api.get('/admin/products', { params })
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

  const updateProduct = async (productId, payload) => {
    const toast = useToastStore()
    try {
      const { data } = await api.patch(`/admin/products/${productId}`, payload)
      const idx = products.value.findIndex((p) => p.id === productId)
      if (idx !== -1 && data.product) {
        products.value[idx] = data.product
      }
      toast.success(data.message || 'Product updated.')
      return { success: true, product: data.product }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to update product.')
      return { success: false, errors: res.errors || null }
    }
  }

  const toggleProductStatus = async (productId) => {
    const toast = useToastStore()
    try {
      const { data } = await api.patch(`/admin/products/${productId}/toggle-status`)
      const idx = products.value.findIndex((p) => p.id === productId)
      if (idx !== -1 && data.product) {
        products.value[idx] = data.product
      }
      toast.success(data.message || 'Product status updated.')
      return { success: true, product: data.product }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to toggle product status.')
      return { success: false }
    }
  }

  const deleteProduct = async (productId) => {
    const toast = useToastStore()
    try {
      const { data } = await api.delete(`/admin/products/${productId}`)
      products.value = products.value.filter((p) => p.id !== productId)
      toast.success(data.message || 'Product deleted.')
      return { success: true }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product.')
      return { success: false }
    }
  }

  // Customers
  const fetchCustomers = async (params = {}) => {
    const toast = useToastStore()
    customersLoading.value = true
    try {
      const { data } = await api.get('/admin/customers', { params })
      customers.value = data.data || []
      customersMeta.value = data.meta || { current_page: 1, last_page: 1, total: customers.value.length, per_page: 15 }
      return { success: true, data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load customers.')
      return { success: false }
    } finally {
      customersLoading.value = false
    }
  }

  const fetchCustomerDetail = async (customerId) => {
    const toast = useToastStore()
    try {
      const { data } = await api.get(`/admin/customers/${customerId}`)
      return { success: true, customer: data.data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load customer details.')
      return { success: false }
    }
  }

  const toggleCustomerStatus = async (customerId) => {
    const toast = useToastStore()
    try {
      const { data } = await api.patch(`/admin/customers/${customerId}/toggle-status`)
      const idx = customers.value.findIndex((c) => c.id === customerId)
      if (idx !== -1 && data.customer) {
        customers.value[idx] = data.customer
      }
      toast.success(data.message || 'Customer status updated.')
      return { success: true, customer: data.customer }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update customer status.')
      return { success: false }
    }
  }

  // Orders
  const fetchOrders = async (params = {}) => {
    const toast = useToastStore()
    ordersLoading.value = true
    try {
      const { data } = await api.get('/admin/orders', { params })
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

  const fetchOrderDetail = async (orderId) => {
    const toast = useToastStore()
    try {
      const { data } = await api.get(`/admin/orders/${orderId}`)
      return { success: true, order: data.data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load order details.')
      return { success: false }
    }
  }

  return {
    dashboard,
    dashboardLoading,
    vendors,
    vendorsMeta,
    vendorsLoading,
    products,
    productsMeta,
    productsLoading,
    customers,
    customersMeta,
    customersLoading,
    orders,
    ordersMeta,
    ordersLoading,
    fetchDashboard,
    fetchVendors,
    fetchVendorDetail,
    runVendorAction,
    fetchProducts,
    updateProduct,
    toggleProductStatus,
    deleteProduct,
    fetchCustomers,
    fetchCustomerDetail,
    toggleCustomerStatus,
    fetchOrders,
    fetchOrderDetail,
  }
})
