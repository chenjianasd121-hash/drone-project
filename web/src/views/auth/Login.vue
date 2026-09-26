<script setup lang="ts">
import { onMounted, reactive, ref, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import PrototypeControl from '@/components/PrototypeControl.vue'
import { useSessionStore } from '@/stores/session'
import { useLoginCaptcha } from '@/composables/useLoginCaptcha'
import type { FormValues } from '@/types/prototype'
const form = reactive<FormValues>({ f0: '', f1: '', f2: '' })
const busy = ref(false)
const passwordVisible = ref(false)
const session = useSessionStore()
const route = useRoute()
const router = useRouter()
const { challenge, loading: captchaLoading, error: captchaError, refresh } = useLoginCaptcha()
let disposed = false
let succeeded = false
onBeforeUnmount(() => {
  disposed = true
  if (busy.value && !succeeded) session.logout()
})
onMounted(() => {
  void refresh()
})
function refreshCaptcha() {
  form.f2 = ''
  void refresh()
}
async function login() {
  if (busy.value) return
  if (!String(form.f0).trim() || !form.f1) return void ElMessage.warning('请输入账号和密码')
  if (!challenge.value || String(form.f2).trim().length !== 4)
    return void ElMessage.warning('请输入图中的四位验证码')
  busy.value = true
  try {
    await session.login(String(form.f0), String(form.f1), challenge.value.captcha_id, String(form.f2))
    if (disposed) return
    succeeded = true
    const target = typeof route.query.redirect === 'string' ? route.query.redirect : ''
    const resolved = target.startsWith('/admin/') && !target.startsWith('//') ? router.resolve(target) : null
    await router.replace(resolved?.meta.roles?.includes('ADMIN') ? target : '/admin/overview')
    ElMessage.success('登录成功')
  } catch (error) {
    if (!disposed && !(error instanceof DOMException && error.name === 'AbortError')) {
      ElMessage.error(error instanceof Error ? error.message : '登录失败')
      refreshCaptcha()
    }
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div class="prototype-page theme-f8f787a6f9" data-page="login">
    <header class="site-header">
      <img
        class="brand-logo app-logo"
        src="/logo.png"
        alt="云翼乡递 · 让物流飞进乡村"
        width="217"
        height="65"
      />
      <nav class="header-links" aria-label="辅助导航">
        <button class="appearance-only" type="button" @click="router.push('/')">返回首页</button>
        <span class="header-divider" aria-hidden="true"></span>
        <button class="appearance-only" type="button" @click="ElMessage.info('帮助与反馈暂未接入')">
          帮助与反馈
        </button>
      </nav>
    </header>
    <main class="login-scene">
      <div class="scene-art" aria-hidden="true">
        <picture>
          <source srcset="/assets/ca0a2341f102e051.webp" type="image/webp" />
          <img
            src="/assets/ca0a2341f102e051.png"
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
                ><img src="/assets/fef1313766a2f224.svg" alt="" width="42" height="42" /></span
              ><span>在线下单</span>
            </li>
            <li>
              <span class="feature-disc"
                ><img src="/assets/7af26f04b64024c8.svg" alt="" width="42" height="42" /></span
              ><span>实时追踪</span>
            </li>
            <li>
              <span class="feature-disc"
                ><img src="/assets/be3a23e0ce3d6545.svg" alt="" width="42" height="42" /></span
              ><span>安全投放</span>
            </li>
          </ul>
        </section>
        <section class="login-card" aria-labelledby="login-title">
          <h2 id="login-title">管理专用通道</h2>
          <p class="login-subtitle">仅限已授权的系统管理员使用</p>
          <div class="title-accent" aria-hidden="true"></div>
          <form class="login-form" aria-label="管理员登录" novalidate="true" @submit.prevent="login()">
            <div class="form-field">
              <label for="admin-account">手机号或账号</label>
              <div class="input-row">
                <img src="/assets/28618bb0336e52ce.svg" alt="" width="24" height="24" /><PrototypeControl
                  id="admin-account"
                  placeholder="手机号或账号"
                  autocomplete="username"
                  spellcheck="false"
                  v-model="form['f0']"
                  mode="text"
                  data-field="f0"
                  :disabled="false || busy"
                  aria-label="手机号或账号"
                  class="prototype-input"
                />
              </div>
            </div>
            <div class="form-field">
              <label for="admin-password">登录密码</label>
              <div class="input-row">
                <img src="/assets/3117ee778e8ea4e6.svg" alt="" width="24" height="24" /><PrototypeControl
                  id="admin-password"
                  placeholder="请输入登录密码"
                  autocomplete="current-password"
                  v-model="form['f1']"
                  data-field="f1"
                  :disabled="false || busy"
                  aria-label="请输入登录密码"
                  class="prototype-input"
                  :mode="passwordVisible ? 'text' : 'password'"
                /><button
                  class="password-toggle"
                  type="button"
                  :aria-label="passwordVisible ? '隐藏密码' : '显示密码'"
                  aria-controls="admin-password"
                  :aria-pressed="passwordVisible"
                  @click="passwordVisible = !passwordVisible"
                >
                  <img src="/assets/1f492828c2b22db6.svg" alt="" width="23" height="23" />
                </button>
              </div>
            </div>
            <div class="form-field captcha-field">
              <label for="admin-captcha">图形验证码</label>
              <div class="captcha-row">
                <div class="input-row">
                  <img src="/assets/6e5672a4fddc1e30.svg" alt="" width="24" height="24" /><PrototypeControl
                    id="admin-captcha"
                    placeholder="请输入图形验证码"
                    autocomplete="off"
                    spellcheck="false"
                    v-model="form['f2']"
                    mode="text"
                    data-field="f2"
                    :disabled="false || busy"
                    aria-label="请输入图形验证码"
                    class="prototype-input"
                  />
                </div>
                <div class="captcha-preview">
                  <button
                    class="captcha-code live-captcha"
                    type="button"
                    aria-label="刷新图形验证码"
                    title="点击更换验证码"
                    :disabled="captchaLoading || busy"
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
                    class="refresh-captcha appearance-only"
                    type="button"
                    @click="refreshCaptcha"
                    :disabled="captchaLoading || busy"
                  >
                    换一张
                  </button>
                </div>
              </div>
            </div>
            <p v-if="captchaError" class="captcha-error" role="alert">{{ captchaError }}</p>
            <button class="login-button appearance-only" type="submit" :disabled="busy">
              {{ busy ? '正在登录...' : '安全登录管理后台' }}
            </button>
          </form>
          <p class="authorization-note">
            <img src="/assets/6e5672a4fddc1e30.svg" alt="" width="23" height="25" /><span
              >管理账号不支持公开注册，如需权限请联系系统负责人。</span
            >
          </p>
          <div class="management-label">
            <RouterLink class="back-to-user-login" to="/login">
              <ArrowLeft aria-hidden="true" />
              <span>返回用户登录</span>
            </RouterLink>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
.live-captcha {
  padding: 0;
  overflow: hidden;
  cursor: pointer;
}
.live-captcha img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.captcha-error {
  color: #b42318;
  font-size: 13px;
  margin: 6px 0;
}

.management-label .back-to-user-login {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 32px;
  color: #626d7d;
  text-decoration: none;
}
.management-label .back-to-user-login:hover {
  color: #ff4b14;
}
.back-to-user-login:focus-visible {
  outline: 2px solid #ff915b;
  outline-offset: 4px;
  border-radius: 3px;
}
.back-to-user-login svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}
</style>
