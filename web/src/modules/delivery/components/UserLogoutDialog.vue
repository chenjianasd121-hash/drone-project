<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{ role?: 'USER' | 'OPERATOR' }>(), { role: 'USER' })

const emit = defineEmits<{
  confirm: []
}>()

const dialog = ref<HTMLDialogElement>()
const operator = computed(() => props.role === 'OPERATOR')

function open() {
  if (!dialog.value?.open) dialog.value?.showModal()
}

function close() {
  dialog.value?.close()
}

function confirm() {
  emit('confirm')
}

defineExpose({ open, close })
</script>

<template>
  <dialog
    ref="dialog"
    class="user-logout-dialog"
    aria-labelledby="user-logout-title"
    aria-describedby="user-logout-description"
    @cancel.prevent="close"
  >
    <div class="user-logout-content">
      <div class="user-logout-symbol" aria-hidden="true">
        <img src="/delivery-assets/fidelity/bccb18acc474086ed52d.svg" alt="" width="48" height="52" />
      </div>
      <h2 id="user-logout-title">确认退出登录?</h2>
      <p id="user-logout-description">
        <span v-if="operator" class="user-logout-warning">
          <span>退出后将无法继续进行订单调度、</span>
          <span>任务监控和异常处置。</span>
        </span>
        <span v-else class="user-logout-warning">
          <span>退出后将无法查看个人订单、</span>
          <span>配送轨迹和收件信息。</span>
        </span>
        <span>您可随时重新登录。</span>
      </p>
      <div class="user-logout-actions">
        <button class="user-logout-button user-logout-cancel" type="button" @click="close">暂不退出</button>
        <button class="user-logout-button user-logout-confirm" type="button" @click="confirm">
          <img src="/delivery-assets/fidelity/d796cdc4ba23d8723668.svg" alt="" width="24" height="26" />
          <span>确认退出登录</span>
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.user-logout-dialog {
  position: fixed;
  inset: 0;
  width: 446px;
  max-width: calc(100vw - 32px);
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 0;
  overflow: auto;
  overscroll-behavior: contain;
  color: #111720;
  background: linear-gradient(120deg, #fcfbfb, #fefefe);
  border: 1px solid #f1f2f4;
  border-radius: 16px;
  outline: none;
  box-shadow: 0 18px 54px rgb(27 37 50 / 12%);
  transform: translateY(-9px);
}

.user-logout-dialog::backdrop {
  background: rgb(28 37 49 / 62%);
}

.user-logout-content {
  padding: 37px 36px 35px;
  text-align: center;
}

.user-logout-symbol {
  display: grid;
  place-items: center;
  width: 96px;
  height: 96px;
  margin: 0 auto;
  background: linear-gradient(135deg, #eeeff2, #eceef0);
  border-radius: 50%;
}

.user-logout-symbol img {
  display: block;
  width: 48px;
  height: 52px;
}

.user-logout-dialog h2 {
  margin: 18px 0 10px;
  font-size: 30px;
  font-weight: 550;
  line-height: 42px;
  letter-spacing: 0;
  white-space: nowrap;
}

.user-logout-dialog p {
  margin: 0;
  color: #333840;
  font-size: 15px;
  font-weight: 400;
  line-height: 27px;
  letter-spacing: 0;
}

.user-logout-dialog p > span {
  display: block;
}

.user-logout-actions {
  display: grid;
  grid-template-columns: 160px minmax(0, 1fr);
  gap: 24px;
  margin-top: 23px;
}

.user-logout-button {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 52px;
  padding: 0;
  font: inherit;
  font-size: 19px;
  font-weight: 500;
  line-height: 28px;
  letter-spacing: 0;
  white-space: nowrap;
  cursor: pointer;
  border-radius: 10px;
}

.user-logout-button:focus-visible {
  outline: 2px solid #576678;
  outline-offset: 4px;
}

.user-logout-cancel {
  color: #151b24;
  background: transparent;
  border: 1px solid #9299a5;
}

.user-logout-confirm {
  gap: 10px;
  color: #fff;
  background: linear-gradient(110deg, #ff4208, #f03f11);
  border: 1px solid #ff4610;
}

.user-logout-confirm img {
  display: block;
  width: 24px;
  height: 26px;
  flex-shrink: 0;
}

@media (max-width: 520px) {
  .user-logout-dialog {
    max-width: calc(100vw - 28px);
    border-radius: 15px;
    transform: none;
  }

  .user-logout-content {
    padding: 30px 22px 28px;
  }

  .user-logout-symbol {
    width: 86px;
    height: 86px;
  }

  .user-logout-symbol img {
    width: 44px;
    height: 48px;
  }

  .user-logout-dialog h2 {
    margin-top: 17px;
    margin-bottom: 10px;
    font-size: 27px;
    line-height: 38px;
  }

  .user-logout-dialog p {
    font-size: 14px;
    line-height: 25px;
  }

  .user-logout-warning > span {
    display: block;
  }

  .user-logout-actions {
    grid-template-columns: minmax(0, 0.86fr) minmax(0, 1fr);
    gap: 14px;
  }

  .user-logout-button {
    height: 48px;
    font-size: 16px;
    line-height: 24px;
    border-radius: 9px;
  }

  .user-logout-confirm {
    gap: 6px;
  }

  .user-logout-confirm img {
    width: 21px;
    height: 23px;
  }
}

@media (max-width: 355px) {
  .user-logout-content {
    padding: 26px 18px;
  }

  .user-logout-dialog h2 {
    font-size: 24px;
    line-height: 36px;
  }

  .user-logout-dialog p {
    font-size: 13px;
    line-height: 24px;
  }

  .user-logout-actions {
    gap: 10px;
  }

  .user-logout-button {
    font-size: 14px;
  }
}

@media (max-height: 460px) {
  .user-logout-dialog {
    max-height: calc(100dvh - 20px);
    transform: none;
  }

  .user-logout-content {
    padding-top: 22px;
    padding-bottom: 22px;
  }

  .user-logout-symbol {
    width: 68px;
    height: 68px;
  }

  .user-logout-symbol img {
    width: 36px;
    height: 39px;
  }

  .user-logout-dialog h2 {
    margin-top: 12px;
    margin-bottom: 8px;
  }

  .user-logout-actions {
    margin-top: 17px;
  }
}
</style>
