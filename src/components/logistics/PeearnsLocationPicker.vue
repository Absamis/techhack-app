<script setup>
import { computed, onMounted } from 'vue'
import { useLogisticsStore } from '@/stores/logistics'
import { MapPin } from 'lucide-vue-next'

const props = defineProps({
  modelValue: {
    type: [Number, String, null],
    default: null,
  },
  scope: {
    type: String,
    default: 'customer',
  },
  label: {
    type: String,
    default: 'Peearns Location',
  },
  placeholder: {
    type: String,
    default: 'Select a pickup / drop-off location...',
  },
  required: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'select-location'])

const logisticsStore = useLogisticsStore()

const selectedValue = computed({
  get: () => props.modelValue ?? '',
  set: (val) => {
    const numeric = val ? Number(val) : null
    emit('update:modelValue', numeric)
    const matched = logisticsStore.flatLocations.find((l) => l.id === numeric) || null
    emit('select-location', matched)
  },
})

onMounted(() => {
  logisticsStore.fetchLocations(props.scope)
})
</script>

<template>
  <div>
    <label v-if="label" class="block text-xs font-bold text-surface-700 mb-1.5">
      {{ label }} <span v-if="required" class="text-rose-500">*</span>
    </label>
    <div class="relative">
      <MapPin class="w-4 h-4 text-surface-400 absolute left-3.5 top-3 pointer-events-none" />
      <select
        v-model="selectedValue"
        :required="required"
        :disabled="logisticsStore.locationsLoading"
        class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50/70 text-xs sm:text-sm text-surface-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
      >
        <option value="">
          {{ logisticsStore.locationsLoading ? 'Loading Peearns locations...' : placeholder }}
        </option>
        <optgroup
          v-for="inst in logisticsStore.institutions"
          :key="inst.id"
          :label="`${inst.name}${inst.city ? ` (${inst.city})` : ''}`"
        >
          <option
            v-for="loc in inst.locations"
            :key="loc.id"
            :value="loc.id"
          >
            {{ loc.name }}{{ loc.address ? ` — ${loc.address}` : '' }}
          </option>
        </optgroup>
      </select>
    </div>
    <p v-if="logisticsStore.locationsError" class="mt-1 text-[11px] font-medium text-rose-600">
      Peearns: {{ logisticsStore.locationsError }}
    </p>
  </div>
</template>
