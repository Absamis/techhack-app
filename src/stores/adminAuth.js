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

export const useAdminAuthStore = defineStore('adminAuth', () => {
  const token = ref(localStorage.getItem('admin_token') || null)
  const user = ref(parseStored('admin_user'))
  const loading = ref(false)
  const error = ref(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)

  const persistSession = (newUser, newToken) => {
    user.value = newUser
    token.value = newToken

    if (newToken) {
      localStorage.setItem('admin_token', newToken)
    } else {
      localStorage.removeItem('admin_token')
    }

    if (newUser) {
      localStorage.setItem('admin_user', JSON.stringify(newUser))
    } else {
      localStorage.removeItem('admin_user')
    }
  }

  const login = async (credentials) => {
    const toast = useToastStore()
    loading.value = true
    error.value = null

    try {
      const { data } = await api.post('/admin/auth/login', credentials)
      persistSession(data.user, data.access_token)
      toast.success(`Welcome back, ${data.user?.name || 'Admin'}!`)
      return { success: true, data }
    } catch (err) {
      const msg = err.response?.data?.message || 'Administrator sign in failed.'
      error.value = msg
      toast.error(msg)
      return { success: false, error: msg }
    } finally {
      loading.value = false
    }
  }

  const fetchMe = async () => {
    if (!token.value) return null
    try {
      const { data } = await api.get('/admin/auth/me')
      if (data.user) {
        persistSession(data.user, token.value)
      }
      return data.user
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        persistSession(null, null)
      }
      return null
    }
  }

  const logout = async (notify = true) => {
    const toast = useToastStore()
    try {
      if (token.value) {
        await api.post('/admin/auth/logout').catch(() => {})
      }
    } finally {
      persistSession(null, null)
      if (notify) {
        toast.info('Signed out of Admin Console.')
      }
    }
  }

  return {
    token,
    user,
    loading,
    error,
    isAuthenticated,
    login,
    fetchMe,
    logout,
  }
})
