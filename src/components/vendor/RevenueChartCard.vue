<script setup>
import { computed, ref } from 'vue'
import { TrendingUp } from 'lucide-vue-next'

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const hoveredIndex = ref(null)

const chartWidth = 680
const chartHeight = 230
const padX = 28
const padTop = 20
const padBottom = 34

const maxRevenue = computed(() => {
  if (!props.data.length) return 100
  const max = Math.max(...props.data.map((d) => Number(d.revenue) || 0))
  return max > 0 ? max * 1.15 : 100
})

const points = computed(() => {
  if (!props.data.length) return []
  const usableW = chartWidth - padX * 2
  const usableH = chartHeight - padTop - padBottom
  const count = props.data.length

  return props.data.map((item, idx) => {
    const x = count === 1 ? chartWidth / 2 : padX + (idx / (count - 1)) * usableW
    const y = padTop + usableH - ((Number(item.revenue) || 0) / maxRevenue.value) * usableH
    return {
      ...item,
      x,
      y,
    }
  })
})

const linePath = computed(() => {
  if (!points.value.length) return ''
  return points.value
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ')
})

const areaPath = computed(() => {
  if (!points.value.length) return ''
  const baseline = chartHeight - padBottom
  const first = points.value[0]
  const last = points.value[points.value.length - 1]
  return `${linePath.value} L ${last.x.toFixed(1)} ${baseline} L ${first.x.toFixed(1)} ${baseline} Z`
})

const activePoint = computed(() => {
  if (hoveredIndex.value === null) return null
  return points.value[hoveredIndex.value] || null
})

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val) || 0)
</script>

<template>
  <div class="bg-white rounded-2xl border border-surface-200/80 shadow-soft p-5 sm:p-6 flex flex-col justify-between">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div>
        <h3 class="text-sm font-extrabold text-surface-950 flex items-center gap-2">
          <TrendingUp class="w-4 h-4 text-brand-600" />
          <span>Revenue Trend</span>
        </h3>
        <p class="text-xs text-surface-500 mt-0.5">
          Paid order revenue across the selected period
        </p>
      </div>

      <div
        v-if="activePoint"
        class="px-3 py-1.5 rounded-xl bg-slate-950 text-white text-xs flex items-center gap-3 shadow-sm"
      >
        <span class="font-bold text-slate-300">{{ activePoint.date }}</span>
        <span class="font-extrabold text-emerald-400">{{ formatCurrency(activePoint.revenue) }}</span>
        <span class="text-slate-400">{{ activePoint.orders_count }} orders</span>
      </div>
    </div>

    <div v-if="loading" class="h-56 rounded-2xl bg-surface-100 animate-pulse"></div>

    <div
      v-else-if="!data.length"
      class="h-56 rounded-2xl border border-dashed border-surface-200 bg-surface-50/70 flex flex-col items-center justify-center text-center px-4"
    >
      <TrendingUp class="w-7 h-7 text-surface-300 mb-2" />
      <p class="text-sm font-bold text-surface-700">No paid revenue recorded in this window</p>
      <p class="text-xs text-surface-400 mt-1">
        Switch to a wider period or fulfill incoming customer orders to see trends here.
      </p>
    </div>

    <div v-else class="relative w-full overflow-x-auto">
      <svg
        :viewBox="`0 0 ${chartWidth} ${chartHeight}`"
        class="w-full h-56 overflow-visible"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="vendorRevenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4f46e5" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#4f46e5" stop-opacity="0.01" />
          </linearGradient>
        </defs>

        <!-- Horizontal grid lines -->
        <line
          v-for="step in 4"
          :key="step"
          :x1="padX"
          :x2="chartWidth - padX"
          :y1="padTop + ((chartHeight - padTop - padBottom) / 3) * (step - 1)"
          :y2="padTop + ((chartHeight - padTop - padBottom) / 3) * (step - 1)"
          stroke="#e2e8f0"
          stroke-dasharray="4 4"
          stroke-width="1"
        />

        <!-- Area & Line -->
        <path :d="areaPath" fill="url(#vendorRevenueFill)" />
        <path
          :d="linePath"
          fill="none"
          stroke="#4f46e5"
          stroke-width="2.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- Interactive Points -->
        <g v-for="(pt, idx) in points" :key="pt.date">
          <circle
            :cx="pt.x"
            :cy="pt.y"
            :r="hoveredIndex === idx ? 6 : 4"
            :fill="hoveredIndex === idx ? '#4f46e5' : '#ffffff'"
            stroke="#4f46e5"
            stroke-width="2.5"
            class="transition-all cursor-pointer"
            @mouseenter="hoveredIndex = idx"
            @mouseleave="hoveredIndex = null"
          />
          <text
            v-if="points.length <= 10 || idx === 0 || idx === points.length - 1 || idx % Math.ceil(points.length / 5) === 0"
            :x="pt.x"
            :y="chartHeight - 8"
            text-anchor="middle"
            class="fill-surface-400 text-[10px] font-semibold"
          >
            {{ pt.date }}
          </text>
        </g>
      </svg>
    </div>
  </div>
</template>
