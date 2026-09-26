<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('agent-restored')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="15a7671f56"
    body-class="restore-page modal-page"
    outer-class="modal-stage"
    width="760"
    ><section class="prototype-dialog dialog restore-dialog" aria-labelledby="dialog-title">
      <div class="restore-intro">
        <img src="/assets/7fdcc9f5c2237a3f.svg" class="restored-hero" alt="" />
        <div class="hero-tags">
          <span class="tag gray">{{ page.display('模拟Agent') }}</span
          ><span class="tag blue">{{ page.display('模拟设备') }}</span>
        </div>
        <h1 id="dialog-title">{{ page.display('连接与服务健康检查通过') }}</h1>
        <p>{{ page.display('AGENT-05与UAV-05已完成模拟检查，并恢复为业务可用状态。') }}</p>
        <div class="status-pair">
          <span class="tag green">{{ page.display('业务可用') }}</span
          ><span class="tag blue">{{ page.display('仅限演示任务') }}</span>
        </div>
      </div>
      <div class="restore-binding">
        <section>
          <h2>{{ page.display('无人机 UAV-05') }}</h2>
          <dl class="kv">
            <div>
              <dt>{{ page.display('设备类型') }}</dt>
              <dd>{{ page.display('模拟设备') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('管理状态') }}</dt>
              <dd>
                <span class="green">{{ page.display('已启用') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('业务状态') }}</dt>
              <dd>
                <span class="green">{{ page.display('可用') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('任务状态') }}</dt>
              <dd>{{ page.display('空闲') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('所属站点') }}</dt>
              <dd>{{ page.display('学校配送服务站') }}</dd>
            </div>
          </dl>
        </section>
        <div class="binding-middle">
          <img src="/assets/49a75fa854b94844.svg" alt="" />
          <p>{{ page.display('双向绑定') }}<br />{{ page.display('通信正常') }}</p>
        </div>
        <section>
          <h2>{{ page.display('Agent AGENT-05') }}</h2>
          <dl class="kv">
            <div>
              <dt>{{ page.display('Agent类型') }}</dt>
              <dd>{{ page.display('模拟Agent') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('在线状态') }}</dt>
              <dd>
                <span class="green">{{ page.display('在线') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('心跳状态') }}</dt>
              <dd>
                <span class="green">{{ page.display('正常') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('服务健康') }}</dt>
              <dd>
                <span class="green">{{ page.display('正常') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('版本') }}</dt>
              <dd>{{ page.display('v0.1.0') }}</dd>
            </div>
          </dl>
        </section>
      </div>
      <p class="binding-normal">{{ page.display('UAV-05 ↔ AGENT-05绑定关系正常') }}</p>
      <div class="restore-results">
        <section class="compact-panel">
          <h2>{{ page.display('检查结果') }}</h2>
          <p class="green">{{ page.display('8项必检内容全部通过') }}</p>
          <ul class="pass-list">
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{ page.display('Agent身份验证') }}</span
              ><em>{{ page.display('通过') }}</em>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('无人机绑定检查')
              }}</span
              ><em>{{ page.display('通过') }}</em>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('模拟连接与心跳')
              }}</span
              ><em>{{ page.display('通过') }}</em>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('状态与通信上报')
              }}</span
              ><em>{{ page.display('通过') }}</em>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{ page.display('服务模块健康') }}</span
              ><em>{{ page.display('通过') }}</em>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{ page.display('模拟遥测上报') }}</span
              ><em>{{ page.display('通过') }}</em>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('画面与AprilTag模拟识别')
              }}</span
              ><em>{{ page.display('通过') }}</em>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('模拟业务能力验证')
              }}</span
              ><em>{{ page.display('通过') }}</em>
            </li>
          </ul>
        </section>
        <section class="compact-panel">
          <h2>
            {{ page.display('服务模块结果 ') }}<span class="tag blue">{{ page.display('模拟检查') }}</span>
          </h2>
          <ul class="pass-list">
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('Mission接收服务')
              }}</span
              ><span class="tag green">{{ page.display('正常') }}</span>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{ page.display('心跳上报服务') }}</span
              ><span class="tag green">{{ page.display('正常') }}</span>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{ page.display('状态同步服务') }}</span
              ><span class="tag green">{{ page.display('正常') }}</span>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{ page.display('遥测转发服务') }}</span
              ><span class="tag green">{{ page.display('正常') }}</span>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{ page.display('机载画面服务') }}</span
              ><span class="tag green">{{ page.display('正常') }}</span>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('AprilTag视觉服务')
              }}</span
              ><span class="tag green">{{ page.display('正常') }}</span>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{ page.display('受控投放服务') }}</span
              ><span class="drop-limited"
                >{{ page.display('演示模式锁定')
                }}<span class="tag amber">{{ page.display('禁止真实动作') }}</span></span
              >
            </li>
          </ul>
        </section>
        <section class="compact-panel">
          <h2>
            {{ page.display('状态变更 ') }}<span class="tag blue">{{ page.display('模拟检查') }}</span>
          </h2>
          <div class="state-changes">
            <div>
              <span>{{ page.display('设备管理状态') }}</span
              ><span>{{ page.display('已启用') }}</span
              ><b>{{ page.display('→') }}</b
              ><span class="tag green">{{ page.display('已启用') }}</span>
            </div>
            <div>
              <span>{{ page.display('设备业务状态') }}</span
              ><span>{{ page.display('待检查') }}</span
              ><b>{{ page.display('→') }}</b
              ><span class="tag green">{{ page.display('可用') }}</span>
            </div>
            <div>
              <span>{{ page.display('Agent在线状态') }}</span
              ><span>{{ page.display('未连接') }}</span
              ><b>{{ page.display('→') }}</b
              ><span class="tag green">{{ page.display('在线') }}</span>
            </div>
            <div>
              <span>{{ page.display('Agent心跳状态') }}</span
              ><span>{{ page.display('未知') }}</span
              ><b>{{ page.display('→') }}</b
              ><span class="tag green">{{ page.display('正常') }}</span>
            </div>
            <div>
              <span>{{ page.display('服务健康') }}</span
              ><span>{{ page.display('待检查') }}</span
              ><b>{{ page.display('→') }}</b
              ><span class="tag green">{{ page.display('正常') }}</span>
            </div>
            <div class="special-change">
              <span>{{ page.display('Mission分配') }}</span
              ><span class="blue"
                >{{ page.display('暂不可用；') }}<br />{{ page.display('仅允许演示Mission') }}</span
              >
            </div>
            <div class="special-change">
              <span>{{ page.display('操作日志') }}</span
              ><span>{{ page.display('已记录') }}</span>
            </div>
          </div>
        </section>
      </div>
      <div class="restore-rules">
        <section class="note blue">
          <h2>
            {{ page.display('当前可用范围 ') }}<span class="tag blue">{{ page.display('模拟检查') }}</span>
          </h2>
          <p>
            {{
              page.display(
                'UAV-05和AGENT-05能在平台中查看任务，用于展示订单调度、Mission创建、状态上报和任务日志流程。',
              )
            }}
          </p>
          <ul class="two-col-list">
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('设备已登记并通过平台业务检查')
              }}</span>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('接收演示Mission')
              }}</span>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('上报模拟任务状态')
              }}</span>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{ page.display('上报模拟遥测') }}</span>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('展示模拟机载画面')
              }}</span>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('执行AprilTag模拟识别')
              }}</span>
            </li>
            <li>
              <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                page.display('记录受控变更与事件日志')
              }}</span>
            </li>
          </ul>
        </section>
        <section class="note orange">
          <h2>
            <img src="/assets/2e07d9acfffc200a.svg" alt="" />{{
              page.display('仅限软件演示，不执行真实飞行动作 ')
            }}<span class="tag blue">{{ page.display('模拟检查') }}</span>
          </h2>
          <ul class="two-col-list">
            <li>
              <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                page.display('不连接真实飞控')
              }}</span>
            </li>
            <li>
              <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                page.display('不启动真实电机')
              }}</span>
            </li>
            <li>
              <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                page.display('不执行真实起飞')
              }}</span>
            </li>
            <li>
              <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                page.display('不执行巡航或降落')
              }}</span>
            </li>
            <li>
              <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                page.display('不操作真实投件机构')
              }}</span>
            </li>
            <li>
              <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                page.display('不参与真实配送任务')
              }}</span>
            </li>
            <li>
              <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                page.display('测试Mission在模拟测试任务列表运行')
              }}</span>
            </li>
            <li>
              <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                page.display('投件失败禁止自动重复释放')
              }}</span>
            </li>
          </ul>
        </section>
      </div>
      <div class="simulation-note">
        <div>
          <h2>{{ page.display('模拟检查说明') }}</h2>
          <p>
            {{
              page.display(
                '本次检查使用模拟连接、模拟遥测、预设画面和测试Mission完成，仅验证平台管理流程和状态呈现能力。',
              )
            }}
          </p>
        </div>
        <p>{{ page.display('当前V0.1真实接入关系仍为UAV-01 ↔ AGENT-01。') }}</p>
      </div>
      <section class="inspection-record">
        <h2>
          {{ page.display('检查记录 ') }}<span class="tag blue">{{ page.display('模拟检查') }}</span>
        </h2>
        <div class="table-scroll">
          <el-table
            class="prototype-table"
            :data="page.tables.value[0] || []"
            row-key="id"
            empty-text="暂无符合条件的记录"
            :row-class-name="page.rowClass"
            ><el-table-column label="检查编号" min-width="130"
              ><template #default="{ row }"
                ><template v-if="row.variant === 0"
                  ><div class="prototype-cell">{{ row.values[0] }}</div></template
                ></template
              ></el-table-column
            ><el-table-column label="检查对象" min-width="85"
              ><template #default="{ row }"
                ><template v-if="row.variant === 0"
                  ><div class="prototype-cell">{{ row.values[1] }}</div></template
                ></template
              ></el-table-column
            ><el-table-column label="检查模式" min-width="85"
              ><template #default="{ row }"
                ><template v-if="row.variant === 0"
                  ><div class="prototype-cell">{{ row.values[2] }}</div></template
                ></template
              ></el-table-column
            ><el-table-column label="检查结果" min-width="85"
              ><template #default="{ row }"
                ><template v-if="row.variant === 0"
                  ><div class="prototype-cell">
                    <span class="tag green">{{ row.values[3] }}</span>
                  </div></template
                ></template
              ></el-table-column
            ><el-table-column label="完成时间" min-width="140"
              ><template #default="{ row }"
                ><template v-if="row.variant === 0"
                  ><div class="prototype-cell">{{ row.values[4] }}</div></template
                ></template
              ></el-table-column
            ><el-table-column label="操作人" min-width="135"
              ><template #default="{ row }"
                ><template v-if="row.variant === 0"
                  ><div class="prototype-cell">{{ row.values[5] }}</div></template
                ></template
              ></el-table-column
            ><el-table-column label="系统日志" min-width="85"
              ><template #default="{ row }"
                ><template v-if="row.variant === 0"
                  ><div class="prototype-cell">{{ row.values[6] }}</div></template
                ></template
              ></el-table-column
            ></el-table
          >
        </div>
      </section>
      <div class="dialog-actions">
        <button
          type="button"
          class="button"
          @click="page.act('关闭', undefined, '连接与服务健康检查通过')"
          :aria-disabled="!page.isAvailable('关闭')"
          :title="page.actionTitle('关闭')"
        >
          {{ page.display('关闭') }}</button
        ><button
          type="button"
          class="button"
          @click="page.act('查看检查报告', undefined, '连接与服务健康检查通过')"
          :aria-disabled="!page.isAvailable('查看检查报告')"
          :title="page.actionTitle('查看检查报告')"
        >
          {{ page.display('查看检查报告') }}</button
        ><button
          type="button"
          class="button primary"
          @click="page.act('返回Agent列表', undefined, '连接与服务健康检查通过')"
          :aria-disabled="!page.isAvailable('返回Agent列表')"
          :title="page.actionTitle('返回Agent列表')"
          :disabled="page.busy.value"
        >
          {{ page.display('返回Agent列表') }}
        </button>
      </div>
      <div class="restore-operation">
        <span>{{ page.display('关闭：关闭结果弹窗并保留检查页面') }}</span
        ><span>{{ page.display('查看检查报告：进入只读检查报告') }}</span
        ><span>{{ page.display('返回Agent列表：返回Agent管理页面') }}</span>
      </div>
      <div class="continue-register">
        <button
          type="button"
          class="button text-button"
          @click="page.act('前往无人机设备管理 >', undefined, '连接与服务健康检查通过')"
          :aria-disabled="!page.isAvailable('前往无人机设备管理 >')"
          :title="page.actionTitle('前往无人机设备管理 >')"
        >
          {{ page.display('前往无人机设备管理 >') }}
        </button>
      </div>
    </section></PrototypeDialog
  >
</template>
