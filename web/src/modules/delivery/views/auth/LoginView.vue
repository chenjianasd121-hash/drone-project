<script setup lang="ts">
import { ref, reactive, computed, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useSessionStore } from '@/modules/delivery/stores/session'
import { useLoginCaptcha } from '@/composables/useLoginCaptcha'
import type { AppRole } from '@/modules/delivery/types/auth'
const props = defineProps<{ role: AppRole }>()
const router = useRouter()
const session = useSessionStore()
const showPassword = ref(false)
const form = reactive({ account: '', password: '', captcha: '' })
const operator = computed(() => props.role === 'OPERATOR')
const { challenge, loading: captchaLoading, error: captchaError, refresh } = useLoginCaptcha()
const submitting = ref(false)
let disposed = false
let succeeded = false
function refreshCaptcha() {
  form.captcha = ''
  void refresh()
}
watch(
  () => props.role,
  () => {
    if (submitting.value) session.logout()
    form.account = ''
    form.password = ''
    form.captcha = ''
    showPassword.value = false
    if (operator.value) refreshCaptcha()
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  disposed = true
  if (submitting.value && !succeeded) session.logout()
})
async function submit() {
  if (submitting.value) return
  if (!form.account.trim()) return void ElMessage.warning('请输入账号')
  if (!form.password) return void ElMessage.warning('请输入登录密码')
  if (form.captcha.trim().length !== 4) return void ElMessage.warning('请输入四位验证码')
  if (operator.value && !challenge.value) return void ElMessage.warning('请先加载图形验证码')
  submitting.value = true
  const requestedRole = props.role
  try {
    await session.login({
      account: form.account,
      password: form.password,
      role: requestedRole,
      code: form.captcha.trim(),
      captchaId: challenge.value?.captcha_id,
    })
    if (disposed || requestedRole !== props.role) return
    succeeded = true
    await router.replace(requestedRole === 'OPERATOR' ? '/ops' : '/')
    ElMessage.success('登录成功')
  } catch (error) {
    if (
      !disposed &&
      requestedRole === props.role &&
      !(error instanceof DOMException && error.name === 'AbortError')
    ) {
      ElMessage.error(error instanceof Error ? error.message : '登录失败')
      if (operator.value) refreshCaptcha()
    }
  } finally {
    submitting.value = false
  }
}
function requestCode() {
  if (!form.account.trim()) return void ElMessage.warning('请先输入账号')
  form.captcha = '1234'
  ElMessage.info('当前开发验证码为 1234，未发送短信')
}
</script>

<template>
  <div class="user-login-page">
    <header class="site-header">
      <RouterLink to="/" aria-label="返回云翼乡递首页">
        <img
          class="brand-logo app-logo"
          src="/logo.png"
          alt="云翼乡递 · 让物流飞进乡村"
          width="217"
          height="65"
        />
      </RouterLink>
      <nav class="header-links" aria-label="辅助导航">
        <RouterLink to="/">返回首页</RouterLink>
        <span class="header-divider" aria-hidden="true" />
        <button type="button" @click="ElMessage.info('帮助与反馈暂未接入')">帮助与反馈</button>
      </nav>
    </header>

    <main class="login-scene">
      <div class="scene-art" aria-hidden="true">
        <picture>
          <source
            srcset="/delivery-assets/auth-user/login-background.webp"
            type="image/webp"
          />
          <img
            src="/delivery-assets/auth-user/login-background.png"
            alt=""
            width="1586"
            height="992"
            fetchpriority="high"
          />
        </picture>
      </div>
      <div class="login-layout">
        <section class="introduction" aria-labelledby="page-slogan">
          <h1 id="page-slogan">让每一次配送，<br />都<span>安心抵达</span></h1>
          <p class="intro-description">连接配送站与固定收货节点，<br />让乡村轻小件配送更快捷、更安心。</p>
          <ul class="service-features" aria-label="服务特点">
            <li>
              <span class="feature-disc"
                ><img src="/delivery-assets/auth-user/feature-order.svg" alt="" width="42" height="42"
              /></span>
              <span>在线下单</span>
            </li>
            <li>
              <span class="feature-disc"
                ><img src="/delivery-assets/auth-user/feature-tracking.svg" alt="" width="42" height="42"
              /></span>
              <span>实时追踪</span>
            </li>
            <li>
              <span class="feature-disc"
                ><img src="/delivery-assets/auth-user/feature-safety.svg" alt="" width="42" height="42"
              /></span>
              <span>安全投放</span>
            </li>
          </ul>
        </section>

        <section class="login-card" aria-labelledby="login-title">
          <h2 id="login-title">登录云翼乡递</h2>
          <p class="login-subtitle">请选择身份，进入对应服务。</p>
          <div class="identity-options" role="group" aria-label="登录身份">
            <RouterLink
              class="identity-option"
              :class="{ selected: !operator }"
              to="/login"
              :aria-pressed="!operator"
            >
              <img
                :src="
                  operator
                    ? '/delivery-assets/fidelity/4aefe612345c4fdcc7d5.svg'
                    : '/delivery-assets/auth-user/role-user.svg'
                "
                alt=""
                width="64"
                height="64"
              />
              <span>普通用户</span>
            </RouterLink>
            <RouterLink
              class="identity-option"
              :class="{ selected: operator }"
              to="/ops/login"
              :aria-pressed="operator"
            >
              <img
                class="dispatch-art"
                :src="
                  operator
                    ? '/delivery-assets/fidelity/855ba358caea8a88984c.svg'
                    : '/delivery-assets/auth-user/role-dispatch.svg'
                "
                alt=""
                width="72"
                height="64"
              />
              <span>调度运营</span>
            </RouterLink>
          </div>
          <form
            class="login-form"
            :aria-label="operator ? '调度运营登录' : '普通用户登录'"
            novalidate
            @submit.prevent="submit"
          >
            <div class="form-fields">
              <label class="input-row">
                <img
                  :src="
                    operator
                      ? '/delivery-assets/fidelity/a15cbdf44f269c4d76cf.svg'
                      : '/delivery-assets/auth-user/input-phone.svg'
                  "
                  alt=""
                  width="23"
                  height="23"
                />
                <input
                  v-model="form.account"
                  name="account"
                  type="text"
                  placeholder="手机号或账号"
                  aria-label="手机号或账号"
                  autocomplete="username"
                  spellcheck="false"
                />
              </label>
              <div class="input-row">
                <img src="/delivery-assets/auth-user/input-lock.svg" alt="" width="24" height="24" />
                <input
                  id="password"
                  v-model="form.password"
                  name="password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="登录密码"
                  aria-label="登录密码"
                  autocomplete="current-password"
                />
                <button
                  class="password-toggle"
                  type="button"
                  :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                  aria-controls="password"
                  :aria-pressed="showPassword"
                  @click="showPassword = !showPassword"
                >
                  <img
                    :src="`/delivery-assets/auth-user/password-${showPassword ? 'visible' : 'hidden'}.svg`"
                    alt=""
                    width="24"
                    height="24"
                  />
                </button>
              </div>
              <div v-if="!operator" class="input-row">
                <img src="/delivery-assets/auth-user/input-shield.svg" alt="" width="24" height="24" />
                <input
                  v-model="form.captcha"
                  name="verification-code"
                  type="text"
                  maxlength="4"
                  placeholder="验证码"
                  aria-label="验证码"
                  autocomplete="one-time-code"
                />
                <button class="request-code" type="button" @click="requestCode">获取验证码</button>
              </div>
              <div v-else class="captcha-row">
                <label class="input-row">
                  <img src="/delivery-assets/auth-user/input-shield.svg" alt="" width="24" height="24" />
                  <input
                    v-model="form.captcha"
                    name="verification-code"
                    placeholder="图形验证码"
                    aria-label="图形验证码"
                    maxlength="4"
                    autocomplete="off"
                  />
                </label>
                <button
                  class="captcha-image"
                  type="button"
                  aria-label="刷新图形验证码"
                  title="点击更换验证码"
                  :disabled="captchaLoading || submitting"
                  @click="refreshCaptcha"
                >
                  <img
                    v-if="challenge"
                    :src="challenge.image_data_url"
                    alt="图形验证码"
                    width="160"
                    height="56"
                  />
                  <span v-else>{{ captchaLoading ? '加载中' : '点击重试' }}</span>
                </button>
                <button
                  class="captcha-refresh"
                  type="button"
                  aria-label="刷新图形验证码"
                  @click="refreshCaptcha"
                  :disabled="captchaLoading || submitting"
                >
                  <img src="/delivery-assets/fidelity/1ce9dc55db9d12971cec.svg" alt="" />
                </button>
              </div>
            </div>
            <p v-if="operator && captchaError" class="captcha-error" role="alert">{{ captchaError }}</p>
            <button class="login-button" type="submit" :disabled="submitting">
              {{ submitting ? '正在登录…' : operator ? '登录运营工作台' : '登录用户端' }}
            </button>
          </form>
          <div class="account-links">
            <span
              >还没有账号？<RouterLink :to="operator ? '/register?role=operator' : '/register'">{{
                operator ? '申请注册' : '立即注册'
              }}</RouterLink></span
            >
            <button v-if="operator" type="button" @click="ElMessage.info('请联系管理员重置运营账号密码')">
              忘记密码?
            </button>
            <RouterLink v-else to="/forgot-password/verify">忘记密码?</RouterLink>
          </div>
          <div class="management-entry">
            <RouterLink to="/admin/login">
              <img src="/delivery-assets/auth-user/input-lock.svg" alt="" width="18" height="18" />
              <span>管理员登录</span>
            </RouterLink>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
.captcha-error {
  color: #b42318;
  font-size: 13px;
  margin: 0;
}
.user-login-page .captcha-image {
  padding: 0;
  cursor: pointer;
}
.user-login-page .captcha-image span {
  font-size: 13px;
  letter-spacing: 0;
}

.user-login-page .captcha-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 115px 26px;
  align-items: center;
  gap: 12px;
  height: 50px;
}
.user-login-page .captcha-image {
  position: relative;
  display: grid;
  place-items: center;
  height: 44px;
  border: 1px solid #d4d6dc;
  border-radius: 4px;
  overflow: hidden;
}
.user-login-page .captcha-image img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.user-login-page .captcha-image span {
  position: relative;
  font-size: 13px;
  line-height: 1.2;
  letter-spacing: 0;
}
.user-login-page .captcha-refresh {
  width: 26px;
  height: 32px;
}
.user-login-page .captcha-refresh img {
  width: 26px;
  height: 26px;
}
.user-login-page .account-links button {
  color: #ff4919;
  font-size: 15px;
}
@media (max-width: 560px) {
  .user-login-page .captcha-row {
    grid-template-columns: minmax(0, 1fr) 84px 22px;
    gap: 7px;
    height: 49px;
  }
  .user-login-page .captcha-image span {
    font-size: 12px;
  }
  .user-login-page .account-links button {
    font-size: 12px;
  }
}
.user-login-page {
  --login-orange: #ff420c;
  min-height: 100vh;
  color: #0d1723;
  background: #e8f4fc;
  font-family: 'Noto Sans SC', 'Microsoft YaHei', 'PingFang SC', sans-serif;
  font-synthesis: none;
}
.user-login-page button,
.user-login-page input {
  color: inherit;
  font: inherit;
}
.user-login-page button {
  padding: 0;
  cursor: pointer;
  background: transparent;
  border: 0;
}
.user-login-page button:focus-visible,
.user-login-page a:focus-visible {
  outline: 2px solid #ff8b62;
  outline-offset: 4px;
}
.user-login-page .site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 102px;
  padding: 0 3.194444vw 0 4.722222vw;
  gap: 24px;
  background: #fffefe;
}
.user-login-page .brand-logo {
  flex: 0 0 auto;
  width: 217px;
  height: auto;
}
.user-login-page .header-links {
  display: flex;
  align-items: center;
  gap: 33px;
  margin-top: 10px;
}
.user-login-page .header-links a,
.user-login-page .header-links button {
  padding: 0;
  color: #35363a;
  font-size: 16px;
  line-height: 24px;
  white-space: nowrap;
}
.user-login-page .header-divider {
  width: 1px;
  height: 20px;
  background: #d7d7d9;
}
.user-login-page .login-scene {
  position: relative;
  isolation: isolate;
}
.user-login-page .scene-art {
  position: absolute;
  z-index: -1;
  inset: 0;
  overflow: hidden;
  background: #e8f4fc;
}
.user-login-page .scene-art > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 15%;
}
.user-login-page .scene-art::before {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, #ffffff66 0%, #ffffff66 42%, #ffffff00 82%);
  content: '';
}
.user-login-page .login-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 36.527778vw;
  align-items: center;
  width: 100%;
  min-height: max(810px, calc(100svh - 102px));
  padding: 46px 3.472222vw 54px 5.555556vw;
  gap: 3vw;
}
.user-login-page .introduction {
  align-self: start;
  padding-top: 105px;
}
.user-login-page h1 {
  margin: 0;
  font-size: 52px;
  font-weight: 700;
  line-height: 64px;
  letter-spacing: 1px;
}
.user-login-page h1 span {
  color: #f13b07;
}
.user-login-page .intro-description {
  margin: 8px 0 0;
  font-size: 18px;
  line-height: 30px;
  letter-spacing: 0.1px;
}
.user-login-page .service-features {
  display: flex;
  padding: 0;
  margin: 28px 0 0;
  gap: 42px;
  list-style: none;
}
.user-login-page .service-features li {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 80px;
  font-size: 16px;
  line-height: 26px;
  letter-spacing: 0.7px;
}
.user-login-page .feature-disc {
  display: grid;
  width: 66px;
  height: 66px;
  margin-bottom: 6px;
  place-items: center;
  background: linear-gradient(130deg, #fff, #fffefd);
  border-radius: 50%;
  box-shadow: 0 3px 12px #d7e7f41a;
}
.user-login-page .feature-disc img {
  width: 42px;
  height: 42px;
}
.user-login-page .login-card {
  padding: 43px calc(4.166667vw + 2px) 31px 4.166667vw;
  background: #fffefefb;
  border: 1px solid #f8fcff;
  border-radius: 22px;
  box-shadow: 0 5px 20px #386a8c21;
}
.user-login-page .login-card h2 {
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  line-height: 46px;
  letter-spacing: 4px;
  text-align: center;
  white-space: nowrap;
}
.user-login-page .login-subtitle {
  margin: 0;
  color: #88878a;
  font-size: 18px;
  line-height: 28px;
  letter-spacing: 0.7px;
  text-align: center;
  white-space: nowrap;
}
.user-login-page .identity-options {
  display: grid;
  grid-template-columns: 1fr 1.05fr;
  margin-top: 28px;
  gap: 6px;
}
.user-login-page .identity-option {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 120px;
  padding: 13px 6px;
  color: #545457;
  font-size: 19px;
  line-height: 28px;
  letter-spacing: 0.8px;
  background: linear-gradient(125deg, #fff, #fdfdfd);
  border: 1px solid #eaecef;
  border-radius: 10px;
}
.user-login-page .identity-option img {
  width: 64px;
  height: 64px;
  object-fit: contain;
}
.user-login-page .identity-option img.dispatch-art {
  width: 72px;
}
.user-login-page .identity-option.selected {
  color: var(--login-orange);
  background: linear-gradient(125deg, #fff8f3, #fff9f5);
  border-color: #ffb3a2;
}
.user-login-page .identity-option.selected > * {
  transform: translateX(-6px);
}
.user-login-page .identity-option.selected::after {
  position: absolute;
  bottom: -1px;
  left: calc(50% - 6px);
  width: 82px;
  height: 3px;
  background: #ff440d;
  border-radius: 3px 3px 0 0;
  content: '';
  transform: translateX(-50%);
}
.user-login-page .login-form {
  margin-top: 28px;
}
.user-login-page .form-fields {
  display: flex;
  flex-direction: column;
  gap: 21px;
}
.user-login-page .input-row {
  display: flex;
  align-items: center;
  width: 100%;
  height: 50px;
  padding: 0 14px;
  gap: 14px;
  background: #fff;
  border: 1px solid #e3e3e6;
  border-radius: 8px;
  box-shadow: 0 0 1px #9fa6aa12;
}
.user-login-page .input-row:focus-within {
  border-color: #ffab90;
  box-shadow: 0 0 0 2px #ff5e2410;
}
.user-login-page .input-row > img {
  flex: 0 0 23px;
  width: 23px;
  height: 24px;
  object-fit: contain;
}
.user-login-page .input-row input {
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  height: 100%;
  padding: 0;
  color: #494c53;
  font-size: 16px;
  letter-spacing: 0.5px;
  background: transparent;
  border: 0;
  outline: none;
}
.user-login-page .input-row input::placeholder {
  color: #969598;
  opacity: 1;
}
.user-login-page .input-row input::-ms-reveal,
.user-login-page .input-row input::-ms-clear {
  display: none;
}
.user-login-page .password-toggle {
  display: grid;
  flex: 0 0 24px;
  width: 24px;
  height: 32px;
  padding: 0;
  place-items: center;
}
.user-login-page .request-code {
  flex: 0 0 auto;
  padding: 0;
  color: #ff4311;
  font-size: 15px;
  line-height: 24px;
  white-space: nowrap;
}
.user-login-page .login-button {
  width: 100%;
  height: 60px;
  margin-top: 25px;
  color: #fff;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: 2px;
  background: linear-gradient(112deg, #ff5120, #ff410f 72%, #fa3c0b);
  border: 1px solid #ff4e1c;
  border-radius: 8px;
}
.user-login-page .login-button:disabled {
  cursor: wait;
  opacity: 0.78;
}
.user-login-page .account-links {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  gap: 12px;
  color: #545458;
  font-size: 15px;
  line-height: 28px;
  white-space: nowrap;
}
.user-login-page .account-links a {
  padding: 0;
  color: #ff4919;
  font-size: 15px;
}
.user-login-page .account-links > span {
  display: flex;
  align-items: center;
  gap: 4px;
}
.user-login-page .management-entry {
  display: flex;
  justify-content: center;
  padding-top: 13px;
  margin-top: 24px;
  border-top: 1px solid #e1e2e5;
}
.user-login-page .management-entry a {
  display: flex;
  align-items: center;
  padding: 0;
  gap: 12px;
  color: #969699;
  font-size: 14px;
  line-height: 24px;
  letter-spacing: 0.6px;
}

@media (min-width: 1800px) {
  .user-login-page .introduction {
    padding-top: clamp(105px, 8vw, 200px);
  }
  .user-login-page h1 {
    font-size: clamp(48px, 3.333333vw, 78px);
    line-height: 1.33333;
  }
  .user-login-page .intro-description {
    font-size: 21px;
    line-height: 34px;
  }
  .user-login-page .service-features {
    margin-top: 30px;
    gap: 54px;
  }
  .user-login-page .feature-disc {
    width: 74px;
    height: 74px;
  }
  .user-login-page .feature-disc img {
    width: 47px;
    height: 47px;
  }
}

@media (max-width: 1200px) {
  .user-login-page .login-layout {
    grid-template-columns: minmax(0, 1fr) 40vw;
    padding-inline: 4vw 3vw;
    gap: 2vw;
  }
  .user-login-page .login-card {
    padding-inline: 30px;
  }
  .user-login-page h1 {
    font-size: 40px;
    line-height: 55px;
  }
  .user-login-page .intro-description {
    font-size: 16px;
    line-height: 28px;
  }
  .user-login-page .service-features {
    gap: 22px;
  }
  .user-login-page .login-card h2 {
    font-size: 29px;
    letter-spacing: 3px;
  }
  .user-login-page .login-subtitle {
    font-size: 16px;
  }
  .user-login-page .input-row {
    padding-inline: 12px;
    gap: 10px;
  }
  .user-login-page .input-row input {
    font-size: 15px;
  }
  .user-login-page .request-code {
    font-size: 14px;
  }
}

@media (min-aspect-ratio: 2/1) and (min-width: 1101px) {
  .user-login-page .login-layout {
    min-height: max(810px, calc(100svh - 102px), 45vw);
  }
  .user-login-page .scene-art > img {
    object-position: center 70%;
  }
}

@media (max-width: 1100px) {
  .user-login-page .site-header {
    height: 90px;
    padding-inline: 5vw;
  }
  .user-login-page .brand-logo {
    width: 195px;
  }
  .user-login-page .header-links {
    margin-top: 3px;
    gap: 20px;
  }
  .user-login-page .header-links a,
  .user-login-page .header-links button {
    font-size: 14px;
  }
  .user-login-page .scene-art > img {
    position: absolute;
    top: 0;
    width: 100%;
    height: auto;
    object-fit: contain;
  }
  .user-login-page .scene-art::before {
    bottom: auto;
    height: 62.55vw;
  }
  .user-login-page .scene-art::after {
    position: absolute;
    inset: 45vw 0 0;
    background: linear-gradient(to bottom, transparent, #e8f4fc 24vw);
    content: '';
  }
  .user-login-page .login-layout {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    min-height: calc(100svh - 90px);
    padding: 0 5vw 36px;
    gap: 0;
  }
  .user-login-page .introduction {
    width: 100%;
    min-height: 0;
    padding-top: calc(62.55vw + 24px);
  }
  .user-login-page h1 {
    font-size: clamp(33px, 4.6vw, 40px);
    line-height: 1.3333;
  }
  .user-login-page .intro-description {
    font-size: 16px;
    line-height: 28px;
  }
  .user-login-page .service-features {
    margin-top: 20px;
    gap: 24px;
  }
  .user-login-page .service-features li {
    font-size: 14px;
  }
  .user-login-page .feature-disc {
    width: 60px;
    height: 60px;
  }
  .user-login-page .feature-disc img {
    width: 39px;
    height: 39px;
  }
  .user-login-page .login-card {
    padding: 35px 7vw 30px;
    margin-top: 28px;
    border-radius: 20px;
  }
  .user-login-page .login-card h2 {
    font-size: 30px;
    letter-spacing: 3px;
  }
  .user-login-page .login-subtitle {
    font-size: 17px;
  }
}

@media (max-width: 560px) {
  .user-login-page .site-header {
    height: 82px;
    padding-inline: 18px;
    gap: 12px;
  }
  .user-login-page .brand-logo {
    width: 170px;
  }
  .user-login-page .header-links {
    margin: 0;
    gap: 11px;
  }
  .user-login-page .header-links a,
  .user-login-page .header-links button {
    font-size: 11px;
    line-height: 20px;
  }
  .user-login-page .header-divider {
    height: 15px;
  }
  .user-login-page .login-layout {
    min-height: calc(100svh - 82px);
    padding: 0 16px 26px;
  }
  .user-login-page .introduction {
    min-height: 0;
    padding: calc(62.55vw + 18px) 5px 0;
  }
  .user-login-page h1 {
    font-size: 32px;
    line-height: 1.38;
    letter-spacing: 0.6px;
  }
  .user-login-page .intro-description {
    margin-top: 13px;
    font-size: 14px;
    line-height: 25px;
  }
  .user-login-page .service-features {
    justify-content: space-between;
    margin-top: 20px;
    gap: 12px;
  }
  .user-login-page .service-features li {
    width: 80px;
    font-size: 13px;
    letter-spacing: 0.4px;
  }
  .user-login-page .feature-disc {
    width: 56px;
    height: 56px;
    margin-bottom: 5px;
  }
  .user-login-page .feature-disc img {
    width: 36px;
    height: 36px;
  }
  .user-login-page .login-card {
    padding: 26px 20px 24px;
    margin-top: 27px;
    border-radius: 19px;
  }
  .user-login-page .login-card h2 {
    font-size: 26px;
    line-height: 38px;
    letter-spacing: 2px;
  }
  .user-login-page .login-subtitle {
    font-size: 14px;
    line-height: 25px;
    letter-spacing: 0.4px;
  }
  .user-login-page .identity-options {
    margin-top: 23px;
    gap: 7px;
  }
  .user-login-page .identity-option {
    height: 108px;
    padding: 10px 4px;
    font-size: 17px;
    line-height: 26px;
  }
  .user-login-page .identity-option img {
    width: 57px;
    height: 57px;
  }
  .user-login-page .identity-option img.dispatch-art {
    width: 65px;
  }
  .user-login-page .identity-option.selected > * {
    transform: none;
  }
  .user-login-page .identity-option.selected::after {
    left: 50%;
    width: 70px;
  }
  .user-login-page .login-form {
    margin-top: 23px;
  }
  .user-login-page .form-fields {
    gap: 17px;
  }
  .user-login-page .input-row {
    height: 49px;
    padding-inline: 11px;
    gap: 10px;
  }
  .user-login-page .input-row > img {
    flex-basis: 21px;
    width: 21px;
    height: 23px;
  }
  .user-login-page .input-row input {
    font-size: 14px;
    letter-spacing: 0.1px;
  }
  .user-login-page .request-code {
    font-size: 12px;
  }
  .user-login-page .password-toggle {
    flex-basis: 22px;
    width: 22px;
  }
  .user-login-page .password-toggle img {
    width: 22px;
    height: 22px;
  }
  .user-login-page .login-button {
    height: 54px;
    margin-top: 22px;
    font-size: 20px;
  }
  .user-login-page .account-links {
    margin-top: 13px;
    gap: 8px;
    font-size: 12px;
  }
  .user-login-page .account-links a {
    font-size: 12px;
  }
  .user-login-page .account-links > span {
    gap: 1px;
  }
  .user-login-page .management-entry {
    padding-top: 13px;
    margin-top: 19px;
  }
  .user-login-page .management-entry a {
    font-size: 13px;
  }
}

@media (max-width: 370px) {
  .user-login-page .site-header {
    padding-inline: 14px;
    gap: 10px;
  }
  .user-login-page .brand-logo {
    width: 160px;
  }
  .user-login-page .header-links {
    gap: 8px;
  }
  .user-login-page .header-links a,
  .user-login-page .header-links button {
    font-size: 10px;
  }
  .user-login-page .login-card {
    padding-inline: 16px;
  }
  .user-login-page .login-card h2 {
    font-size: 25px;
  }
}
</style>
