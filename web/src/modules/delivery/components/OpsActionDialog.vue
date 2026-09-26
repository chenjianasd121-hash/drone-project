<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
const props = defineProps<{
  open: boolean
  title: string
  confirmText: string
  facts: { label: string; value: string }[]
  warning: string
  busy?: boolean
  disabled?: boolean
  error?: string
  requireReason?: boolean
  defaultReason?: string
  reasonOptions?: string[]
}>()
const emit = defineEmits<{ close: []; confirm: [reason: string] }>()
const element = ref<HTMLDialogElement>()
const agreed = ref(false)
const reason = ref('')
watch(
  () => [props.open, props.defaultReason] as const,
  async ([value]) => {
    await nextTick()
    if (value) {
      agreed.value = false
      reason.value = props.defaultReason?.trim() || ''
      if (!element.value?.open) element.value?.showModal()
    } else element.value?.close()
  },
  { immediate: true },
)
</script>
<template>
  <dialog
    ref="element"
    class="mission-dialog"
    aria-labelledby="ops-action-title"
    @cancel.prevent="!busy && emit('close')"
  >
    <div class="confirmation-heading">
      <h2 id="ops-action-title">{{ title }}</h2>
      <button class="close-dialog" aria-label="关闭确认弹窗" :disabled="busy" @click="emit('close')">
        <img class="icon" src="/delivery-assets/ops-order-dialog/close.svg" alt="" />
      </button>
    </div>
    <dl class="confirmation-details">
      <div v-for="(fact, index) in facts" :key="fact.label">
        <dt>
          <span class="field-icon"
            ><img
              class="icon"
              :src="`/delivery-assets/ops-order-dialog/${['field-order', 'field-wireless', 'field-agent', 'field-node'][index % 4]}.svg`"
              alt="" /></span
          >{{ fact.label }}
        </dt>
        <dd>{{ fact.value }}</dd>
      </div>
    </dl>
    <div v-if="requireReason" class="action-reason">
      <div class="action-reason-heading">
        <label for="ops-action-reason">操作原因</label>
        <select
          v-if="reasonOptions?.length"
          v-model="reason"
          class="reason-options"
          aria-label="选择常用原因"
        >
          <option value="">选择常用原因</option>
          <option v-for="option in reasonOptions" :key="option" :value="option">{{ option }}</option>
        </select>
      </div>
      <textarea id="ops-action-reason" v-model="reason" maxlength="500" aria-label="操作原因" />
    </div>
    <p class="mission-warning">
      <img class="icon" src="/delivery-assets/ops-order-dialog/warning.svg" alt="" /><span>{{
        warning
      }}</span>
    </p>
    <label class="action-agreement"
      ><input v-model="agreed" type="checkbox" />我已核对当前订单、任务及设备</label
    >
    <p v-if="error" class="action-error" role="alert">{{ error }}</p>
    <div class="confirmation-actions">
      <button :disabled="busy" @click="emit('close')">取消</button
      ><button
        class="confirm-mission"
        :disabled="busy || disabled || !agreed || (requireReason && !reason.trim())"
        @click="emit('confirm', reason.trim())"
      >
        {{ busy ? '提交中...' : confirmText }}
      </button>
    </div>
  </dialog>
</template>
<style scoped src="../views/fidelity/ops-order-confirm.css"></style>
<style scoped>
.mission-dialog:not([open]) {
  display: none;
}
.mission-dialog {
  --u: 1px;
  --red: #ff3309;
  --green: #00a443;
  font-family: 'Dispatch Sans', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  min-height: 0;
  min-width: 0;
  max-width: calc(100vw - 32px);
  max-height: calc(100dvh - 40px);
  overflow: auto;
}
.confirmation-details dd {
  overflow-wrap: anywhere;
}
.action-reason {
  display: grid;
  gap: 8px;
  padding: 12px 0;
}
.action-reason-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.reason-options {
  min-width: 190px;
  max-width: 72%;
  height: 32px;
  border: 1px solid #dce3eb;
  border-radius: 4px;
  background: white;
  padding: 0 30px 0 9px;
  color: #4f596b;
  font: inherit;
}
.action-reason textarea {
  width: 100%;
  min-height: 75px;
  resize: vertical;
  border: 1px solid #dce3eb;
  border-radius: 4px;
  padding: 10px;
  font: inherit;
}
.action-agreement {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  font-size: 14px;
}
.action-agreement input {
  accent-color: #ff4b14;
  width: 16px;
  height: 16px;
}
.action-error {
  color: #b82e2e;
  font-size: 14px;
}
button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
