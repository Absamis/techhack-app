import axios from 'axios'

// Create Axios client
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

const getTokenKeyForUrl = (url = '') => {
  if (url.startsWith('/vendor')) return 'vendor_token'
  if (url.startsWith('/admin')) return 'admin_token'
  return 'auth_token'
}

// Request interceptor: attach role-appropriate Sanctum Bearer token
api.interceptors.request.use(
  (config) => {
    const tokenKey = getTokenKeyForUrl(config.url || '')
    const token = localStorage.getItem(tokenKey)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    const cartToken = localStorage.getItem('guest_cart_token')
    if (cartToken && !config.headers['X-Cart-Token']) {
      config.headers['X-Cart-Token'] = cartToken
    }

    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor: handle 401 per portal scope
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const payload = error.response?.data
      if (payload && Object.prototype.hasOwnProperty.call(payload, 'peearns_status')) {
        return Promise.reject(error)
      }

      const requestUrl = error.config?.url || ''
      const tokenKey = getTokenKeyForUrl(requestUrl)
      const currentToken = localStorage.getItem(tokenKey)

      if (currentToken) {
        if (tokenKey === 'vendor_token') {
          localStorage.removeItem('vendor_token')
          localStorage.removeItem('vendor_user')
          localStorage.removeItem('vendor_store')
          if (
            window.location.pathname.startsWith('/vendor') &&
            !window.location.pathname.startsWith('/vendor/login')
          ) {
            window.location.href = '/vendor/login?expired=1'
          }
        } else if (tokenKey === 'admin_token') {
          localStorage.removeItem('admin_token')
          localStorage.removeItem('admin_user')
          if (
            window.location.pathname.startsWith('/admin') &&
            !window.location.pathname.startsWith('/admin/login')
          ) {
            window.location.href = '/admin/login?expired=1'
          }
        } else {
          localStorage.removeItem('auth_token')
          localStorage.removeItem('auth_user')
        }
      }
    }
    return Promise.reject(error)
  }
)

export default api
