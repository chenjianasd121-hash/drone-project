<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('user-created')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="a73a3f90e6"
    body-class="dialog-page create-success"
    outer-class=""
    width="448"
    ><section
      class="prototype-dialog user-dialog create-success-dialog"
      aria-labelledby="dialog-title"
      style="--dw: 448; --dh: 767; --dx: -10; --dy: 4"
    >
      <header class="success-heading">
        <span class="hero-symbol green"
          ><img src="/assets/4d56d0724df20a86.svg" alt="" aria-hidden="true" class="icon"
        /></span>
        <h2 id="dialog-title">{{ page.display('账号创建成功') }}</h2>
        <p>{{ page.display('普通用户账号已创建，当前等待用户完成激活。') }}</p>
        <div class="success-tags">
          <span class="tag normal">{{ page.display('创建成功') }}</span
          ><span class="tag pending">{{ page.display('待激活') }}</span>
        </div>
      </header>
      <dl class="surface created-summary">
        <div class="kv">
          <dt>{{ page.display('用户姓名：') }}</dt>
          <dd>{{ page.display('赵同学') }}</dd>
        </div>
        <div class="kv">
          <dt>{{ page.display('用户编号：') }}</dt>
          <dd>{{ page.display('USR-0031') }}</dd>
        </div>
        <div class="kv">
          <dt>{{ page.display('账号角色：') }}</dt>
          <dd>{{ page.display('普通用户') }}</dd>
        </div>
        <div class="kv">
          <dt>{{ page.display('手机号码：') }}</dt>
          <dd>{{ page.display('136****5218') }}</dd>
        </div>
        <div class="kv">
          <dt>{{ page.display('账号状态：') }}</dt>
          <dd>
            <strong class="text-orange">{{ page.display('待激活') }}</strong>
          </dd>
        </div>
        <div class="kv">
          <dt>{{ page.display('创建时间：') }}</dt>
          <dd>{{ page.display('2026-09-06 10:28:36') }}</dd>
        </div>
        <div class="kv">
          <dt>{{ page.display('创建人：') }}</dt>
          <dd>{{ page.display('系统管理员') }}</dd>
        </div>
      </dl>
      <section class="surface activation-notification">
        <h3>
          <span class="little-symbol"
            ><img src="/assets/9840218d3acad98b.svg" alt="" aria-hidden="true" class="icon" /></span
          >{{ page.display('账号激活通知') }}
        </h3>
        <h4>{{ page.display('短信激活通知已发送') }}</h4>
        <p>
          {{ page.display('激活入口已发送至136****5218，用户需要通过本人手机完成身份验证并设置登录密码。') }}
        </p>
        <p class="muted">{{ page.display('激活链接有效期：24小时') }}</p>
        <button
          type="button"
          class="button"
          @click="page.act('重新发送激活通知', undefined, '账号激活通知')"
          :aria-disabled="!page.isAvailable('重新发送激活通知')"
          :title="page.actionTitle('重新发送激活通知')"
        >
          {{ page.display('重新发送激活通知') }}
        </button>
      </section>
      <section class="message-card orange account-security">
        <img src="/assets/a68f48b1d34d2de9.svg" alt="" aria-hidden="true" class="icon" />
        <div class="message-copy">
          <h3>{{ page.display('账号安全说明') }}</h3>
          <p>
            {{
              page.display(
                '管理员无法查看或设置用户的明文密码。用户完成激活后，方可登录普通用户端使用配送服务。',
              )
            }}
          </p>
          <p class="muted">{{ page.display('本次账号创建操作已记录至系统日志。') }}</p>
        </div>
      </section>
      <div class="scope-note">
        <img src="/assets/2a6462589f108f4a.svg" alt="" aria-hidden="true" class="icon" />
        <p>
          {{
            page.display(
              '激活后仅可进入普通用户端、创建并查看本人订单与配送状态、管理个人资料和常用收货节点；不能进入调度运营端或系统管理后台、不能查看他人订单、不能创建 Mission、不能控制无人机。',
            )
          }}<br />{{ page.display('或查看机载视觉视频，不能修改站点收货节点配置。') }}
        </p>
      </div>
      <footer class="dialog-actions create-success-actions">
        <button
          type="button"
          class="button"
          data-close=""
          @click="page.act('关闭', undefined, '账号创建成功')"
          :aria-disabled="!page.isAvailable('关闭')"
          :title="page.actionTitle('关闭')"
        >
          {{ page.display('关闭') }}</button
        ><button
          type="button"
          class="button"
          @click="page.act('查看用户详情', undefined, '账号创建成功')"
          :aria-disabled="!page.isAvailable('查看用户详情')"
          :title="page.actionTitle('查看用户详情')"
        >
          {{ page.display('查看用户详情') }}</button
        ><button
          type="button"
          class="button primary"
          @click="page.act('继续新建用户', undefined, '账号创建成功')"
          :aria-disabled="!page.isAvailable('继续新建用户')"
          :title="page.actionTitle('继续新建用户')"
          :disabled="page.busy.value"
        >
          {{ page.display('继续新建用户') }}
        </button>
      </footer>
    </section></PrototypeDialog
  >
</template>
