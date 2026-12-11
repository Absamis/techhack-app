import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import api from '@/services/api'
import { useToastStore } from './toast'

const parseStored = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}

export const useVendorAuthStore = defineStore('vendorAuth', () => {
  const token = ref(localStorage.getItem('vendor_token') || null)
  const user = ref(parseStored('vendor_user'))
  const vendor = ref(parseStored('vendor_store'))
  const loading = ref(false)
  const error = ref(null)
  const accountStatusAlert = ref(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value && !!vendor.value)

  const persistSession = (newUser, newVendor, newToken) => {
    user.value = newUser
    vendor.value = newVendor
    token.value = newToken

    if (newToken) {
      localStorage.setItem('vendor_token', newToken)
    } else {
      localStorage.removeItem('vendor_token')
    }

    if (newUser) {
      localStorage.setItem('vendor_user', JSON.stringify(newUser))
    } else {
      localStorage.removeItem('vendor_user')
    }

    if (newVendor) {
      localStorage.setItem('vendor_store', JSON.stringify(newVendor))
    } else {
      localStorage.removeItem('vendor_store')
    }
  }

  const updateStoredProfile = (newUser, newVendor) => {
    if (newUser) {
      user.value = newUser
      localStorage.setItem('vendor_user', JSON.stringify(newUser))
    }
    if (newVendor) {
      vendor.value = newVendor
      localStorage.setItem('vendor_store', JSON.stringify(newVendor))
    }
  }

  const login = async (credentials) => {
    const toast = useToastStore()
    loading.value = true
    error.value = null
    accountStatusAlert.value = null

    try {
      const { data } = await api.post('/vendor/auth/login', credentials)
      persistSession(data.user, data.vendor, data.access_token)
      toast.success(`Welcome back to ${data.vendor?.store_name || 'your store'}!`)
      return { success: true, data }
    } catch (err) {
      const payload = err.response?.data || {}
      const message = payload.message || 'Sign in failed. Please check your credentials.'
      error.value = message

      if (err.response?.status === 403 && payload.status) {
        accountStatusAlert.value = {
          status: payload.status,
          message,
          rejectionReason: payload.rejection_reason || null,
        }
      } else {
        toast.error(message)
      }

      return {
        success: false,
        error: message,
        status: payload.status || null,
        errors: payload.errors || null,
      }
    } finally {
      loading.value = false
    }
  }

  const register = async (formData) => {
    const toast = useToastStore()
    loading.value = true
    error.value = null

    try {
      const { data } = await api.post('/vendor/auth/register', formData)
      toast.success(data.message || 'Vendor application submitted!')
      return { success: true, data }
    } catch (err) {
      const payload = err.response?.data || {}
      const message = payload.message || 'Registration failed.'
      error.value = message
      toast.error(message)
      return {
        success: false,
        error: message,
        errors: payload.errors || null,
      }
    } finally {
      loading.value = false
    }
  }

  const fetchMe = async () => {
    if (!token.value) return null
    try {
      const { data } = await api.get('/vendor/auth/me')
      updateStoredProfile(data.user, data.vendor)
      return data
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        persistSession(null, null, null)
      }
      return null
    }
  }

  const changePassword = async (payload) => {
    const toast = useToastStore()
    loading.value = true
    try {
      const { data } = await api.post('/vendor/auth/change-password', payload)
      toast.success(data.message || 'Password updated successfully.')
      return { success: true, data }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to update password.')
      return { success: false, error: res.message, errors: res.errors || null }
    } finally {
      loading.value = false
    }
  }

  const forgotPassword = async (email) => {
    const toast = useToastStore()
    loading.value = true
    try {
      const { data } = await api.post('/vendor/auth/forgot-password', { email })
      toast.info(data.message)
      return { success: true, message: data.message }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Unable to send reset link.')
      return { success: false, errors: res.errors || null }
    } finally {
      loading.value = false
    }
  }

  const resetPassword = async (payload) => {
    const toast = useToastStore()
    loading.value = true
    try {
      const { data } = await api.post('/vendor/auth/reset-password', payload)
      toast.success(data.message || 'Password reset successfully.')
      return { success: true, message: data.message }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Unable to reset password.')
      return { success: false, error: res.message, errors: res.errors || null }
    } finally {
      loading.value = false
    }
  }

  const logout = async (notify = true) => {
    const toast = useToastStore()
    try {
      if (token.value) {
        await api.post('/vendor/auth/logout').catch(() => {})
      }
    } finally {
      persistSession(null, null, null)
      if (notify) {
        toast.info('Signed out of Vendor Hub.')
      }
    }
  }

  return {
    token,
    user,
    vendor,
    loading,
    error,
    accountStatusAlert,
    isAuthenticated,
    persistSession,
    updateStoredProfile,
    login,
    register,
    fetchMe,
    changePassword,
    forgotPassword,
    resetPassword,
    logout,
  }
})
