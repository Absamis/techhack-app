<script setup>
import { useToastStore } from '@/stores/toast'
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X
} from 'lucide-vue-next'

const toastStore = useToastStore()

const getIcon = (type) => {
  switch (type) {
    case 'success':
      return CheckCircle2
    case 'error':
      return AlertCircle
    case 'warning':
      return AlertTriangle
    default:
      return Info
  }
}

const getStyles = (type) => {
  switch (type) {
    case 'success':
      return 'bg-emerald-50 text-emerald-900 border-emerald-200'
    case 'error':
      return 'bg-rose-50 text-rose-900 border-rose-200'
    case 'warning':
      return 'bg-amber-50 text-amber-900 border-amber-200'
    default:
      return 'bg-indigo-50 text-indigo-900 border-indigo-200'
  }
}

const getIconColor = (type) => {
  switch (type) {
    case 'success':
      return 'text-emerald-500'
    case 'error':
      return 'text-rose-500'
    case 'warning':
      return 'text-amber-500'
    default:
      return 'text-indigo-500'
  }
}
</script>

<template>
  <div class="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
    <transition-group name="toast">
      <div
        v-for="toast in toastStore.toasts"
        :key="toast.id"
        class="pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-md transition-all duration-300"
        :class="getStyles(toast.type)"
      >
        <component
          :is="getIcon(toast.type)"
          class="w-5 h-5 flex-shrink-0 mt-0.5"
          :class="getIconColor(toast.type)"
        />
        <div class="flex-1 min-w-0">
          <h4 v-if="toast.title" class="font-semibold text-sm leading-tight mb-0.5">
            {{ toast.title }}
          </h4>
          <p class="text-xs text-surface-600 leading-relaxed break-words">
            {{ toast.message }}
          </p>
        </div>
        <button
          @click="toastStore.removeToast(toast.id)"
          class="text-surface-400 hover:text-surface-700 transition p-0.5 rounded-md"
        >
          <X class="w-4 h-4" />
        </button>
      </div>
    </transition-group>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(30px) scale(0.95);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(30px) scale(0.95);
}
</style>
