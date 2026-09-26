<script setup lang="ts">
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import UserAccountSidebar from '@/modules/delivery/components/UserAccountSidebar.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
const page = useFidelityPage('user-profile')

function navigateSidebar(label: string) {
  void page.act(label, undefined, 'sidebar-link')
}
</script>
<template>
  <div class="fidelity-page fidelity-user-profile" data-fidelity="user-profile">
    <WorkspaceHeader role="USER" />

    <main class="account-layout" aria-label="用户个人中心">
      <UserAccountSidebar
        active="profile"
        :display-name="page.display('张同学')"
        @navigate="navigateSidebar"
      />

      <div class="account-content">
        <section class="profile-panel surface" aria-labelledby="profile-title">
          <h2 class="profile-heading" id="profile-title">
            <img
              src="/delivery-assets/user-profile/person-orange.svg"
              alt=""
              width="30"
              height="30"
            />个人资料
          </h2>
          <form class="profile-form" @submit.prevent="page.submit()">
            <div class="form-row">
              <label for="nickname">姓名 / 称呼</label
              ><input
                id="nickname"
                name="nickname"
                autocomplete="off"
                v-model="page.form['nickname']"
                data-field="nickname"
              />
            </div>
            <div class="form-row">
              <label for="phone-number">手机号</label>
              <div class="phone-field">
                <input
                  id="phone-number"
                  readonly="true"
                  v-model="page.form['phone-number']"
                  data-field="phone-number"
                /><span class="verified"
                  ><img
                    src="/delivery-assets/user-profile/verified.svg"
                    alt=""
                    width="21"
                    height="21"
                  />已绑定</span
                >
              </div>
            </div>
            <div class="form-row">
              <label for="default-node">常用收货节点</label>
              <div class="select-field">
                <select
                  id="default-node"
                  name="default-node"
                  v-model="page.form['default-node']"
                  data-field="default-node"
                >
                  <option>NODE-001 宿舍区智能收货垫</option></select
                ><img src="/delivery-assets/user-send/chevron-down.svg" alt="" width="20" height="20" />
              </div>
            </div>
            <div class="form-row form-actions">
              <span aria-hidden="true"></span
              ><button
                class="save-button"
                type="button"
                @click="page.act('保存', undefined, 'save-button')"
                :disabled="false || page.busy.value"
              >
                保存
              </button>
            </div>
          </form>
        </section>

        <div class="detail-grid">
          <section class="node-panel surface" aria-labelledby="node-title">
            <h2 class="section-heading" id="node-title">
              <img
                src="/delivery-assets/user-profile/pin-orange.svg"
                alt=""
                width="31"
                height="31"
              />常用收货节点
            </h2>
            <div class="node-card">
              <div class="node-card-title">
                <img
                  src="/delivery-assets/user-profile/node-selected.svg"
                  alt="已选节点"
                  width="32"
                  height="32"
                />
                <p>NODE-001 宿舍区智能<br />收货垫</p>
                <img
                  class="node-star"
                  src="/delivery-assets/user-profile/star-orange.svg"
                  alt="常用"
                  width="28"
                  height="28"
                />
              </div>
              <p class="node-station">
                <img
                  src="/delivery-assets/user-profile/pin-outline.svg"
                  alt=""
                  width="17"
                  height="17"
                />学校配送服务站
              </p>
              <p class="node-hint">仅可从已启用固定节点中选择，<br />不支持填写任意地址或坐标</p>
              <div class="node-actions">
                <button
                  class="set-default"
                  type="button"
                  @click="page.act('设为常用', undefined, 'set-default')"
                >
                  设为常用</button
                ><button
                  class="unset-default"
                  type="button"
                  @click="page.act('取消常用', undefined, 'unset-default')"
                >
                  取消常用
                </button>
              </div>
            </div>
          </section>

          <section class="notifications-panel surface" aria-labelledby="notifications-title">
            <h2 class="section-heading" id="notifications-title">
              <img
                src="/delivery-assets/user-profile/bell-orange.svg"
                alt=""
                width="31"
                height="31"
              />消息通知
            </h2>
            <div class="notification-row">
              <div class="notification-copy">
                <h3 id="order-label">订单状态通知</h3>
                <p id="order-help">订单发出、运输、投递等状态变更通知</p>
              </div>
              <button
                class="switch"
                type="button"
                role="switch"
                aria-checked="true"
                aria-labelledby="order-label"
                aria-describedby="order-help"
                @click="page.act('', undefined, 'switch')"
              >
                <span></span>
              </button>
            </div>
            <div class="notification-row">
              <div class="notification-copy">
                <h3 id="exception-label">配送异常通知</h3>
                <p id="exception-help">无人机配送异常、延误等情况通知</p>
              </div>
              <button
                class="switch"
                type="button"
                role="switch"
                aria-checked="true"
                aria-labelledby="exception-label"
                aria-describedby="exception-help"
                @click="page.act('', undefined, 'switch')"
              >
                <span></span>
              </button>
            </div>
            <div class="notification-row">
              <div class="notification-copy">
                <h3 id="delivered-label">投件完成通知</h3>
                <p id="delivered-help">包裹已投件完成的通知</p>
              </div>
              <button
                class="switch"
                type="button"
                role="switch"
                aria-checked="false"
                aria-labelledby="delivered-label"
                aria-describedby="delivered-help"
                @click="page.act('', undefined, 'switch')"
              >
                <span></span>
              </button>
            </div>
          </section>

          <section class="security-panel surface" aria-labelledby="security-title">
            <h2 class="section-heading" id="security-title">
              <img
                src="/delivery-assets/user-profile/shield-orange.svg"
                alt=""
                width="31"
                height="31"
              />账号安全
            </h2>
            <button
              class="security-row"
              type="button"
              @click="page.act('修改密码定期修改密码，保障账号安全', undefined, 'security-row')"
            >
              <span class="security-copy"
                ><strong>修改密码</strong><span>定期修改密码，保障账号安全</span></span
              ><img
                class="row-chevron"
                src="/delivery-assets/user-profile/chevron-right.svg"
                alt=""
                width="20"
                height="20"
              />
            </button>
            <button
              class="security-row phone-security"
              type="button"
              @click="
                page.act(
                  '手机号验证用于登录验证和接收账号安全通知已验证',
                  undefined,
                  'security-row phone-security',
                )
              "
            >
              <span class="security-copy"
                ><strong>手机号验证</strong><span>用于登录验证和接收账号安全通知</span></span
              ><span class="verified"
                ><img
                  src="/delivery-assets/user-profile/verified.svg"
                  alt=""
                  width="21"
                  height="21"
                />已验证</span
              ><img
                class="row-chevron"
                src="/delivery-assets/user-profile/chevron-right.svg"
                alt=""
                width="20"
                height="20"
              />
            </button>
            <div class="login-records">
              <h3>最近登录记录</h3>
              <p>如发现异常登录，请及时修改密码</p>
              <div class="login-record">
                <img
                  class="device-icon"
                  src="/delivery-assets/user-profile/desktop.svg"
                  alt="电脑"
                  width="22"
                  height="22"
                /><time datetime="2026-09-02T14:32:18">2026-09-02 14:32:18</time
                ><span class="login-location">中国 · 江苏 · 南京</span
                ><span class="current-login">本次登录</span>
              </div>
              <button
                class="login-record"
                type="button"
                @click="page.act('2026-09-01 09:22:11中国 · 江苏 · 南京', undefined, 'login-record')"
              >
                <img
                  class="device-icon"
                  src="/delivery-assets/user-profile/mobile.svg"
                  alt="手机"
                  width="22"
                  height="22"
                /><time datetime="2026-09-01T09:22:11">2026-09-01 09:22:11</time
                ><span class="login-location">中国 · 江苏 · 南京</span
                ><img
                  class="row-chevron"
                  src="/delivery-assets/user-profile/chevron-right.svg"
                  alt=""
                  width="20"
                  height="20"
                />
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>
<style scoped src="./user-profile.css"></style>
