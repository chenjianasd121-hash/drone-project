<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('drone-created')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="371d0fafb1"
    body-class=""
    outer-class="modal-layer registered-layer"
    width="760"
    ><section aria-labelledby="dialog-title" class="prototype-dialog dialog registered-dialog">
      <button
        type="button"
        class="close-button"
        data-close-modal=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '设备登记成功')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img class="icon" src="/assets/2d4b60e563c3587c.svg" alt="" />
      </button>
      <header class="success-header">
        <img class="icon success-icon" src="/assets/bdac8879a3b588f0.svg" alt="" />
        <div class="mini-type">
          <span class="tag blue">{{ page.display('模拟设备') }}</span>
        </div>
        <h2 id="dialog-title">{{ page.display('设备登记成功') }}</h2>
        <p>{{ page.display('无人机基础信息已保存，当前等待完成绑定与安全检查。') }}</p>
        <div class="pill-tags">
          <span class="tag green">{{ page.display('登记成功') }}</span>
          <span class="tag amber">{{ page.display('待检查') }}</span>
        </div>
      </header>
      <section class="card registered-summary">
        <h3>{{ page.display('设备信息摘要') }}</h3>
        <div class="summary-columns">
          <dl class="kv">
            <div>
              <dt>{{ page.display('设备编号：') }}</dt>
              <dd>{{ page.display('UAV-05') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('设备类型：') }}</dt>
              <dd>{{ page.display('模拟设备') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('序列号：') }}</dt>
              <dd>{{ page.display('SN-YXSD-UAV-20260906-005') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('最大业务载重：') }}</dt>
              <dd>{{ page.display('3kg') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('在线状态：') }}</dt>
              <dd>{{ page.display('未连接') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('登记时间：') }}</dt>
              <dd>{{ page.display('2026-09-06 10:38:26') }}</dd>
            </div>
          </dl>
          <dl class="kv">
            <div>
              <dt>{{ page.display('设备名称：') }}</dt>
              <dd>{{ page.display('学校配送无人机02') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('设备型号：') }}</dt>
              <dd>{{ page.display('YX-UAV-M3') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('所属配送站：') }}</dt>
              <dd>{{ page.display('学校配送服务站') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('当前Agent：') }}</dt>
              <dd>{{ page.display('未绑定') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('任务状态：') }}</dt>
              <dd>{{ page.display('不可用') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('登记人：') }}</dt>
              <dd>{{ page.display('系统管理员') }}</dd>
            </div>
          </dl>
        </div>
      </section>
      <section class="readiness">
        <h3>{{ page.display('设备启用准备') }}</h3>
        <ol class="steps">
          <li>
            <span class="step-number step-0">{{ page.display('1') }}</span
            ><span>{{ page.display('设备信息登记') }}</span
            ><small class="green">{{ page.display('已完成') }}</small>
          </li>
          <li>
            <span class="step-number step-1">{{ page.display('2') }}</span
            ><span>{{ page.display('绑定机载Agent') }}</span
            ><small class="orange">{{ page.display('待完成') }}</small>
          </li>
          <li>
            <span class="step-number step-2">{{ page.display('3') }}</span
            ><span>{{ page.display('通信与画面检查') }}</span
            ><small class="gray">{{ page.display('未开始') }}</small>
          </li>
          <li>
            <span class="step-number step-3">{{ page.display('4') }}</span
            ><span>{{ page.display('安全验证与业务启用') }}</span
            ><small class="gray">{{ page.display('未开始') }}</small>
          </li>
        </ol>
        <p>{{ page.display('完成全部检查后，设备才可进入业务可用状态。') }}</p>
      </section>
      <section class="notice blue">
        <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" />
        <div>
          <h3>{{ page.display('模拟设备说明') }}</h3>
          <p>
            {{
              page.display('UAV-05用于展示平台多设备管理与扩展能力，不接入真实飞控，也不会执行真实配送任务。')
            }}
          </p>
          <p>{{ page.display('当前V0.1实际接入设备仍为UAV-01。') }}</p>
        </div>
      </section>
      <section class="notice orange">
        <img class="icon" src="/assets/9d7495a6b6b417c9.svg" alt="" />
        <div>
          <h3>{{ page.display('设备尚未启用') }}</h3>
          <p>
            {{
              page.display(
                '登记成功不代表设备可以执行任务。在完成Agent绑定、通信验证、画面检查和安全验证前，系统禁止为该设备分配Mission。',
              )
            }}
          </p>
          <p class="safety-tail">{{ page.display('本次设备登记操作已记录至系统日志。') }}</p>
        </div>
      </section>
      <footer class="modal-footer">
        <div>
          <button
            type="button"
            class=""
            data-close-modal=""
            @click="page.act('关闭', undefined, '设备登记成功')"
            :aria-disabled="!page.isAvailable('关闭')"
            :title="page.actionTitle('关闭')"
          >
            {{ page.display('关闭') }}</button
          ><button
            type="button"
            class=""
            @click="page.act('查看设备详情', undefined, '设备登记成功')"
            :aria-disabled="!page.isAvailable('查看设备详情')"
            :title="page.actionTitle('查看设备详情')"
          >
            {{ page.display('查看设备详情') }}</button
          ><button
            type="button"
            class="primary"
            @click="page.act('前往绑定Agent', undefined, '设备登记成功')"
            :aria-disabled="!page.isAvailable('前往绑定Agent')"
            :title="page.actionTitle('前往绑定Agent')"
            :disabled="page.busy.value"
          >
            {{ page.display('前往绑定Agent') }}
          </button>
        </div>
        <p class="footnote">
          {{
            page.display(
              '关闭：关闭结果弹窗并返回无人机列表；查看设备详情：打开UAV-05设备详情；前往绑定Agent：进入绑定流程。',
            )
          }}
        </p>
        <button
          type="button"
          class="footer-link orange"
          @click="page.act('继续登记设备', undefined, '设备登记成功')"
          :aria-disabled="!page.isAvailable('继续登记设备')"
          :title="page.actionTitle('继续登记设备')"
        >
          {{ page.display('继续登记设备') }}
        </button>
      </footer>
    </section></PrototypeDialog
  >
</template>
