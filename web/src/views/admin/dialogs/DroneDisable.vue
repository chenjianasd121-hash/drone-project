<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('drone-disable')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="371d0fafb1"
    body-class=""
    outer-class="modal-layer stop-layer"
    width="760"
    ><section aria-labelledby="dialog-title" class="prototype-dialog dialog stop-dialog">
      <button
        type="button"
        class="close-button"
        data-close-modal=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '确认停用无人机设备？')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img class="icon" src="/assets/2d4b60e563c3587c.svg" alt="" />
      </button>
      <header class="form-header has-icon">
        <img class="icon heading-icon" src="/assets/197e3bdab0c24f1c.svg" alt="" />
        <div>
          <h2 id="dialog-title">{{ page.display('确认停用无人机设备？') }}</h2>
          <p>{{ page.display('设备停用后将不能被分配新的 Mission，但设备资料和历史记录仍会保留。') }}</p>
        </div>
      </header>
      <h3 class="section-label">{{ page.display('设备信息摘要') }}</h3>
      <section class="card stop-summary no-title">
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
              <dd>
                {{ page.display('模拟设备 ') }}<span class="tag blue">{{ page.display('模拟') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('所属配送站：') }}</dt>
              <dd>{{ page.display('学校配送服务站') }}</dd>
            </div>
          </dl>
          <dl class="kv">
            <div>
              <dt>{{ page.display('绑定 Agent：') }}</dt>
              <dd>{{ page.display('AGENT-05') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('当前状态：') }}</dt>
              <dd>
                <span class="tag amber">{{ page.display('待检查') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('在线状态：') }}</dt>
              <dd><span class="dot red"></span>{{ page.display('未连接') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('任务状态：') }}</dt>
              <dd>
                <span class="tag green">{{ page.display('空闲') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('关联执行中 Mission：') }}</dt>
              <dd>{{ page.display('0') }}</dd>
            </div>
          </dl>
        </div>
      </section>
      <div class="stop-three-col">
        <section class="card green-card">
          <h3>{{ page.display('设备状态检查') }}</h3>
          <p class="green check-pass">{{ page.display('6 项检查已通过') }}</p>
          <ul class="result-list">
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('执行中 Mission：')
              }}</span
              ><b class="green">{{ page.display('0') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('待运行 Mission：')
              }}</span
              ><b class="green">{{ page.display('0') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('未完成投件任务：')
              }}</span
              ><b class="green">{{ page.display('0') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('正在运行的设备检查：')
              }}</span
              ><b class="green">{{ page.display('0') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('未处理高优先级告警：')
              }}</span
              ><b class="green">{{ page.display('0') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('设备控制会话：')
              }}</span
              ><b class="green">{{ page.display('0') }}</b>
            </li>
          </ul>
          <p class="card-bottom">{{ page.display('当前设备未执行配送任务，可以进行停用。') }}</p>
        </section>
        <section class="card blue-card">
          <h3>{{ page.display('绑定关系处理') }}</h3>
          <dl class="kv">
            <div>
              <dt>{{ page.display('绑定 Agent：') }}</dt>
              <dd>{{ page.display('AGENT-05') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('Agent 当前状态：') }}</dt>
              <dd><span class="dot amber"></span>{{ page.display('待连接') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('绑定关系：') }}</dt>
              <dd>{{ page.display('UAV-05 ↔ AGENT-05') }}</dd>
            </div>
          </dl>
          <div class="binding-options">
            <label class="radio-line"
              ><PrototypeControl
                v-model="page.form['radio-binding']"
                mode="radio"
                data-field="radio-binding"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="停用无人机，保留 Agent 绑定关系"
                class=""
                option-value="停用无人机，保留 Agent 绑定关系"
              /><span>{{ page.display('停用无人机，保留 Agent 绑定关系') }}</span></label
            ><label class="radio-line"
              ><PrototypeControl
                v-model="page.form['radio-binding']"
                mode="radio"
                data-field="radio-binding"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="停用无人机，并解除 Agent 绑定关系"
                class=""
                option-value="停用无人机，并解除 Agent 绑定关系"
              /><span>{{ page.display('停用无人机，并解除 Agent 绑定关系') }}</span></label
            >
          </div>
          <p class="muted-copy">
            {{
              page.display(
                '保留绑定关系便于后续重新启用；解除绑定后，AGENT-05 可以重新分配给其他未绑定设备。',
              )
            }}
          </p>
        </section>
        <section class="card orange-card">
          <h3>{{ page.display('停用影响') }}</h3>
          <ul class="bullets">
            <li>{{ page.display('设备不能被分配新的 Mission；') }}</li>
            <li>{{ page.display('设备不会出现在可用无人机选择列表；') }}</li>
            <li>{{ page.display('未执行任务不会自动转移给其他设备；') }}</li>
            <li>{{ page.display('设备资料、维护记录和历史 Mission 完整保留；') }}</li>
            <li>{{ page.display('绑定 Agent 按照管理员选择保留或解除；') }}</li>
            <li>{{ page.display('设备以后可以重新启用；') }}</li>
            <li>{{ page.display('停用操作将记录至系统日志。') }}</li>
          </ul>
        </section>
      </div>
      <div class="stop-options">
        <div>
          <label class="field"
            ><span
              ><i class="red">{{ page.display('*') }}</i
              >{{ page.display(' 停用原因') }}</span
            ><PrototypeControl
              v-model="page.form['f2']"
              mode="select"
              data-field="f2"
              :disabled="false || page.busy.value"
              aria-label="* 停用原因演示设备暂停使用"
              class="prototype-select"
              :options="['演示设备暂停使用']" /></label
          ><label class="field"
            ><span
              ><i class="red">{{ page.display('*') }}</i
              >{{ page.display(' 补充说明') }}</span
            >
            <div class="textarea-wrap">
              <PrototypeControl
                maxlength="300"
                aria-label="补充说明"
                placeholder=""
                v-model="page.form['f3']"
                mode="textarea"
                data-field="f3"
                :disabled="false || page.busy.value"
                class="prototype-textarea"
              /><span class="character-count">{{ page.display('0 / 300') }}</span>
            </div></label
          >
        </div>
        <div>
          <h4>
            <i class="red">{{ page.display('*') }}</i
            >{{ page.display(' 停用期限') }}
          </h4>
          <label class="radio-line"
            ><PrototypeControl
              v-model="page.form['radio-duration']"
              mode="radio"
              data-field="radio-duration"
              type="radio"
              :disabled="false || page.busy.value"
              aria-label="停用至管理员手动恢复"
              class=""
              option-value="停用至管理员手动恢复"
            /><span>{{ page.display('停用至管理员手动恢复') }}</span></label
          ><label class="radio-line"
            ><PrototypeControl
              v-model="page.form['radio-duration']"
              mode="radio"
              data-field="radio-duration"
              type="radio"
              :disabled="false || page.busy.value"
              aria-label="指定恢复日期"
              class=""
              option-value="指定恢复日期"
            /><span>{{ page.display('指定恢复日期') }}</span></label
          ><label class="radio-line"
            ><PrototypeControl
              v-model="page.form['radio-duration']"
              mode="radio"
              data-field="radio-duration"
              type="radio"
              :disabled="false || page.busy.value"
              aria-label="长期停用并保留设备数据"
              class=""
              option-value="长期停用并保留设备数据"
            /><span>{{ page.display('长期停用并保留设备数据') }}</span></label
          >
        </div>
        <div>
          <h4>{{ page.display('通知相关人员') }}</h4>
          <label class="check-line"
            ><PrototypeControl
              v-model="page.form['f7']"
              mode="checkbox"
              data-field="f7"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="通知所属配送站的调度运营人员"
              class=""
            /><span>{{ page.display('通知所属配送站的调度运营人员') }}</span></label
          >
          <p>{{ page.display('通知对象： 李运营 | OP-0001') }}</p>
          <p>{{ page.display('通知摘要： UAV-05 已被管理员停用，后续不可创建或分配新的 Mission。') }}</p>
        </div>
      </div>
      <section class="notice orange">
        <img class="icon" src="/assets/9d7495a6b6b417c9.svg" alt="" />
        <div>
          <h3>{{ page.display('本操作仅修改业务可用状态') }}</h3>
          <div class="safety-columns">
            <p>{{ page.display('停用设备不会向飞控发送电机、返航或降落指令，也不会直接中止 Mission。') }}</p>
            <p>
              {{
                page.display('如果设备正在执行任务，必须先由调度运营人员在任务监控或异常处置流程中安全处理。')
              }}
            </p>
          </div>
        </div>
      </section>
      <label class="check-line"
        ><PrototypeControl
          v-model="page.form['f8']"
          mode="checkbox"
          data-field="f8"
          type="checkbox"
          :disabled="false || page.busy.value"
          aria-label="我已核对设备任务状态、Agent 绑定关系和停用影响，并确认当前没有正在执行的 Mission。"
          class=""
        /><span>{{
          page.display('我已核对设备任务状态、Agent 绑定关系和停用影响，并确认当前没有正在执行的 Mission。')
        }}</span></label
      >
      <div class="confirm-actions">
        <button
          type="button"
          class=""
          data-close-modal=""
          @click="page.act('取消', undefined, '确认停用无人机设备？')"
          :aria-disabled="!page.isAvailable('取消')"
          :title="page.actionTitle('取消')"
        >
          {{ page.display('取消') }}</button
        ><button
          type="button"
          class=""
          @click="page.act('查看设备详情', undefined, '确认停用无人机设备？')"
          :aria-disabled="!page.isAvailable('查看设备详情')"
          :title="page.actionTitle('查看设备详情')"
        >
          {{ page.display('查看设备详情') }}</button
        ><button
          type="button"
          class=""
          @click="page.act('确认停用', undefined, '确认停用无人机设备？')"
          :aria-disabled="!page.isAvailable('确认停用')"
          :title="page.actionTitle('确认停用')"
        >
          {{ page.display('确认停用') }}
        </button>
      </div>
      <div class="rules-columns">
        <div>
          <p>{{ page.display('操作规则：') }}</p>
          <ul class="bullets">
            <li>{{ page.display('取消：关闭弹窗不改变设备状态') }}</li>
            <li>{{ page.display('查看设备详情：打开 UAV-05 详情') }}</li>
            <li>{{ page.display('确认停用：只修改设备的业务可用状态') }}</li>
          </ul>
        </div>
        <p>
          {{
            page.display(
              '权限与安全限制：管理员可核对任务状态、选择绑定关系处理、填写停用原因、设置停用期限、通知所属站点人员、停用设备业务权限、后续重新启用设备；管理员不能在本弹窗中控制电机、执行返航、执行降落、直接中止 Mission、修改飞控参数、执行投件、删除设备历史记录、删除 Mission 日志或向飞控发送任何实时控制指令。',
            )
          }}
        </p>
      </div>
    </section></PrototypeDialog
  >
</template>
