<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('drone-enabled')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="371d0fafb1"
    body-class=""
    outer-class="modal-layer resumed-layer"
    width="760"
    ><section aria-labelledby="dialog-title" class="prototype-dialog dialog resumed-dialog">
      <header class="success-header">
        <img class="icon success-icon" src="/assets/51053f9d4a1214ff.svg" alt="" />
        <h2 id="dialog-title">{{ page.display('无人机设备重新启用成功') }}</h2>
        <p>{{ page.display('UAV-05的管理状态已恢复，当前等待Agent连接和安全检查。') }}</p>
        <div class="pill-tags">
          <span class="tag blue">{{ page.display('模拟设备') }}</span>
          <span class="tag amber">{{ page.display('待检查') }}</span>
        </div>
      </header>
      <section class="card">
        <h3>{{ page.display('设备信息摘要') }}</h3>
        <div class="summary-columns">
          <dl class="kv">
            <div>
              <dt>{{ page.display('设备编号：') }}</dt>
              <dd>{{ page.display('UAV-05') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('设备名称：') }}</dt>
              <dd>{{ page.display('学校配送无人机02') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('设备类型：') }}</dt>
              <dd>{{ page.display('模拟设备') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('所属配送站：') }}</dt>
              <dd>{{ page.display('学校配送服务站') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('绑定Agent：') }}</dt>
              <dd>{{ page.display('AGENT-05') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('原管理状态：') }}</dt>
              <dd>
                <span class="tag gray">{{ page.display('已停用') }}</span
                >{{ page.display('  →  ') }}<span class="tag green">{{ page.display('已启用') }}</span>
              </dd>
            </div>
          </dl>
          <dl class="kv">
            <div>
              <dt>{{ page.display('当前管理状态：') }}</dt>
              <dd>
                <span class="tag green">{{ page.display('已启用') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('业务可用状态：') }}</dt>
              <dd>
                <span class="tag amber">{{ page.display('待检查') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('在线状态：') }}</dt>
              <dd>
                <span class="tag gray">{{ page.display('未连接') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('任务状态：') }}</dt>
              <dd>
                <span class="tag gray">{{ page.display('不可用') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('启用时间：') }}</dt>
              <dd>{{ page.display('2026-09-06 12:46:28') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('操作人：') }}</dt>
              <dd>{{ page.display('系统管理员') }}</dd>
            </div>
          </dl>
        </div>
      </section>
      <div class="resumed-three-col">
        <section class="card">
          <h3>{{ page.display('Agent绑定关系') }}</h3>
          <div class="binding-badges">
            <span class="tag blue">{{ page.display('UAV-05') }}</span
            ><b>{{ page.display('↔') }}</b
            ><span class="tag blue">{{ page.display('AGENT-05') }}</span>
          </div>
          <div class="center">
            <span class="tag green">{{ page.display('绑定关系已恢复') }}</span>
          </div>
          <dl class="kv">
            <div>
              <dt>{{ page.display('Agent类型：') }}</dt>
              <dd>{{ page.display('模拟Agent') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('Agent版本：') }}</dt>
              <dd>{{ page.display('v0.1.0') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('在线状态：') }}</dt>
              <dd>{{ page.display('未连接') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('心跳状态：') }}</dt>
              <dd>{{ page.display('未知') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('服务健康：') }}</dt>
              <dd>
                <span class="tag amber">{{ page.display('待检查') }}</span>
              </dd>
            </div>
          </dl>
          <p class="tiny-note">
            <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" />{{
              page.display('绑定关系恢复，但仍需完成首次连接和服务健康验证。')
            }}
          </p>
        </section>
        <section class="card">
          <h3>{{ page.display('设备状态变更') }}</h3>
          <ul class="result-list">
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('设备管理状态：')
              }}</span
              ><b class="green">{{ page.display('已恢复') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('设备资料：')
              }}</span
              ><b class="green">{{ page.display('完整保留') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('Agent绑定关系：')
              }}</span
              ><b class="green">{{ page.display('已恢复') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('维护记录：')
              }}</span
              ><b class="green">{{ page.display('完整保留') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('历史Mission记录：')
              }}</span
              ><b class="green">{{ page.display('完整保留') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                page.display('业务可用状态：')
              }}</span
              ><b class="orange">{{ page.display('待检查') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                page.display('新Mission分配：')
              }}</span
              ><b class="orange">{{ page.display('暂不可用') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('系统日志：')
              }}</span
              ><b class="green">{{ page.display('已记录') }}</b>
            </li>
          </ul>
        </section>
        <section class="card">
          <h3>{{ page.display('下一步：连接与安全检查') }}</h3>
          <ol class="steps vertical">
            <li>
              <span class="step-number step-0">{{ page.display('1') }}</span
              ><span>{{ page.display('恢复设备管理状态') }}</span
              ><small class="green">{{ page.display('已完成') }}</small>
            </li>
            <li>
              <span class="step-number step-1">{{ page.display('2') }}</span
              ><span>{{ page.display('Agent身份与连接检查') }}</span
              ><small class="orange">{{ page.display('待完成') }}</small>
            </li>
            <li>
              <span class="step-number step-2">{{ page.display('3') }}</span
              ><span>{{ page.display('心跳、通信与画面验证') }}</span
              ><small class="gray">{{ page.display('未开始') }}</small>
            </li>
            <li>
              <span class="step-number step-3">{{ page.display('4') }}</span
              ><span>{{ page.display('业务能力验证并设为可用') }}</span
              ><small class="gray">{{ page.display('未开始') }}</small>
            </li>
          </ol>
          <p class="tiny-note">
            <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" />{{
              page.display('完成全部检查后，UAV-05才会出现在运营端的可用无人机列表中。')
            }}
          </p>
        </section>
      </div>
      <section class="notice blue notification-card">
        <img class="icon" src="/assets/3f60dbc0be76094a.svg" alt="" />
        <div>
          <h3>{{ page.display('相关运营人员已收到通知') }}</h3>
          <p>{{ page.display('UAV-05已恢复管理状态，但完成连接和安全检查前仍不可用于Mission分配。') }}</p>
          <div class="notified-meta">
            <span>{{ page.display('通知对象： 李运营 | OP-0001') }}</span
            ><span class="green">{{ page.display('发送成功') }}</span>
          </div>
        </div>
      </section>
      <section class="notice orange">
        <img class="icon" src="/assets/9d7495a6b6b417c9.svg" alt="" />
        <div>
          <h3>{{ page.display('本次操作未启动无人机') }}</h3>
          <p>
            {{
              page.display(
                '重新启用只恢复平台中的设备管理状态，没有连接电机、启动飞控或下发起飞、返航、降落和投件指令。',
              )
            }}
          </p>
          <p class="safety-tail">{{ page.display('本次设备状态变更已记录至系统日志。') }}</p>
        </div>
      </section>
      <footer class="modal-footer">
        <div>
          <button
            type="button"
            class=""
            data-close-modal=""
            @click="page.act('关闭', undefined, '无人机设备重新启用成功')"
            :aria-disabled="!page.isAvailable('关闭')"
            :title="page.actionTitle('关闭')"
          >
            {{ page.display('关闭') }}</button
          ><button
            type="button"
            class=""
            @click="page.act('查看设备详情', undefined, '无人机设备重新启用成功')"
            :aria-disabled="!page.isAvailable('查看设备详情')"
            :title="page.actionTitle('查看设备详情')"
          >
            {{ page.display('查看设备详情') }}</button
          ><button
            type="button"
            class="primary"
            @click="page.act('前往连接检查', undefined, '无人机设备重新启用成功')"
            :aria-disabled="!page.isAvailable('前往连接检查')"
            :title="page.actionTitle('前往连接检查')"
            :disabled="page.busy.value"
          >
            {{ page.display('前往连接检查') }}
          </button>
        </div>
        <button
          type="button"
          class="footer-link"
          data-close-modal=""
          @click="page.act('返回设备列表', undefined, '无人机设备重新启用成功')"
          :aria-disabled="!page.isAvailable('返回设备列表')"
          :title="page.actionTitle('返回设备列表')"
        >
          {{ page.display('返回设备列表') }}
        </button>
      </footer>
    </section></PrototypeDialog
  >
</template>
