import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'
import { useToastStore } from './toast'

export const useProductStore = defineStore('products', () => {
  const products = ref([])
  const userProducts = ref([])
  const currentProduct = ref(null)
  const loading = ref(false)
  const userProductsLoading = ref(false)
  const detailLoading = ref(false)
  const actionLoading = ref(false)
  const error = ref(null)

  const pagination = ref({
    currentPage: 1,
    lastPage: 1,
    perPage: 12,
    total: 0,
    from: 0,
    to: 0,
  })

  const filters = ref({
    search: '',
    category: '',
    vendor_slug: '',
    min_price: '',
    max_price: '',
    sort_by: 'created_at',
    sort_order: 'desc',
    include_inactive: false,
    page: 1,
    per_page: 12,
  })

  const categories = ref([
    'Electronics',
    'Audio',
    'Wearables',
    'Gaming',
    'Accessories',
    'Home & Living',
    'Apparel',
  ])

  const hasActiveFilters = computed(() => {
    return (
      !!filters.value.search ||
      !!filters.value.category ||
      !!filters.value.vendor_slug ||
      filters.value.min_price !== '' ||
      filters.value.max_price !== '' ||
      filters.value.sort_by !== 'created_at' ||
      filters.value.sort_order !== 'desc'
    )
  })

  const resetFilters = () => {
    filters.value = {
      search: '',
      category: '',
      vendor_slug: '',
      min_price: '',
      max_price: '',
      sort_by: 'created_at',
      sort_order: 'desc',
      include_inactive: false,
      page: 1,
      per_page: 12,
    }
  }

  const fetchProducts = async (customParams = {}) => {
    loading.value = true
    error.value = null

    const params = {
      ...filters.value,
      ...customParams,
    }

    // Clean up empty params
    Object.keys(params).forEach((key) => {
      if (params[key] === '' || params[key] === null || params[key] === undefined) {
        delete params[key]
      }
    })

    try {
      const response = await api.get('/products', { params })
      const data = response.data

      // Laravel JsonResource collection response structure: data, links, meta
      if (Array.isArray(data)) {
        products.value = data
      } else if (data.data) {
        products.value = data.data
        if (data.meta) {
          pagination.value = {
            currentPage: data.meta.current_page || 1,
            lastPage: data.meta.last_page || 1,
            perPage: data.meta.per_page || 12,
            total: data.meta.total || data.data.length,
            from: data.meta.from || 1,
            to: data.meta.to || data.data.length,
          }
        }
      }

      // Automatically accumulate any unique categories found in products
      products.value.forEach((p) => {
        if (p.category && !categories.value.includes(p.category)) {
          categories.value.push(p.category)
        }
      })

      return products.value
    } catch (err) {
      error.value = err.response?.data?.message || err.message || 'Failed to fetch products'
      return []
    } finally {
      loading.value = false
    }
  }

  const fetchUserProducts = async (customParams = {}) => {
    userProductsLoading.value = true
    error.value = null

    try {
      const response = await api.get('/user/products', { params: customParams })
      const data = response.data

      if (Array.isArray(data)) {
        userProducts.value = data
      } else if (data.data) {
        userProducts.value = data.data
      }

      return userProducts.value
    } catch (err) {
      error.value = err.response?.data?.message || err.message || 'Failed to fetch user products'
      return []
    } finally {
      userProductsLoading.value = false
    }
  }

  const fetchProduct = async (idOrSlug) => {
    detailLoading.value = true
    currentProduct.value = null
    error.value = null
    try {
      const response = await api.get(`/products/${idOrSlug}`)
      // response might be { data: { ... } } or { ... }
      currentProduct.value = response.data?.data || response.data
      return currentProduct.value
    } catch (err) {
      error.value = err.response?.data?.message || err.message || 'Product not found'
      return null
    } finally {
      detailLoading.value = false
    }
  }

  const createProduct = async (productData) => {
    const toast = useToastStore()
    actionLoading.value = true
    try {
      const response = await api.post('/products', productData)
      toast.success('Product created successfully!')
      // Refresh list
      await fetchProducts()
      await fetchUserProducts()
      return { success: true, data: response.data }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create product'
      toast.error(msg)
      return { success: false, error: msg, details: err.response?.data?.errors }
    } finally {
      actionLoading.value = false
    }
  }

  const updateProduct = async (id, productData) => {
    const toast = useToastStore()
    actionLoading.value = true
    try {
      const response = await api.put(`/products/${id}`, productData)
      toast.success('Product updated successfully!')
      await fetchProducts()
      await fetchUserProducts()
      if (currentProduct.value && currentProduct.value.id === id) {
        currentProduct.value = response.data?.product || response.data?.data || response.data
      }
      return { success: true, data: response.data }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update product'
      toast.error(msg)
      return { success: false, error: msg, details: err.response?.data?.errors }
    } finally {
      actionLoading.value = false
    }
  }

  const deleteProduct = async (id) => {
    const toast = useToastStore()
    actionLoading.value = true
    try {
      await api.delete(`/products/${id}`)
      toast.success('Product removed successfully')
      products.value = products.value.filter((p) => p.id !== id)
      userProducts.value = userProducts.value.filter((p) => p.id !== id)
      return { success: true }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete product'
      toast.error(msg)
      return { success: false, error: msg }
    } finally {
      actionLoading.value = false
    }
  }

  const toggleProductStatus = async (product) => {
    return updateProduct(product.id, {
      ...product,
      is_active: !product.is_active,
    })
  }

  return {
    products,
    userProducts,
    currentProduct,
    loading,
    userProductsLoading,
    detailLoading,
    actionLoading,
    error,
    pagination,
    filters,
    categories,
    hasActiveFilters,
    resetFilters,
    fetchProducts,
    fetchUserProducts,
    fetchProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleProductStatus,
  }
})
