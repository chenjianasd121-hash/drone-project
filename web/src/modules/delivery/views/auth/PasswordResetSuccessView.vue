<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import RecoveryFooter from '@/modules/delivery/components/auth/RecoveryFooter.vue'
import RecoveryHeader from '@/modules/delivery/components/auth/RecoveryHeader.vue'
import { loadPasswordResetResult } from '@/modules/delivery/stores/passwordReset'
import './forgot-password-view.css'

const router = useRouter()
const autoRedirectCancelled = ref(false)
const result = loadPasswordResetResult()
const resetTime = computed(() =>
  result?.resetAt
    ? new Intl.DateTimeFormat('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(new Date(result.resetAt))
    : '--',
)

function cancelAutoRedirect() {
  autoRedirectCancelled.value = true
  ElMessage.success('已取消自动跳转')
}

function showSecurityGuide() {
  ElMessage.info('请妥善保管新密码；如非本人操作，请立即联系平台服务人员。')
}
</script>

<template>
  <div class="forgot-password-page page-success">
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
          <h1 id="page-slogan"><span>账号安全</span>，<br />由每一步守护</h1>
          <p class="intro-description">新密码已经生效，请使用新密码重新登录云翼乡递。</p>
          <ul class="success-features">
            <li>
              <img
                src="/delivery-assets/forgot-password/check-circle-green.svg"
                alt=""
                width="24"
                height="24"
              />
              <span>身份已验证</span>
            </li>
            <li>
              <img
                src="/delivery-assets/forgot-password/check-circle-green.svg"
                alt=""
                width="24"
                height="24"
              />
              <span>密码已更新</span>
            </li>
            <li>
              <img
                src="/delivery-assets/forgot-password/check-circle-green.svg"
                alt=""
                width="24"
                height="24"
              />
              <span>账号已保护</span>
            </li>
          </ul>
        </section>

        <section class="recovery-card success-card" aria-labelledby="card-title">
          <div class="card-core">
            <ol class="steps success" aria-label="找回密码步骤">
              <li class="done">
                <span class="step-number">
                  <img
                    src="/delivery-assets/forgot-password/check-circle-green.svg"
                    alt=""
                    width="24"
                    height="24"
                  />
                </span>
                <span>身份验证</span>
              </li>
              <li class="step-line" aria-hidden="true"></li>
              <li class="done"><span class="step-number">2</span><span>设置新密码</span></li>
            </ol>

            <div class="completion-tag">重置完成</div>
            <div class="success-disc">
              <img src="/delivery-assets/forgot-password/success-check.svg" alt="" width="37" height="37" />
            </div>
            <h2 id="card-title">密码重置成功</h2>
            <p class="success-subtitle">您的新登录密码已经生效</p>
            <p class="success-description">请返回登录页面，使用绑定手机号或账号及新密码重新登录。</p>

            <dl class="result-panel blue">
              <div>
                <dt>账号类型：</dt>
                <dd>普通用户</dd>
              </div>
              <div>
                <dt>绑定手机号：</dt>
                <dd>{{ result?.phoneMasked ?? '--' }}</dd>
              </div>
              <div>
                <dt>重置时间：</dt>
                <dd>
                  <time :datetime="result?.resetAt">{{ resetTime }}</time>
                </dd>
              </div>
              <div>
                <dt>处理结果：</dt>
                <dd>新密码已生效<span class="result-badge">成功</span></dd>
              </div>
            </dl>

            <aside class="notice green success-notice">
              <img
                class="notice-icon"
                src="/delivery-assets/forgot-password/shield-check-green.svg"
                alt=""
                width="32"
                height="32"
              />
              <div>
                <strong>账号安全状态正常</strong>
                <p>
                  原登录密码已经失效。后续请使用新密码登录，并妥善保管账号信息。<br />其他设备再次访问敏感功能时可能需要重新验证。
                </p>
              </div>
            </aside>

            <div class="success-actions">
              <button class="primary-button" type="button" @click="router.push('/login')">返回登录</button>
              <button class="secondary-button" type="button" @click="router.push('/')">返回首页</button>
            </div>

            <p class="countdown-note">
              <span>{{ autoRedirectCancelled ? '已取消自动返回登录页面' : '10秒后自动返回登录页面' }}</span>
              <span class="divider" aria-hidden="true"></span>
              <button type="button" @click="cancelAutoRedirect">取消自动跳转</button>
            </p>
          </div>

          <aside class="notice orange success-warning">
            <img
              class="notice-icon"
              src="/delivery-assets/forgot-password/shield-notice-orange.svg"
              alt=""
              width="24"
              height="24"
            />
            <div>
              <p>如果本次密码重置并非您本人操作，请立即联系平台服务人员并暂停使用当前账号。</p>
              <button class="orange-link" type="button" @click="showSecurityGuide">查看账号安全说明</button>
            </div>
          </aside>
          <p class="scope-note">
            本次操作仅修改普通用户账号的登录密码，不会改变订单、常用收货节点和消息通知设置。
          </p>
        </section>
      </div>
    </main>

    <RecoveryFooter />
  </div>
</template>
