<script setup>
import { computed, ref, watch } from 'vue'
import { useLogisticsStore } from '@/stores/logistics'
import Modal from '@/components/common/Modal.vue'
import {
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  UserCheck,
  XCircle,
  Play,
  MessageSquare,
  Send,
  Trash2,
  KeyRound,
  PlusCircle,
} from 'lucide-vue-next'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  errand: {
    type: Object,
    default: null,
  },
  scope: {
    type: String,
    default: 'customer',
  },
})

const emit = defineEmits(['close', 'updated'])

const logisticsStore = useLogisticsStore()
const activeTab = ref('overview') // 'overview' | 'chat'
const syncing = ref(false)
const topupAmount = ref(500)
const showTopupBox = ref(false)
const chatChannel = ref(null)
const chatLoading = ref(false)
const chatMessage = ref('')
const chatFile = ref(null)

const currentErrand = computed(() => props.errand)

const assignedRunner = computed(() => {
  if (!currentErrand.value) return null
  return currentErrand.value.errand_runner || currentErrand.value.runner_details || null
})

const assignedRunnerProfile = computed(() => {
  if (!assignedRunner.value) return null
  if (assignedRunner.value.user) return assignedRunner.value.user
  const matched = (currentErrand.value?.runner_requests || []).find(
    (r) =>
      (assignedRunner.value.id && r.id === assignedRunner.value.id) ||
      (assignedRunner.value.user_id && r.user_id === assignedRunner.value.user_id)
  )
  return matched?.user || null
})

// Conversations with a runner are strictly allowed only once an errand_runner is assigned
const runnerIdForChat = computed(() => {
  if (!assignedRunner.value) return null
  return assignedRunner.value.id || currentErrand.value?.assigned_runner_request_id || null
})

const isRequestPending = (req) => {
  if (assignedRunner.value) return false
  const runStatus = String(req?.errand_run_status || '').toLowerCase()
  const rawStatus = req?.status
  if (['assigned', 'accepted', 'canceled', 'rejected', 'completed'].includes(runStatus)) {
    return false
  }
  if (
    typeof rawStatus === 'string' &&
    ['assigned', 'accepted', 'canceled', 'rejected', 'completed'].includes(rawStatus.toLowerCase())
  ) {
    return false
  }
  return !req?.assigned_at && !req?.canceled_at
}

const requestStatusLabel = (req) => {
  if (req?.errand_run_status) return req.errand_run_status
  if (req?.canceled_at) return 'canceled'
  if (req?.accepted_at) return 'accepted'
  if (req?.assigned_at) return 'assigned'
  if (req?.status === 0 || req?.status === null || req?.status === undefined) return 'pending'
  return String(req.status)
}

const refreshFromPeearns = async () => {
  if (!currentErrand.value?.errand_id) return
  syncing.value = true
  const res = await logisticsStore.fetchErrandDetail(props.scope, currentErrand.value.id, true)
  syncing.value = false
  if (res.success) emit('updated', res.errand)
}

const verifyPayment = async () => {
  if (!currentErrand.value?.payment_reference) return
  const res = await logisticsStore.verifyPayment(props.scope, currentErrand.value.payment_reference)
  if (res.success) emit('updated', res.errand)
}

const handleRunner = async (requestId, status) => {
  if (!currentErrand.value) return
  const res = await logisticsStore.updateRunner(props.scope, currentErrand.value.id, requestId, status)
  if (res.success) emit('updated', res.errand)
}

const handleStatus = async (status) => {
  if (!currentErrand.value) return
  const res = await logisticsStore.updateStatus(props.scope, currentErrand.value.id, status)
  if (res.success) emit('updated', res.errand)
}

const submitTopup = async () => {
  if (!currentErrand.value || !topupAmount.value) return
  const res = await logisticsStore.topupErrand(props.scope, currentErrand.value.id, Number(topupAmount.value))
  if (res.success) {
    showTopupBox.value = false
    emit('updated', res.errand)
    if (res.paymentDetails?.payment_url) {
      window.open(res.paymentDetails.payment_url, '_blank')
    }
  }
}

const fetchChat = async () => {
  if (!currentErrand.value || !runnerIdForChat.value) return
  chatLoading.value = true
  const res = await logisticsStore.loadConversations(props.scope, currentErrand.value.id, runnerIdForChat.value)
  chatLoading.value = false
  if (res.success) {
    chatChannel.value = res.data
  }
}

const handleSendChat = async () => {
  if (!currentErrand.value || !runnerIdForChat.value) return
  if (!chatMessage.value.trim() && !chatFile.value) return

  const fd = new FormData()
  if (chatMessage.value.trim()) fd.append('message', chatMessage.value.trim())
  if (chatFile.value) fd.append('attachment', chatFile.value)

  const res = await logisticsStore.sendChat(props.scope, currentErrand.value.id, runnerIdForChat.value, fd)
  if (res.success) {
    chatMessage.value = ''
    chatFile.value = null
    await fetchChat()
  }
}

const handleDeleteMessage = async (messageId) => {
  if (!currentErrand.value || !runnerIdForChat.value) return
  const res = await logisticsStore.deleteChat(props.scope, currentErrand.value.id, runnerIdForChat.value, messageId)
  if (res.success) await fetchChat()
}

const formatNaira = (val) =>
  `₦${Number(val || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

watch(
  () => [props.show, activeTab.value],
  ([visible, tab], oldVal = []) => {
    const wasVisible = oldVal[0]
    if (visible && !wasVisible && currentErrand.value?.errand_id) {
      refreshFromPeearns()
    }
    if (visible && tab === 'chat' && runnerIdForChat.value) {
      fetchChat()
    } else if (tab === 'chat' && !runnerIdForChat.value) {
      activeTab.value = 'overview'
    }
    if (!visible) {
      activeTab.value = 'overview'
      showTopupBox.value = false
      chatChannel.value = null
    }
  }
)
</script>

<template>
  <Modal
    :show="show"
    :title="currentErrand ? `Errand #${currentErrand.errand_id || currentErrand.reference}` : 'Errand Details'"
    max-width="max-w-3xl"
    @close="emit('close')"
  >
    <div v-if="currentErrand" class="space-y-5">
      <!-- Tabs & Refresh -->
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-surface-100 pb-3">
        <div class="flex gap-2">
          <button
            @click="activeTab = 'overview'"
            class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition"
            :class="activeTab === 'overview' ? 'bg-slate-950 text-white' : 'bg-surface-100 text-surface-600'"
          >
            Errand & Runners
          </button>
          <button
            v-if="runnerIdForChat"
            @click="activeTab = 'chat'"
            class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition"
            :class="activeTab === 'chat' ? 'bg-slate-950 text-white' : 'bg-surface-100 text-surface-600'"
          >
            <MessageSquare class="w-3.5 h-3.5" />
            <span>Runner Chat</span>
          </button>
          <span
            v-else
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-medium bg-surface-100/70 text-surface-400 cursor-not-allowed"
            title="Assign a runner from runner requests first to unlock chat"
          >
            <MessageSquare class="w-3.5 h-3.5" />
            <span>Chat unlocks after assigning a runner</span>
          </span>
        </div>

        <button
          @click="refreshFromPeearns"
          :disabled="syncing"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-surface-200 text-xs font-bold text-surface-700 hover:bg-surface-50 disabled:opacity-60"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': syncing }" />
          <span>{{ syncing ? 'Syncing...' : 'Sync Live Status' }}</span>
        </button>
      </div>

      <!-- Tab 1: Overview & Runner Management -->
      <div v-if="activeTab === 'overview'" class="space-y-4 text-xs">
        <div class="grid sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-surface-50 border border-surface-200">
          <div>
            <p class="text-surface-400 font-bold uppercase">Route</p>
            <p class="font-bold text-surface-900 mt-1">
              {{ currentErrand.from_location_name || `Location #${currentErrand.from_location_id}` }}
              →
              {{ currentErrand.to_location_name || `Location #${currentErrand.to_location_id}` }}
            </p>
            <p class="text-surface-600 mt-1">{{ currentErrand.description }}</p>
            <p v-if="currentErrand.note" class="text-surface-500 mt-0.5">Note: {{ currentErrand.note }}</p>
          </div>

          <div class="space-y-1.5">
            <div class="flex justify-between">
              <span class="text-surface-500">Status:</span>
              <span class="font-extrabold uppercase text-brand-700">{{ currentErrand.status }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-surface-500">Payment:</span>
              <span class="font-bold capitalize text-surface-900">{{ currentErrand.payment_status }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-surface-500">Total Amount:</span>
              <span class="font-extrabold text-surface-950">{{ formatNaira(currentErrand.total_amount) }}</span>
            </div>
            <div v-if="currentErrand.completion_code" class="flex justify-between items-center pt-1 text-emerald-700">
              <span class="font-bold flex items-center gap-1">
                <KeyRound class="w-3.5 h-3.5" />
                Completion Code:
              </span>
              <span class="font-mono font-black text-sm bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                {{ currentErrand.completion_code }}
              </span>
            </div>
          </div>
        </div>

        <!-- Payment Banner if unpaid -->
        <div
          v-if="currentErrand.payment_status === 'pending'"
          class="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3"
        >
          <div>
            <p class="font-bold text-amber-900">Payment Pending</p>
            <p class="text-amber-700">Complete Peearns payment, then click Verify Payment to confirm your errand.</p>
          </div>
          <div class="flex items-center gap-2">
            <a
              v-if="currentErrand.payment_url"
              :href="currentErrand.payment_url"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
            >
              <span>Pay on Peearns</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
            <button
              @click="verifyPayment"
              :disabled="logisticsStore.actionLoading"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
            >
              <CheckCircle2 class="w-3.5 h-3.5" />
              <span>Verify Payment</span>
            </button>
          </div>
        </div>

        <!-- Assigned Runner (errand_runner) -->
        <div
          v-if="assignedRunner"
          class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3"
        >
          <div>
            <p class="font-bold text-emerald-900">
              Assigned Runner
              <span v-if="assignedRunner.errand_run_status" class="ml-1.5 uppercase text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {{ assignedRunner.errand_run_status }}
              </span>
            </p>
            <p class="text-emerald-800 mt-0.5">
              {{ (assignedRunnerProfile?.fullname || '').trim() || assignedRunnerProfile?.username || `Runner #${assignedRunner.id}` }}
              <span v-if="assignedRunnerProfile?.phone"> · {{ assignedRunnerProfile.phone }}</span>
              <span v-if="assignedRunnerProfile?.errands_completed != null"> · {{ assignedRunnerProfile.errands_completed }} errands completed</span>
            </p>
          </div>
          <button
            v-if="runnerIdForChat"
            @click="activeTab = 'chat'"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
          >
            <MessageSquare class="w-3.5 h-3.5" />
            <span>Chat with Runner</span>
          </button>
        </div>

        <!-- Runner Requests -->
        <div v-if="currentErrand.runner_requests?.length" class="space-y-2">
          <div class="flex items-center justify-between">
            <h4 class="font-extrabold uppercase tracking-wider text-surface-500">
              Runner Requests ({{ currentErrand.runner_requests.length }})
            </h4>
            <span v-if="!assignedRunner" class="text-[11px] text-brand-700 font-semibold">
              Assign a runner to handle this errand and enable chat
            </span>
          </div>
          <div
            v-for="req in currentErrand.runner_requests"
            :key="req.id"
            class="p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3"
            :class="assignedRunner?.id === req.id ? 'border-emerald-300 bg-emerald-50/40' : 'border-surface-200'"
          >
            <div>
              <p class="font-bold text-surface-900">
                {{ (req.user?.fullname || '').trim() || req.user?.username || `Runner #${req.id}` }}
                <span v-if="req.user?.avg_rating" class="text-amber-600 font-semibold ml-1">★ {{ req.user.avg_rating }}</span>
                <span v-if="req.user?.errands_completed != null" class="text-surface-400 font-normal ml-1">
                  ({{ req.user.errands_completed }} completed)
                </span>
              </p>
              <p class="text-surface-500">
                Status: <strong class="capitalize">{{ requestStatusLabel(req) }}</strong>
              </p>
              <p v-if="req.note" class="text-surface-600 mt-0.5">{{ req.note }}</p>
            </div>
            <div v-if="isRequestPending(req)" class="flex gap-2">
              <button
                @click="handleRunner(req.id, 'assigned')"
                :disabled="logisticsStore.actionLoading"
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-60"
              >
                <UserCheck class="w-3.5 h-3.5" />
                <span>Assign</span>
              </button>
              <button
                @click="handleRunner(req.id, 'canceled')"
                :disabled="logisticsStore.actionLoading"
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold disabled:opacity-60"
              >
                <XCircle class="w-3.5 h-3.5" />
                <span>Reject</span>
              </button>
            </div>
          </div>
        </div>

        <div
          v-else-if="!assignedRunner && currentErrand.payment_status !== 'pending' && !['canceled', 'failed', 'completed'].includes(currentErrand.status)"
          class="p-3.5 rounded-2xl bg-surface-50 border border-surface-200 text-surface-500"
        >
          No runner requests yet. When Peearns runners request this errand, you can assign one here to unlock live chat.
        </div>

        <!-- Status & Topup Controls -->
        <div
          v-if="!['completed', 'canceled', 'failed'].includes(currentErrand.status)"
          class="pt-2 border-t border-surface-100 flex flex-wrap items-center justify-between gap-2"
        >
          <div class="flex flex-wrap gap-2">
            <button
              v-if="currentErrand.status === 'assigned'"
              @click="handleStatus('ongoing')"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold"
            >
              <Play class="w-3.5 h-3.5" />
              <span>Start Errand</span>
            </button>
            <button
              @click="showTopupBox = !showTopupBox"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-100 hover:bg-surface-200 text-surface-800 font-bold"
            >
              <PlusCircle class="w-3.5 h-3.5" />
              <span>Top Up Budget</span>
            </button>
          </div>

          <button
            @click="handleStatus('canceled')"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold"
          >
            <XCircle class="w-3.5 h-3.5" />
            <span>Cancel Errand</span>
          </button>
        </div>

        <div v-if="showTopupBox" class="p-3.5 rounded-2xl bg-surface-50 border border-surface-200 flex items-end gap-3">
          <div class="flex-1">
            <label class="block text-[11px] font-bold uppercase text-surface-500 mb-1">Top-up Amount (₦)</label>
            <input v-model.number="topupAmount" type="number" min="1" class="w-full px-3 py-2 rounded-xl border border-surface-200 text-sm font-bold" />
          </div>
          <button
            @click="submitTopup"
            :disabled="logisticsStore.actionLoading"
            class="px-4 py-2.5 rounded-xl bg-brand-600 text-white font-bold"
          >
            Confirm Top Up
          </button>
        </div>
      </div>

      <!-- Tab 2: Runner Chat -->
      <div v-else class="space-y-4">
        <div v-if="chatLoading" class="py-8 text-center text-xs text-surface-400">
          Loading conversation...
        </div>

        <div v-else class="space-y-3">
          <div class="max-h-64 overflow-y-auto space-y-2 p-3 rounded-2xl bg-surface-50 border border-surface-200">
            <p
              v-if="!(chatChannel?.messages?.data || []).length"
              class="text-center text-xs text-surface-400 py-6"
            >
              No messages yet. Say hello to your Peearns runner!
            </p>
            <div
              v-for="msg in chatChannel?.messages?.data || []"
              :key="msg.id"
              class="p-3 rounded-xl bg-white border border-surface-200/80 text-xs flex items-start justify-between gap-2"
            >
              <div>
                <p class="font-bold text-surface-800">{{ msg.sender?.username || 'Participant' }}</p>
                <p v-if="msg.message" class="text-surface-700 mt-0.5">{{ msg.message }}</p>
                <p v-if="msg.attachement_name" class="text-brand-600 font-semibold mt-0.5">
                  Attachment: {{ msg.attachement_name }}
                </p>
              </div>
              <button
                @click="handleDeleteMessage(msg.id)"
                class="text-surface-400 hover:text-rose-500 p-1"
                title="Delete message"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <form @submit.prevent="handleSendChat" class="flex flex-col sm:flex-row gap-2">
            <input
              v-model="chatMessage"
              type="text"
              placeholder="Write a message to your runner..."
              class="flex-1 px-3.5 py-2.5 rounded-xl border border-surface-200 text-xs"
            />
            <input
              type="file"
              @change="chatFile = $event.target.files?.[0] || null"
              class="text-xs text-surface-500 max-w-[180px]"
            />
            <button
              type="submit"
              class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
            >
              <Send class="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  </Modal>
</template>
