import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'
import { useToastStore } from './toast'
import { useCartStore } from './cart'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('auth_token') || null)
  const user = ref(JSON.parse(localStorage.getItem('auth_user') || 'null'))
  const loading = ref(false)
  const error = ref(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)

  const setAuth = (newUser, newToken) => {
    user.value = newUser
    token.value = newToken
    if (newToken) {
      localStorage.setItem('auth_token', newToken)
    } else {
      localStorage.removeItem('auth_token')
    }
    if (newUser) {
      localStorage.setItem('auth_user', JSON.stringify(newUser))
    } else {
      localStorage.removeItem('auth_user')
    }
  }

  const login = async (credentials) => {
    const toast = useToastStore()
    const cartStore = useCartStore()
    loading.value = true
    error.value = null
    try {
      const response = await api.post('/login', credentials)
      const data = response.data
      setAuth(data.user, data.access_token)
      cartStore.clearGuestCartToken()
      await cartStore.fetchCart()
      toast.success(data.message || `Welcome back, ${data.user?.name || 'User'}!`)
      return { success: true, data }
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Login failed. Please check credentials.'
      error.value = message
      toast.error(message)
      return { success: false, error: message, details: err.response?.data?.errors }
    } finally {
      loading.value = false
    }
  }

  const register = async (userData) => {
    const toast = useToastStore()
    const cartStore = useCartStore()
    loading.value = true
    error.value = null
    try {
      const response = await api.post('/register', userData)
      const data = response.data
      setAuth(data.user, data.access_token)
      cartStore.clearGuestCartToken()
      await cartStore.fetchCart()
      toast.success(data.message || 'Account registered successfully!')
      return { success: true, data }
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Registration failed.'
      error.value = message
      toast.error(message)
      return { success: false, error: message, details: err.response?.data?.errors }
    } finally {
      loading.value = false
    }
  }

  const fetchUser = async () => {
    if (!token.value) return null
    try {
      const response = await api.get('/user')
      if (response.data?.user) {
        user.value = response.data.user
        localStorage.setItem('auth_user', JSON.stringify(user.value))
      }
      return user.value
    } catch (err) {
      if (err.response?.status === 401) {
        logout(false)
      }
      return null
    }
  }

  const logout = async (notify = true) => {
    const toast = useToastStore()
    const cartStore = useCartStore()
    try {
      if (token.value) {
        await api.post('/logout').catch(() => {})
      }
    } finally {
      setAuth(null, null)
      cartStore.clearGuestCartToken()
      await cartStore.fetchCart()
      if (notify) {
        toast.info('You have been logged out.')
      }
    }
  }

  return {
    token,
    user,
    loading,
    error,
    isAuthenticated,
    setAuth,
    login,
    register,
    fetchUser,
    logout,
  }
})
