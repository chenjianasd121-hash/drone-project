<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('user-enabled')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="a73a3f90e6"
    body-class="dialog-page enable-success"
    outer-class=""
    width="435"
    ><section
      class="prototype-dialog user-dialog enable-success-dialog"
      aria-labelledby="dialog-title"
      style="--dw: 435; --dh: 813; --dx: 9.5; --dy: 16"
    >
      <button
        type="button"
        class="dialog-close"
        data-close=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '账号重新启用成功')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img src="/assets/ff29b70f0a037d6f.svg" alt="" aria-hidden="true" class="icon" />
      </button>
      <header class="success-heading">
        <span class="hero-symbol green"
          ><img src="/assets/a360c355ad35863b.svg" alt="" aria-hidden="true" class="icon"
        /></span>
        <h2 id="dialog-title">{{ page.display('账号重新启用成功') }}</h2>
        <p>{{ page.display('张同学的普通用户账号已恢复正常使用。') }}</p>
        <span class="tag normal">{{ page.display('正常') }}</span>
      </header>
      <div class="surface restored-summary two-col">
        <dl>
          <div class="kv">
            <dt>{{ page.display('用户姓名：') }}</dt>
            <dd>{{ page.display('张同学') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('用户编号：') }}</dt>
            <dd>{{ page.display('USR-0001') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('手机号码：') }}</dt>
            <dd>{{ page.display('138****6688') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('账号角色：') }}</dt>
            <dd>{{ page.display('普通用户') }}</dd>
          </div>
        </dl>
        <dl>
          <div class="kv">
            <dt>{{ page.display('原账号状态：') }}</dt>
            <dd>
              <span class="tag gray">{{ page.display('已停用') }}</span
              >{{ page.display(' → ') }}<span class="tag normal">{{ page.display('正常') }}</span>
            </dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('当前账号状态：') }}</dt>
            <dd>
              <span class="tag normal">{{ page.display('正常') }}</span>
            </dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('启用时间：') }}</dt>
            <dd>{{ page.display('2026-09-06 12:08:46') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('操作人：') }}</dt>
            <dd>{{ page.display('系统管理员') }}</dd>
          </div>
        </dl>
      </div>
      <section class="surface restored-results">
        <h3>{{ page.display('账号恢复结果') }}</h3>
        <div class="three-col result-grid">
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('登录普通用户端：已恢复')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('查看配送进度：已恢复')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/7d000ef9e7ff1be5.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('历史订单：完整保留')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('创建本人订单：已恢复')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/7d000ef9e7ff1be5.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('个人资料：保持不变')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/7d000ef9e7ff1be5.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('账号角色：仍为普通用户')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('查看本人历史订单：已恢复')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/7d000ef9e7ff1be5.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('常用收货节点：保持不变')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('系统日志：已记录')
            }}</span>
          </p>
        </div>
      </section>
      <section class="message-card blue restored-message">
        <img src="/assets/83a20773839d1107.svg" alt="" aria-hidden="true" class="icon" />
        <div class="message-copy">
          <h3>{{ page.display('账号启用通知已发送') }}</h3>
          <p>{{ page.display('系统已通过站内消息和短信向138****6688发送账号恢复通知。') }}</p>
          <p>{{ page.display('通知摘要： 您的云翼乡递账号已恢复使用，可以使用原账号和密码重新登录。') }}</p>
        </div>
        <span class="tag normal">{{ page.display('发送成功') }}</span>
      </section>
      <section class="message-card orange restored-security">
        <img src="/assets/a68f48b1d34d2de9.svg" alt="" aria-hidden="true" class="icon" />
        <div class="message-copy">
          <h3>{{ page.display('账号权限未发生变化') }}</h3>
          <p>
            {{
              page.display(
                '本次操作仅恢复普通用户账号的登录和配送服务权限，不会改变账号角色，也不会授予调度运营或系统管理权限。',
              )
            }}
          </p>
          <p>{{ page.display('本次账号启用操作已记录至系统日志。') }}</p>
        </div>
      </section>
      <p class="surface login-tip">
        {{
          page.display(
            '用户可以使用原账号和原密码重新登录。如用户忘记密码，可通过普通用户端的密码流程重新设置。',
          )
        }}
      </p>
      <footer class="dialog-actions three-buttons">
        <button
          type="button"
          class="button"
          data-close=""
          @click="page.act('关闭', undefined, '账号重新启用成功')"
          :aria-disabled="!page.isAvailable('关闭')"
          :title="page.actionTitle('关闭')"
        >
          {{ page.display('关闭') }}</button
        ><button
          type="button"
          class="button"
          @click="page.act('查看用户详情', undefined, '账号重新启用成功')"
          :aria-disabled="!page.isAvailable('查看用户详情')"
          :title="page.actionTitle('查看用户详情')"
        >
          {{ page.display('查看用户详情') }}</button
        ><button
          type="button"
          class="button primary"
          data-close=""
          @click="page.act('返回用户列表', undefined, '账号重新启用成功')"
          :aria-disabled="!page.isAvailable('返回用户列表')"
          :title="page.actionTitle('返回用户列表')"
          :disabled="page.busy.value"
        >
          {{ page.display('返回用户列表') }}
        </button>
      </footer>
      <p class="operation-rule">
        {{
          page.display(
            '操作规则：“关闭”关闭该结果弹窗并保留当前列表；“查看用户详情”打开 USR-0001 详情；“返回用户列表”关闭弹窗并返回普通用户管理页面。',
          )
        }}
      </p>
      <div class="bottom-link">
        <button
          type="button"
          class="text-link"
          @click="page.act('查看操作日志', undefined, '账号重新启用成功')"
          :aria-disabled="!page.isAvailable('查看操作日志')"
          :title="page.actionTitle('查看操作日志')"
        >
          {{ page.display('查看操作日志') }}
        </button>
      </div>
    </section></PrototypeDialog
  >
</template>
