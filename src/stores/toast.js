import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useToastStore = defineStore('toast', () => {
  const toasts = ref([])

  const addToast = ({ type = 'info', title = '', message = '', duration = 4000 }) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9)
    const toast = { id, type, title, message, duration }
    toasts.value.push(toast)

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }

    return id
  }

  const removeToast = (id) => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  const success = (message, title = 'Success') => addToast({ type: 'success', title, message })
  const error = (message, title = 'Error') => addToast({ type: 'error', title, message, duration: 6000 })
  const info = (message, title = 'Info') => addToast({ type: 'info', title, message })
  const warning = (message, title = 'Warning') => addToast({ type: 'warning', title, message, duration: 5000 })

  return {
    toasts,
    addToast,
    removeToast,
    success,
    error,
    info,
    warning,
  }
})
