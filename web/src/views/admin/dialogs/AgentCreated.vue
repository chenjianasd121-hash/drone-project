<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('agent-created')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="15a7671f56"
    body-class="success-page modal-page"
    outer-class="modal-stage"
    width="760"
    ><section class="prototype-dialog dialog success-dialog" aria-labelledby="dialog-title">
      <div class="success-intro">
        <img src="/assets/6732d144e8e73d0d.svg" class="success-symbol" alt="" /><span class="tag blue">{{
          page.display('模拟Agent')
        }}</span>
        <h1 id="dialog-title">{{ page.display('Agent注册成功') }}</h1>
        <p>{{ page.display('Agent身份和基础配置已保存，当前等待首次连接与安全检查。') }}</p>
        <div class="status-pair">
          <span class="tag green">{{ page.display('注册成功') }}</span
          ><span class="tag amber">{{ page.display('待连接') }}</span>
        </div>
      </div>
      <section class="summary-box">
        <h2>{{ page.display('Agent信息摘要') }}</h2>
        <div class="summary-columns">
          <dl class="kv">
            <div>
              <dt>{{ page.display('Agent编号：') }}</dt>
              <dd>{{ page.display('AGENT-05') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('Agent名称：') }}</dt>
              <dd>{{ page.display('学校站机载Agent-02') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('Agent类型：') }}</dt>
              <dd>{{ page.display('模拟Agent') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('设备标识：') }}</dt>
              <dd>{{ page.display('DEVICE-YXSD-20260906-005') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('绑定无人机：') }}</dt>
              <dd>{{ page.display('UAV-05') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('部署环境：') }}</dt>
              <dd>{{ page.display('演示环境') }}</dd>
            </div>
          </dl>
          <dl class="kv">
            <div>
              <dt>{{ page.display('操作系统：') }}</dt>
              <dd>{{ page.display('Ubuntu 22.04 LTS') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('处理器架构：') }}</dt>
              <dd>{{ page.display('ARM64') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('Agent版本：') }}</dt>
              <dd>{{ page.display('v0.1.0') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('配置版本：') }}</dt>
              <dd>{{ page.display('config-v0.1') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('通信状态：') }}</dt>
              <dd>{{ page.display('待首次连接') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('注册时间：') }}</dt>
              <dd>{{ page.display('2026-09-06 10:46:18') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('注册人：') }}</dt>
              <dd>{{ page.display('系统管理员') }}</dd>
            </div>
          </dl>
        </div>
      </section>
      <section class="compact-panel">
        <h2>{{ page.display('无人机绑定关系') }}</h2>
        <div class="binding-strip">
          <span class="binding-node"
            ><img src="/assets/704b6110fd845c85.svg" alt="" />{{ page.display('UAV-05') }}</span
          ><img src="/assets/86afe0fa70a45ed0.svg" alt="" /><span class="binding-node"
            ><img src="/assets/c62c1edb27844228.svg" alt="" />{{ page.display('AGENT-05') }}</span
          ><span class="tag amber">{{ page.display('待确认') }}</span
          ><span class="strip-note">{{ page.display('绑定关系已建立，待设备连接确认') }}</span>
        </div>
        <p>{{ page.display('一架无人机同一时间只能绑定一个有效Agent。') }}</p>
      </section>
      <section class="compact-panel">
        <h2>{{ page.display('Agent启用准备') }}</h2>
        <div class="steps">
          <div class="step done">
            <i>{{ page.display('1') }}</i>
            <p>{{ page.display('Agent信息注册') }}</p>
            <span>{{ page.display('已完成') }}</span>
          </div>
          <div class="step done">
            <i>{{ page.display('2') }}</i>
            <p>{{ page.display('无人机绑定') }}</p>
            <span>{{ page.display('已配置') }}</span>
          </div>
          <div class="step wait">
            <i>{{ page.display('3') }}</i>
            <p>{{ page.display('首次身份验证') }}</p>
            <span>{{ page.display('待完成') }}</span>
          </div>
          <div class="step">
            <i>{{ page.display('4') }}</i>
            <p>{{ page.display('心跳与服务检查') }}</p>
            <span>{{ page.display('未开始') }}</span>
          </div>
          <div class="step">
            <i>{{ page.display('5') }}</i>
            <p>{{ page.display('业务能力验证') }}</p>
            <span>{{ page.display('未开始') }}</span>
          </div>
        </div>
        <p class="steps-note">{{ page.display('完成全部验证后，Agent才可进入业务可用状态。') }}</p>
      </section>
      <div class="success-two-notes">
        <section class="note blue">
          <h2><img src="/assets/d0541702a72b817f.svg" alt="" />{{ page.display('模拟Agent说明') }}</h2>
          <p>
            {{
              page.display(
                'AGENT-05用于展示平台多Agent管理、状态监控和无人机绑定能力，不连接真实飞控，也不会执行真实飞行或投件动作。',
              )
            }}
          </p>
          <p>{{ page.display('当前V0.1实跑接入Agent仍为AGENT-01，并与UAV-01绑定。') }}</p>
        </section>
        <section class="note orange">
          <h2><img src="/assets/2e07d9acfffc200a.svg" alt="" />{{ page.display('一次性激活信息') }}</h2>
          <p>
            {{
              page.display(
                '系统已生成一次性Agent激活信息。为保护设备安全，完整凭证不在普通管理页面长期展示。',
              )
            }}
          </p>
          <div>
            <span class="tag amber">{{ page.display('待按安全配置') }}</span>
          </div>
          <div class="credential-download">
            <button
              type="button"
              class="button"
              @click="page.act('下载受控配置', undefined, '一次性激活信息')"
              :aria-disabled="!page.isAvailable('下载受控配置')"
              :title="page.actionTitle('下载受控配置')"
            >
              {{ page.display('下载受控配置') }}</button
            ><span>{{ page.display('仅限授权管理员使用') }}</span>
          </div>
        </section>
      </div>
      <div class="success-warning">
        <img src="/assets/0f2368c5b224110c.svg" alt="" />
        <div>
          <p>
            {{
              page.display(
                'Agent注册成功不代表可以执行 Mission。首次连接、身份验证、心跳检查和业务能力验证完成前，系统禁止向该Agent下发配送任务。',
              )
            }}
          </p>
          <p>{{ page.display('本次Agent注册和绑定操作已记录至系统日志。') }}</p>
        </div>
      </div>
      <div class="dialog-actions">
        <button
          type="button"
          class="button"
          @click="page.act('关闭', undefined, 'Agent注册成功')"
          :aria-disabled="!page.isAvailable('关闭')"
          :title="page.actionTitle('关闭')"
        >
          {{ page.display('关闭') }}</button
        ><button
          type="button"
          class="button"
          @click="page.act('查看Agent详情', undefined, 'Agent注册成功')"
          :aria-disabled="!page.isAvailable('查看Agent详情')"
          :title="page.actionTitle('查看Agent详情')"
        >
          {{ page.display('查看Agent详情') }}</button
        ><button
          type="button"
          class="button primary"
          @click="page.act('前往连接检查', undefined, 'Agent注册成功')"
          :aria-disabled="!page.isAvailable('前往连接检查')"
          :title="page.actionTitle('前往连接检查')"
          :disabled="page.busy.value"
        >
          {{ page.display('前往连接检查') }}
        </button>
      </div>
      <p class="operation-note">
        {{ page.display('操作说明：“关闭”关闭结果弹窗并返回Agent列表；“查看Agent详情”打开AGENT-05详情；')
        }}<br />{{ page.display('“前往连接检查”进入Agent连接和服务健康检查流程。') }}
      </p>
      <div class="continue-register">
        <button
          type="button"
          class="button text-button"
          @click="page.act('继续注册Agent', undefined, 'Agent注册成功')"
          :aria-disabled="!page.isAvailable('继续注册Agent')"
          :title="page.actionTitle('继续注册Agent')"
        >
          {{ page.display('继续注册Agent') }}
        </button>
      </div>
    </section></PrototypeDialog
  >
</template>
