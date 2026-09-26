<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('drone-disabled')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="371d0fafb1"
    body-class=""
    outer-class="modal-layer stopped-layer"
    width="760"
    ><section aria-labelledby="dialog-title" class="prototype-dialog dialog stopped-dialog">
      <button
        type="button"
        class="close-button"
        data-close-modal=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '无人机设备停用成功')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img class="icon" src="/assets/2d4b60e563c3587c.svg" alt="" />
      </button>
      <header class="success-header">
        <img class="icon success-icon" src="/assets/69b9b399876f0f04.svg" alt="" />
        <div class="pill-tags">
          <span class="tag blue">{{ page.display('模拟设备') }}</span>
          <span class="tag gray">{{ page.display('已停用') }}</span>
        </div>
        <h2 id="dialog-title">{{ page.display('无人机设备停用成功') }}</h2>
        <p>{{ page.display('UAV-05已停止参与新的配送任务分配。') }}</p>
      </header>
      <div class="stopped-top">
        <div>
          <section class="card">
            <h3>{{ page.display('设备信息摘要') }}</h3>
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
                <dt>{{ page.display('原设备状态：') }}</dt>
                <dd>
                  <span class="tag amber">{{ page.display('待检查') }}</span
                  >{{ page.display(' → ') }}<span class="tag gray">{{ page.display('已停用') }}</span>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('当前设备状态：') }}</dt>
                <dd>
                  <span class="tag gray">{{ page.display('已停用') }}</span>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('任务状态：') }}</dt>
                <dd>{{ page.display('不可用') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('停用原因：') }}</dt>
                <dd>{{ page.display('演示设备暂停使用') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('停用方式：') }}</dt>
                <dd>{{ page.display('停用至管理员手动恢复') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('停用时间：') }}</dt>
                <dd>{{ page.display('2026-09-06 12:28:16') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('操作人：') }}</dt>
                <dd>{{ page.display('系统管理员') }}</dd>
              </div>
            </dl>
          </section>
        </div>
        <div class="stack">
          <section class="card">
            <h3>{{ page.display('Agent绑定关系') }}</h3>
            <div class="binding-line">
              {{ page.display('UAV-05 ↔ AGENT-05 ')
              }}<span class="tag blue">{{ page.display('绑定关系已保留') }}</span>
            </div>
            <p>
              {{ page.display('重新启用设备后，可以继续使用当前绑定关系，但仍需重新完成连接和安全检查。') }}
            </p>
          </section>
          <section class="card">
            <h3>{{ page.display('设备状态变更') }}</h3>
            <ul class="result-list">
              <li>
                <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                  page.display('新Mission分配：')
                }}</span
                ><b class="gray">{{ page.display('已禁止') }}</b>
              </li>
              <li>
                <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                  page.display('待执行任务分配：')
                }}</span
                ><b class="gray">{{ page.display('已禁止') }}</b>
              </li>
              <li>
                <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                  page.display('可用设备列表展示：')
                }}</span
                ><b class="gray">{{ page.display('已移除') }}</b>
              </li>
              <li>
                <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                  page.display('历史Mission记录：')
                }}</span
                ><b class="green">{{ page.display('完整保留') }}</b>
              </li>
              <li>
                <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                  page.display('设备维护记录：')
                }}</span
                ><b class="green">{{ page.display('完整保留') }}</b>
              </li>
              <li>
                <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                  page.display('Agent绑定关系：')
                }}</span
                ><b class="green">{{ page.display('保留') }}</b>
              </li>
              <li>
                <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                  page.display('设备资料：')
                }}</span
                ><b class="green">{{ page.display('完整保留') }}</b>
              </li>
              <li>
                <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                  page.display('系统日志：')
                }}</span
                ><b class="green">{{ page.display('已记录') }}</b>
              </li>
              <li>
                <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                  page.display('重新启用：')
                }}</span
                ><b class="green">{{ page.display('允许') }}</b>
              </li>
            </ul>
          </section>
        </div>
      </div>
      <div class="two-col result-notices">
        <section class="notice blue notification-card">
          <img class="icon" src="/assets/3f60dbc0be76094a.svg" alt="" />
          <div>
            <h3>{{ page.display('相关运营人员已收到通知') }}</h3>
            <p>
              {{
                page.display(
                  '系统已通知学校配送服务站的调度运营人员：UAV-05已停用，后续不可用于创建或分配新的Mission。',
                )
              }}
            </p>
            <div class="notified-meta">
              <span>{{ page.display('通知对象： 李运营 | OP-0001') }}</span
              ><span class="green">{{ page.display('发送成功') }}</span>
            </div>
          </div>
        </section>
        <section class="notice orange">
          <img class="icon" src="/assets/9d7495a6b6b417c9.svg" alt="" />
          <div>
            <h3>{{ page.display('未向无人机发送飞行指令') }}</h3>
            <p>
              {{
                page.display(
                  '本次操作只修改平台中的设备业务可用状态。没有向飞控发送电机、返航、降落或其他实时控制指令。',
                )
              }}
            </p>
            <p class="safety-tail">{{ page.display('本次设备停用操作已记录至系统日志。') }}</p>
          </div>
        </section>
      </div>
      <section class="card">
        <h3>{{ page.display('重新启用前需要完成') }}</h3>
        <div class="two-col recheck">
          <ul class="result-list">
            <li>
              <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                page.display('确认设备状态正常：')
              }}</span
              ><b class="orange">{{ page.display('待重新检查') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                page.display('确认Agent连接和心跳正常：')
              }}</span
              ><b class="orange">{{ page.display('待重新检查') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                page.display('确认无人机与Agent绑定关系有效：')
              }}</span
              ><b class="orange">{{ page.display('待重新检查') }}</b>
            </li>
          </ul>
          <ul class="result-list">
            <li>
              <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                page.display('完成通信与画面检查：')
              }}</span
              ><b class="orange">{{ page.display('待重新检查') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                page.display('确认不存在高优先级安全告警：')
              }}</span
              ><b class="orange">{{ page.display('待重新检查') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                page.display('重新完成业务可用性检查：')
              }}</span
              ><b class="orange">{{ page.display('待重新检查') }}</b>
            </li>
          </ul>
        </div>
      </section>
      <footer class="modal-footer">
        <div>
          <button
            type="button"
            class=""
            data-close-modal=""
            @click="page.act('关闭', undefined, '无人机设备停用成功')"
            :aria-disabled="!page.isAvailable('关闭')"
            :title="page.actionTitle('关闭')"
          >
            {{ page.display('关闭') }}</button
          ><button
            type="button"
            class=""
            @click="page.act('查看设备详情', undefined, '无人机设备停用成功')"
            :aria-disabled="!page.isAvailable('查看设备详情')"
            :title="page.actionTitle('查看设备详情')"
          >
            {{ page.display('查看设备详情') }}</button
          ><button
            type="button"
            class="primary"
            data-close-modal=""
            @click="page.act('返回设备列表', undefined, '无人机设备停用成功')"
            :aria-disabled="!page.isAvailable('返回设备列表')"
            :title="page.actionTitle('返回设备列表')"
            :disabled="page.busy.value"
          >
            {{ page.display('返回设备列表') }}
          </button>
        </div>
        <p class="footnote">
          {{
            page.display(
              '操作规则：关闭 关闭结果弹窗并保留当前页面；查看设备详情 打开 UAV-05 详情；返回设备列表 关闭弹窗并返回无人机设备管理页面。',
            )
          }}
        </p>
        <button
          type="button"
          class="footer-link"
          @click="page.act('重新启用设备', undefined, '无人机设备停用成功')"
          :aria-disabled="!page.isAvailable('重新启用设备')"
          :title="page.actionTitle('重新启用设备')"
        >
          {{ page.display('重新启用设备') }}
        </button>
      </footer>
    </section></PrototypeDialog
  >
</template>
