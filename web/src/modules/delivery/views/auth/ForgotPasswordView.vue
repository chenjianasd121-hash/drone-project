<script setup lang="ts">
import { computed, onBeforeMount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import { authenticationApi } from '@/api/auth'
import { ApiError } from '@/api/errors'
import RecoveryFooter from '@/modules/delivery/components/auth/RecoveryFooter.vue'
import RecoveryHeader from '@/modules/delivery/components/auth/RecoveryHeader.vue'
import { useSessionStore } from '@/modules/delivery/stores/session'
import {
  clearPasswordResetVerification,
  completePasswordReset,
  loadPasswordResetVerification,
} from '@/modules/delivery/stores/passwordReset'
import './forgot-password-view.css'

const router = useRouter()
const session = useSessionStore()
const verification = ref(loadPasswordResetVerification())
const newPassword = ref('')
const confirmPassword = ref('')
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const submitting = ref(false)

const passwordValid = computed(
  () =>
    newPassword.value.length >= 8 &&
    newPassword.value.length <= 20 &&
    /[A-Za-z]/.test(newPassword.value) &&
    /\d/.test(newPassword.value),
)
const canSubmit = computed(
  () => passwordValid.value && newPassword.value === confirmPassword.value && !submitting.value,
)

function togglePassword(target: 'new' | 'confirm') {
  if (target === 'new') showNewPassword.value = !showNewPassword.value
  else showConfirmPassword.value = !showConfirmPassword.value
}

async function submit() {
  if (!canSubmit.value || !verification.value) return
  submitting.value = true
  try {
    const result = await authenticationApi.resetPassword({
      reset_token: verification.value.reset_token,
      new_password: newPassword.value,
    })
    completePasswordReset(verification.value.phone_masked, result.reset_at)
    session.logout()
    ElMessage.success('密码重置成功，请使用新密码登录')
    await router.push('/password-reset-success')
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '密码重置失败')
    if (
      (error instanceof ApiError && error.body.error_code === 'PASSWORD_RESET_TOKEN_INVALID') ||
      !loadPasswordResetVerification()
    ) {
      clearPasswordResetVerification()
      await router.replace('/forgot-password/verify')
    }
  } finally {
    submitting.value = false
  }
}

function backToVerification() {
  clearPasswordResetVerification()
  void router.push('/forgot-password/verify')
}

onBeforeMount(() => {
  if (!verification.value) void router.replace('/forgot-password/verify')
})
</script>

<template>
  <div class="forgot-password-page page-password">
    <RecoveryHeader />

    <main class="recovery-stage">
      <div class="scene-art" aria-hidden="true">
        <img
          src="/delivery-assets/forgot-password/recovery-background.png"
          alt=""
          width="1586"
          height="992"
          fetchpriority="high"
        />
      </div>

      <div class="recovery-layout">
        <section class="introduction" aria-labelledby="page-slogan">
          <h1 id="page-slogan"><span>安全验证</span>，<br />找回您的账号</h1>
          <p class="intro-description">设置安全可靠的新密码，重新保护您的云翼乡递账号。</p>
          <ul class="service-features">
            <li>
              <span class="feature-disc"
                ><img
                  src="/delivery-assets/forgot-password/feature-phone-green.svg"
                  alt=""
                  width="48"
                  height="48"
              /></span>
              <span>手机号验证</span>
            </li>
            <li>
              <span class="feature-disc"
                ><img
                  src="/delivery-assets/forgot-password/feature-identity-green.svg"
                  alt=""
                  width="48"
                  height="48"
              /></span>
              <span>身份保护</span>
            </li>
            <li>
              <span class="feature-disc"
                ><img src="/delivery-assets/forgot-password/feature-reset.svg" alt="" width="48" height="48"
              /></span>
              <span>安全重置</span>
            </li>
          </ul>
        </section>

        <section class="recovery-card password-card" aria-labelledby="card-title">
          <div class="card-heading">
            <img
              class="heading-icon"
              src="/delivery-assets/forgot-password/shield-lock-orange.svg"
              alt=""
              width="37"
              height="37"
            />
            <h2 id="card-title">设置新密码</h2>
            <p>请为您的普通用户账号设置新的登录密码</p>
          </div>

          <div class="card-core">
            <ol class="steps password" aria-label="找回密码步骤">
              <li class="done">
                <span class="step-number"
                  ><img
                    src="/delivery-assets/forgot-password/check-circle-green.svg"
                    alt=""
                    width="24"
                    height="24"
                /></span>
                <span>身份验证<small>已完成</small></span>
              </li>
              <li class="step-line" aria-hidden="true"></li>
              <li class="active"><span class="step-number">2</span><span>设置新密码</span></li>
            </ol>

            <aside class="notice green verified-notice">
              <img
                class="notice-icon"
                src="/delivery-assets/forgot-password/shield-check-green.svg"
                alt=""
                width="32"
                height="32"
              />
              <div>
                <strong>身份验证已通过</strong>
                <p>已验证账号绑定手机号{{ verification?.phone_masked }}，现在可以设置新密码。</p>
              </div>
            </aside>

            <form class="password-form" aria-label="设置新密码" novalidate @submit.prevent="submit">
              <div class="field-group">
                <label for="new-password">新密码</label>
                <div class="input-shell">
                  <input
                    id="new-password"
                    v-model="newPassword"
                    name="new-password"
                    :type="showNewPassword ? 'text' : 'password'"
                    autocomplete="new-password"
                    placeholder="请输入新的登录密码"
                    aria-describedby="password-note"
                  />
                  <button
                    class="password-toggle"
                    type="button"
                    :aria-label="showNewPassword ? '隐藏新密码' : '显示新密码'"
                    :aria-pressed="showNewPassword"
                    aria-controls="new-password"
                    @click="togglePassword('new')"
                  >
                    <img
                      :src="`/delivery-assets/forgot-password/password-${showNewPassword ? 'hidden' : 'visible'}.svg`"
                      alt=""
                      width="19"
                      height="19"
                    />
                  </button>
                </div>
                <p id="password-note" class="field-note">密码长度为8—20位，须同时包含字母和数字。</p>
                <div
                  class="strength-meter"
                  :class="{ 'has-value': newPassword.length > 0 }"
                  :aria-label="newPassword ? '密码强度展示' : '密码强度：尚未输入'"
                >
                  <div class="strength-levels">
                    <span><i></i>弱</span><span><i></i>中</span><span><i></i>强</span>
                  </div>
                  <span class="strength-state">尚未输入</span>
                </div>
              </div>

              <div class="field-group confirm-group">
                <label for="confirm-password">确认新密码</label>
                <div class="input-shell">
                  <input
                    id="confirm-password"
                    v-model="confirmPassword"
                    name="confirm-password"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    autocomplete="new-password"
                    placeholder="请再次输入新的登录密码"
                    aria-describedby="confirm-note"
                  />
                  <button
                    class="password-toggle"
                    type="button"
                    :aria-label="showConfirmPassword ? '隐藏确认密码' : '显示确认密码'"
                    :aria-pressed="showConfirmPassword"
                    aria-controls="confirm-password"
                    @click="togglePassword('confirm')"
                  >
                    <img
                      :src="`/delivery-assets/forgot-password/password-${showConfirmPassword ? 'hidden' : 'visible'}.svg`"
                      alt=""
                      width="19"
                      height="19"
                    />
                  </button>
                </div>
                <p id="confirm-note" class="field-note">请确保两次输入的密码完全一致。</p>
              </div>

              <aside class="requirements blue">
                <strong
                  ><img
                    src="/delivery-assets/forgot-password/shield-check-blue.svg"
                    alt=""
                    width="20"
                    height="20"
                  />密码安全要求</strong
                >
                <div class="requirement-columns">
                  <ul>
                    <li>
                      <img
                        src="/delivery-assets/forgot-password/check-circle-gray.svg"
                        alt=""
                        width="13"
                        height="13"
                      /><span>长度为8—20位；</span>
                    </li>
                    <li>
                      <img
                        src="/delivery-assets/forgot-password/check-circle-gray.svg"
                        alt=""
                        width="13"
                        height="13"
                      /><span>至少包含一个英文字母；</span>
                    </li>
                    <li>
                      <img
                        src="/delivery-assets/forgot-password/check-circle-gray.svg"
                        alt=""
                        width="13"
                        height="13"
                      /><span>至少包含一个数字；</span>
                    </li>
                  </ul>
                  <ul>
                    <li>
                      <img
                        src="/delivery-assets/forgot-password/check-circle-gray.svg"
                        alt=""
                        width="13"
                        height="13"
                      /><span>不能与旧密码完全相同；</span>
                    </li>
                    <li>
                      <img
                        src="/delivery-assets/forgot-password/check-circle-gray.svg"
                        alt=""
                        width="13"
                        height="13"
                      /><span>不能使用连续数字或过于简单的密码；</span>
                    </li>
                    <li>
                      <img
                        src="/delivery-assets/forgot-password/check-circle-gray.svg"
                        alt=""
                        width="13"
                        height="13"
                      /><span>建议不要与其他平台共用密码。</span>
                    </li>
                  </ul>
                </div>
              </aside>

              <button class="primary-button reset-button" type="submit" :disabled="!canSubmit">
                {{ submitting ? '正在重置...' : '确认重置密码' }}
              </button>
            </form>

            <div class="account-links">
              <button type="button" @click="backToVerification">返回上一步</button>
              <span class="divider" aria-hidden="true"></span>
              <button class="orange-link" type="button" @click="router.push('/login')">返回登录</button>
            </div>
          </div>

          <aside class="notice orange password-warning">
            <div>
              <strong>安全提醒</strong>
              <p>
                密码重置成功后，原登录密码将立即失效。为保护账号安全，其他设备上的登录状态可能需要重新验证。
              </p>
            </div>
          </aside>
          <p class="scope-note">
            本页面仅用于普通用户账号找回密码。调度运营账号和系统管理员账号请联系系统管理员或系统负责人处理。
          </p>
        </section>
      </div>
    </main>

    <RecoveryFooter />
  </div>
</template>
