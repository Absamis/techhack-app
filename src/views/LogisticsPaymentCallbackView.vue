<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useLogisticsStore } from '@/stores/logistics'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import { CheckCircle2, AlertTriangle, Loader2 } from 'lucide-vue-next'

const route = useRoute()
const logisticsStore = useLogisticsStore()
const vendorAuth = useVendorAuthStore()

const status = ref('verifying') // 'verifying' | 'success' | 'error'
const verifiedErrand = ref(null)
const scope = ref(vendorAuth.isAuthenticated ? 'vendor' : 'customer')

onMounted(async () => {
  const reference = route.query.reference || route.query.trxref
  if (typeof reference !== 'string' || !reference) {
    status.value = 'error'
    return
  }

  const res = await logisticsStore.verifyPayment(scope.value, reference)
  if (res.success) {
    verifiedErrand.value = res.errand
    status.value = 'success'
  } else {
    status.value = 'error'
  }
})
</script>

<template>
  <div class="max-w-lg mx-auto px-4 py-16">
    <div class="bg-white rounded-3xl border border-surface-200 shadow-elevated p-8 text-center space-y-5">
      <div v-if="status === 'verifying'" class="space-y-3">
        <Loader2 class="w-10 h-10 text-brand-600 animate-spin mx-auto" />
        <h2 class="text-xl font-extrabold text-surface-950">Verifying Peearns Payment...</h2>
        <p class="text-xs text-surface-500">Confirming transaction status with Peearns.</p>
      </div>

      <div v-else-if="status === 'success'" class="space-y-4">
        <div class="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 class="w-7 h-7" />
        </div>
        <h2 class="text-xl font-extrabold text-surface-950">Peearns Payment Verified!</h2>
        <p class="text-xs text-surface-600">
          Errand <strong class="font-mono">#{{ verifiedErrand?.errand_id || verifiedErrand?.reference }}</strong> is now
          <strong class="uppercase">{{ verifiedErrand?.status }}</strong>.
        </p>
        <router-link
          :to="scope === 'vendor' ? '/vendor/logistics' : '/logistics'"
          class="inline-block px-6 py-3 rounded-xl bg-brand-600 text-white text-xs font-bold"
        >
          Return to Logistics Hub
        </router-link>
      </div>

      <div v-else class="space-y-4">
        <div class="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertTriangle class="w-7 h-7" />
        </div>
        <h2 class="text-xl font-extrabold text-surface-950">Verification Failed</h2>
        <p class="text-xs text-surface-500">We could not verify this payment reference automatically.</p>
        <router-link
          :to="scope === 'vendor' ? '/vendor/logistics' : '/logistics'"
          class="inline-block px-6 py-3 rounded-xl bg-surface-900 text-white text-xs font-bold"
        >
          Back to Logistics
        </router-link>
      </div>
    </div>
  </div>
</template>
