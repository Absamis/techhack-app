<script setup>
import { onMounted, onUnmounted } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  maxWidth: {
    type: String,
    default: 'max-w-lg',
  },
})

const emit = defineEmits(['close'])

const handleKeydown = (e) => {
  if (e.key === 'Escape' && props.show) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <teleport to="body">
    <transition name="modal-fade">
      <div
        v-if="show"
        class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6"
      >
        <!-- Backdrop -->
        <div
          class="fixed inset-0 bg-surface-950/60 backdrop-blur-sm transition-opacity"
          @click="emit('close')"
        ></div>

        <!-- Dialog Box -->
        <div
          class="relative bg-white rounded-2xl shadow-elevated w-full overflow-hidden z-10 transition-all border border-surface-200"
          :class="maxWidth"
        >
          <!-- Header -->
          <div
            v-if="title || $slots.header"
            class="flex items-center justify-between px-6 py-4 border-b border-surface-100"
          >
            <slot name="header">
              <h3 class="text-lg font-bold text-surface-900">{{ title }}</h3>
            </slot>
            <button
              @click="emit('close')"
              class="text-surface-400 hover:text-surface-700 transition p-1.5 rounded-lg hover:bg-surface-100"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Body -->
          <div class="px-6 py-5 max-h-[calc(85vh-8rem)] overflow-y-auto">
            <slot></slot>
          </div>

          <!-- Footer -->
          <div
            v-if="$slots.footer"
            class="px-6 py-4 bg-surface-50 border-t border-surface-100 flex items-center justify-end gap-3"
          >
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-active .relative,
.modal-fade-leave-active .relative {
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-fade-enter-from .relative {
  transform: scale(0.96) translateY(8px);
}

.modal-fade-leave-to .relative {
  transform: scale(0.96) translateY(8px);
}
</style>
