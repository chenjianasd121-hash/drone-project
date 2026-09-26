<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import { authenticationApi } from '@/api/auth'
import { useLoginCaptcha } from '@/composables/useLoginCaptcha'
import RecoveryFooter from '@/modules/delivery/components/auth/RecoveryFooter.vue'
import RecoveryHeader from '@/modules/delivery/components/auth/RecoveryHeader.vue'
import { savePasswordResetVerification } from '@/modules/delivery/stores/passwordReset'
import './forgot-password-view.css'

const router = useRouter()
const phone = ref('')
const captcha = ref('')
const sms = ref('')
const submitting = ref(false)
const { challenge, loading: captchaLoading, error: captchaError, refresh } = useLoginCaptcha()

const canSendCode = computed(
  () => /^1[3-9]\d{9}$/.test(phone.value) && captcha.value.trim().length > 0 && !!challenge.value,
)
const canContinue = computed(() => canSendCode.value && sms.value === '1234' && !submitting.value)

function refreshCaptcha() {
  captcha.value = ''
  void refresh()
}

function sendCode() {
  if (!canSendCode.value) return
  sms.value = '1234'
  ElMessage.success('演示短信验证码已填写：1234')
}

async function submit() {
  if (!canContinue.value || !challenge.value) return
  submitting.value = true
  try {
    const verification = await authenticationApi.verifyPasswordReset({
      phone: phone.value,
      sms_code: sms.value,
      captcha_id: challenge.value.captcha_id,
      captcha_code: captcha.value.trim(),
    })
    savePasswordResetVerification(verification)
    await router.push('/forgot-password')
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '身份验证失败')
    refreshCaptcha()
  } finally {
    submitting.value = false
  }
}

onMounted(refreshCaptcha)
</script>

<template>
  <div class="forgot-password-page page-identity">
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
          <p class="intro-description">完成绑定手机号验证后，即可重新设置登录密码。</p>
          <ul class="service-features">
            <li>
              <span class="feature-disc"
                ><img
                  src="/delivery-assets/forgot-password/feature-phone-orange.svg"
                  alt=""
                  width="48"
                  height="48"
              /></span>
              <span>手机号验证</span>
            </li>
            <li>
              <span class="feature-disc"
                ><img
                  src="/delivery-assets/forgot-password/feature-identity-orange.svg"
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

        <section class="recovery-card identity-card" aria-labelledby="card-title">
          <div class="card-heading">
            <img
              class="heading-icon"
              src="/delivery-assets/forgot-password/shield-check-orange.svg"
              alt=""
              width="44"
              height="44"
            />
            <h2 id="card-title">找回密码</h2>
            <p>请验证您账号绑定的手机号码</p>
          </div>

          <ol class="steps identity" aria-label="找回密码步骤">
            <li class="active"><span class="step-number">1</span><span>身份验证</span></li>
            <li class="step-line" aria-hidden="true"></li>
            <li class="pending"><span class="step-number">2</span><span>设置新密码</span></li>
          </ol>

          <form class="identity-form" aria-label="找回密码身份验证" novalidate @submit.prevent="submit">
            <div class="field-group">
              <label for="phone">绑定手机号</label>
              <div class="input-shell phone-input">
                <img src="/delivery-assets/forgot-password/input-phone.svg" alt="" width="20" height="20" />
                <input
                  id="phone"
                  v-model="phone"
                  name="phone"
                  type="tel"
                  inputmode="tel"
                  autocomplete="off"
                  placeholder="请输入注册时绑定的手机号"
                  aria-describedby="phone-note"
                />
              </div>
              <p id="phone-note" class="field-note">仅支持找回普通用户账号的登录密码。</p>
            </div>

            <div class="field-group captcha-group">
              <label for="captcha">图形验证码</label>
              <div class="captcha-row">
                <div class="input-shell">
                  <input
                    id="captcha"
                    v-model="captcha"
                    name="captcha"
                    type="text"
                    autocomplete="off"
                    spellcheck="false"
                    placeholder="请输入图形验证码"
                  />
                </div>
                <button
                  type="button"
                  class="captcha-picture"
                  :disabled="captchaLoading"
                  aria-label="点击刷新图形验证码"
                  @click="refreshCaptcha"
                >
                  <img v-if="challenge" :src="challenge.image_data_url" alt="图形验证码" />
                  <span v-else>{{ captchaLoading ? '加载中' : '刷新' }}</span>
                </button>
                <button
                  type="button"
                  class="refresh-captcha"
                  :disabled="captchaLoading"
                  @click="refreshCaptcha"
                >
                  换一张
                </button>
              </div>
              <p v-if="captchaError" class="field-note error-note">{{ captchaError }}</p>
            </div>

            <div class="field-group sms-group">
              <label for="sms">短信验证码</label>
              <div class="sms-row">
                <div class="input-shell">
                  <input
                    id="sms"
                    maxlength="4"
                    v-model="sms"
                    name="sms"
                    type="text"
                    inputmode="numeric"
                    autocomplete="off"
                    placeholder="请输入4位短信验证码"
                    aria-describedby="sms-note"
                  />
                </div>
                <button class="send-code" type="button" :disabled="!canSendCode" @click="sendCode">
                  获取验证码
                </button>
              </div>
              <p id="sms-note" class="field-note">当前使用测试验证码，不实际发送短信。</p>
            </div>

            <button class="primary-button next-button" type="submit" :disabled="!canContinue">
              {{ submitting ? '验证中...' : '下一步' }}
            </button>
          </form>

          <p class="account-links">
            想起密码了？<button class="orange-link" type="button" @click="router.push('/login')">
              返回登录
            </button>
          </p>

          <aside class="notice blue identity-notice">
            <img
              class="notice-icon"
              src="/delivery-assets/forgot-password/shield-check-blue.svg"
              alt=""
              width="24"
              height="24"
            />
            <div>
              <strong>账号安全提示</strong>
              <p>为了保护账号安全，系统不会通过短信、电话或其他方式索取您的登录密码。</p>
            </div>
          </aside>
          <p class="scope-note">调度运营账号或系统管理员账号如需重置密码，请联系系统管理员或系统负责人。</p>
        </section>
      </div>
    </main>

    <RecoveryFooter />
  </div>
</template>
