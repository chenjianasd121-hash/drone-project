<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('user-disabled')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="a73a3f90e6"
    body-class="dialog-page disable-success"
    outer-class=""
    width="484"
    ><section
      class="prototype-dialog user-dialog disable-success-dialog"
      aria-labelledby="dialog-title"
      style="--dw: 484; --dh: 806; --dx: 0; --dy: 3"
    >
      <button
        type="button"
        class="dialog-close"
        data-close=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '账号停用成功')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img src="/assets/ff29b70f0a037d6f.svg" alt="" aria-hidden="true" class="icon" />
      </button>
      <header class="success-heading">
        <span class="hero-symbol orange"
          ><img src="/assets/8c0bd87104041a38.svg" alt="" aria-hidden="true" class="icon"
        /></span>
        <h2 id="dialog-title">{{ page.display('账号停用成功') }}</h2>
        <p>{{ page.display('张同学的普通用户账号已暂停使用。') }}</p>
        <span class="tag gray">{{ page.display('已停用') }}</span>
      </header>
      <dl class="surface stopped-summary">
        <div class="three-col">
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
          <div class="kv">
            <dt>{{ page.display('原账号状态：') }}</dt>
            <dd>{{ page.display('正常 → 已停用') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('当前账号状态：') }}</dt>
            <dd>{{ page.display('已停用') }}</dd>
          </div>
        </div>
        <div class="two-col">
          <div class="kv">
            <dt>{{ page.display('停用原因：') }}</dt>
            <dd>{{ page.display('用户主动申请停用') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('停用方式：') }}</dt>
            <dd>{{ page.display('停用至管理员手动恢复') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('停用时间：') }}</dt>
            <dd>{{ page.display('2026-09-06 11:58:32') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('操作人：') }}</dt>
            <dd>{{ page.display('系统管理员') }}</dd>
          </div>
        </div>
      </dl>
      <section class="surface stopped-result">
        <h3>{{ page.display('停用结果') }}</h3>
        <div class="two-col result-grid">
          <p class="result-line">
            <img src="/assets/5e29d75c8a44b258.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('登录权限： 已关闭')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('个人资料： 完整保留')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/5e29d75c8a44b258.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('创建订单： 已关闭')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('常用收货节点： 完整保留')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/5e29d75c8a44b258.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('查看完整个人订单： 已限制')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('系统日志： 已记录')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('历史订单： 完整保留')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('重新启用： 允许')
            }}</span>
          </p>
        </div>
      </section>
      <section class="message-card blue stopped-message">
        <img src="/assets/6b6f2eb2bf9d5420.svg" alt="" aria-hidden="true" class="icon" />
        <div class="message-copy">
          <h3>{{ page.display('停用通知已发送') }}</h3>
          <p>{{ page.display('系统已通过站内消息和短信向138****6688发送账号停用通知。') }}</p>
        </div>
        <span class="tag normal">{{ page.display('发送成功') }}</span>
      </section>
      <section class="message-card orange stopped-security">
        <img src="/assets/4d34d0046d383c81.svg" alt="" aria-hidden="true" class="icon" />
        <div class="message-copy">
          <h3>{{ page.display('账号数据仍然保留') }}</h3>
          <p>
            {{
              page.display(
                '停用操作不会删除用户资料、历史订单或审计记录。账号需要由管理员重新启用后才能恢复登录和下单。',
              )
            }}
          </p>
          <p>{{ page.display('本次账号停用操作已记录至系统日志。') }}</p>
        </div>
      </section>
      <footer class="dialog-actions three-buttons">
        <button
          type="button"
          class="button"
          data-close=""
          @click="page.act('关闭', undefined, '账号停用成功')"
          :aria-disabled="!page.isAvailable('关闭')"
          :title="page.actionTitle('关闭')"
        >
          {{ page.display('关闭') }}</button
        ><button
          type="button"
          class="button"
          @click="page.act('查看用户详情', undefined, '账号停用成功')"
          :aria-disabled="!page.isAvailable('查看用户详情')"
          :title="page.actionTitle('查看用户详情')"
        >
          {{ page.display('查看用户详情') }}</button
        ><button
          type="button"
          class="button primary"
          data-close=""
          @click="page.act('返回用户列表', undefined, '账号停用成功')"
          :aria-disabled="!page.isAvailable('返回用户列表')"
          :title="page.actionTitle('返回用户列表')"
          :disabled="page.busy.value"
        >
          {{ page.display('返回用户列表') }}
        </button>
      </footer>
      <div class="bottom-link">
        <button
          type="button"
          class="text-orange"
          @click="page.act('重新启用账号', undefined, '账号停用成功')"
          :aria-disabled="!page.isAvailable('重新启用账号')"
          :title="page.actionTitle('重新启用账号')"
        >
          {{ page.display('重新启用账号') }}
        </button>
      </div>
    </section></PrototypeDialog
  >
</template>
