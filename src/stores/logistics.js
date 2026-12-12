import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import api from '@/services/api'
import { useToastStore } from './toast'

export const useLogisticsStore = defineStore('logistics', () => {
  const institutions = ref([])
  const locationsLoading = ref(false)
  const locationsError = ref(null)

  const errands = ref([])
  const errandsMeta = ref({ current_page: 1, last_page: 1, total: 0, per_page: 15 })
  const errandsLoading = ref(false)
  const actionLoading = ref(false)

  const basePath = (scope = 'customer') =>
    scope === 'vendor' ? '/vendor/logistics' : '/logistics'

  const flatLocations = computed(() => {
    const list = []
    for (const inst of institutions.value) {
      for (const loc of inst.locations || []) {
        list.push({
          ...loc,
          institution_name: inst.name,
          institution_state: inst.state,
          institution_city: inst.city,
          label: `${loc.name} — ${inst.name}`,
        })
      }
    }
    return list
  })

  const fetchLocations = async (scope = 'customer', params = {}) => {
    if (institutions.value.length > 0 && !params.fresh) {
      locationsError.value = null
      return institutions.value
    }
    locationsLoading.value = true
    locationsError.value = null
    try {
      const { data } = await api.get(`${basePath(scope)}/locations`, { params })
      institutions.value = data.data || []
      return institutions.value
    } catch (err) {
      locationsError.value =
        err.response?.data?.message || 'Unable to load Peearns locations right now.'
      return []
    } finally {
      locationsLoading.value = false
    }
  }

  const getQuote = async (scope = 'customer', payload) => {
    const toast = useToastStore()
    try {
      const { data } = await api.post(`${basePath(scope)}/quote`, payload)
      return { success: true, quote: data.data }
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to get quote for these locations.'
      toast.error(msg)
      return { success: false, error: msg }
    }
  }

  const fetchErrands = async (scope = 'customer', params = {}) => {
    const toast = useToastStore()
    errandsLoading.value = true
    try {
      const { data } = await api.get(`${basePath(scope)}/errands`, { params })
      errands.value = data.data || []
      errandsMeta.value = data.meta || { current_page: 1, last_page: 1, total: errands.value.length, per_page: 15 }
      return { success: true, data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load logistics errands.')
      return { success: false }
    } finally {
      errandsLoading.value = false
    }
  }

  const createErrand = async (scope = 'customer', payload) => {
    const toast = useToastStore()
    actionLoading.value = true
    try {
      const { data } = await api.post(`${basePath(scope)}/errands`, payload)
      if (data.errand) {
        errands.value.unshift(data.errand)
      }
      toast.success(data.message || 'Delivery errand created!')
      return { success: true, errand: data.errand }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to create errand.')
      return { success: false, errors: res.errors || null }
    } finally {
      actionLoading.value = false
    }
  }

  const dispatchOrderViaPeearns = async (orderId, payload = {}) => {
    const toast = useToastStore()
    actionLoading.value = true
    try {
      const { data } = await api.post(`/vendor/orders/${orderId}/dispatch-peearns`, payload)
      if (data.errand) {
        errands.value.unshift(data.errand)
      }
      toast.success(data.message || 'Order dispatched via Peearns!')
      return { success: true, errand: data.errand }
    } catch (err) {
      const res = err.response?.data || {}
      toast.error(res.message || 'Failed to dispatch order via Peearns.')
      return { success: false, errors: res.errors || null }
    } finally {
      actionLoading.value = false
    }
  }

  const syncErrandInList = (updated) => {
    if (!updated) return
    const idx = errands.value.findIndex((e) => e.id === updated.id)
    if (idx !== -1) {
      errands.value[idx] = updated
    }
  }

  const fetchErrandDetail = async (scope = 'customer', idOrErrandId, refresh = false) => {
    const toast = useToastStore()
    try {
      const { data } = await api.get(`${basePath(scope)}/errands/${idOrErrandId}`, {
        params: refresh ? { refresh: 1 } : {},
      })
      syncErrandInList(data.data)
      return { success: true, errand: data.data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load errand details.')
      return { success: false }
    }
  }

  const verifyPayment = async (scope = 'customer', reference) => {
    const toast = useToastStore()
    actionLoading.value = true
    try {
      const { data } = await api.post(`${basePath(scope)}/errands/verify-payment`, { reference })
      syncErrandInList(data.errand)
      toast.success(data.message || 'Payment verified.')
      return { success: true, errand: data.errand }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to verify payment.')
      return { success: false }
    } finally {
      actionLoading.value = false
    }
  }

  const updateStatus = async (scope = 'customer', id, status, cancellationReason = null) => {
    const toast = useToastStore()
    actionLoading.value = true
    try {
      const { data } = await api.put(`${basePath(scope)}/errands/${id}/status`, {
        status,
        cancellation_reason: cancellationReason,
      })
      syncErrandInList(data.errand)
      toast.success(data.message || 'Errand status updated.')
      return { success: true, errand: data.errand }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update errand status.')
      return { success: false }
    } finally {
      actionLoading.value = false
    }
  }

  const updateRunner = async (scope = 'customer', id, requestId, status) => {
    const toast = useToastStore()
    actionLoading.value = true
    try {
      const { data } = await api.put(`${basePath(scope)}/errands/${id}/runner`, {
        request_id: requestId,
        status,
      })
      syncErrandInList(data.errand)
      toast.success(data.message || 'Runner updated.')
      return { success: true, errand: data.errand }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update runner.')
      return { success: false }
    } finally {
      actionLoading.value = false
    }
  }

  const topupErrand = async (scope = 'customer', id, amount, callbackUrl = null) => {
    const toast = useToastStore()
    actionLoading.value = true
    try {
      const { data } = await api.post(`${basePath(scope)}/errands/${id}/topup`, {
        amount,
        callback_url: callbackUrl,
      })
      syncErrandInList(data.errand)
      toast.success(data.message || 'Top-up initiated.')
      return { success: true, errand: data.errand, paymentDetails: data.payment_details }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to top up errand.')
      return { success: false }
    } finally {
      actionLoading.value = false
    }
  }

  const loadConversations = async (scope = 'customer', id, runnerId) => {
    try {
      const { data } = await api.get(`${basePath(scope)}/errands/${id}/chat/${runnerId}`)
      return { success: true, data: data.data }
    } catch {
      return { success: false }
    }
  }

  const sendChat = async (scope = 'customer', id, runnerId, formData) => {
    const toast = useToastStore()
    try {
      const { data } = await api.post(`${basePath(scope)}/errands/${id}/chat/${runnerId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return { success: true, message: data.data }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message.')
      return { success: false }
    }
  }

  const deleteChat = async (scope = 'customer', id, runnerId, messageId) => {
    const toast = useToastStore()
    try {
      await api.delete(`${basePath(scope)}/errands/${id}/chat/${runnerId}`, {
        data: { message_id: messageId },
      })
      return { success: true }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete message.')
      return { success: false }
    }
  }

  return {
    institutions,
    flatLocations,
    locationsLoading,
    locationsError,
    errands,
    errandsMeta,
    errandsLoading,
    actionLoading,
    fetchLocations,
    getQuote,
    fetchErrands,
    createErrand,
    dispatchOrderViaPeearns,
    fetchErrandDetail,
    verifyPayment,
    updateStatus,
    updateRunner,
    topupErrand,
    loadConversations,
    sendChat,
    deleteChat,
  }
})
