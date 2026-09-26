<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('drone-enable')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="371d0fafb1"
    body-class=""
    outer-class="modal-layer resume-layer"
    width="760"
    ><section aria-labelledby="dialog-title" class="prototype-dialog dialog resume-dialog">
      <button
        type="button"
        class="close-button"
        data-close-modal=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '确认重新启用无人机设备？')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img class="icon" src="/assets/2d4b60e563c3587c.svg" alt="" />
      </button>
      <header class="form-header has-icon">
        <img class="icon heading-icon" src="/assets/a02830089d0f1f8f.svg" alt="" />
        <div>
          <h2 id="dialog-title">{{ page.display('确认重新启用无人机设备？') }}</h2>
          <p>{{ page.display('设备启用前需要重新确认Agent绑定、连接状态和业务安全条件。') }}</p>
          <div class="pill-tags">
            <span class="tag blue">{{ page.display('模拟设备') }}</span>
            <span class="tag gray">{{ page.display('当前已停用') }}</span>
          </div>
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
          </dl>
          <dl class="kv">
            <div>
              <dt>{{ page.display('当前状态：') }}</dt>
              <dd>{{ page.display('已停用') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('停用时间：') }}</dt>
              <dd>{{ page.display('2026-09-06 12:28:16') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('停用原因：') }}</dt>
              <dd>{{ page.display('演示设备暂停使用') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('执行中Mission：') }}</dt>
              <dd>{{ page.display('0') }}</dd>
            </div>
          </dl>
        </div>
      </section>
      <div class="two-col resume-checks">
        <section class="card">
          <h3>{{ page.display('Agent绑定状态') }}</h3>
          <div class="agent-connection">
            <span class="tag blue">{{ page.display('UAV-05') }}</span
            ><b>{{ page.display('←···→') }}</b
            ><span class="tag green">{{ page.display('AGENT-05') }}</span>
          </div>
          <dl class="kv">
            <div>
              <dt>{{ page.display('绑定关系') }}</dt>
              <dd>
                {{ page.display('已保留  ') }}<b class="green">{{ page.display('【配置有效】') }}</b>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('Agent类型') }}</dt>
              <dd>{{ page.display('模拟Agent') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('Agent版本') }}</dt>
              <dd>{{ page.display('v0.1.0') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('Agent在线状态') }}</dt>
              <dd>
                {{ page.display('未连接  ') }}<span class="tag amber">{{ page.display('【待检查】') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('心跳状态') }}</dt>
              <dd>
                {{ page.display('未知   ') }}<span class="tag amber">{{ page.display('【待检查】') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('服务健康') }}</dt>
              <dd>
                {{ page.display('待检查  ') }}<span class="tag amber">{{ page.display('【待检查】') }}</span>
              </dd>
            </div>
          </dl>
          <p class="muted-copy">{{ page.display('绑定关系存在，但Agent仍需完成连接和服务健康验证。') }}</p>
        </section>
        <section class="card">
          <h3>{{ page.display('业务启用检查') }}</h3>
          <div class="progress-copy">
            <span>{{ page.display('3 / 6 项检查通过') }}</span
            ><span>{{ page.display('50%') }}</span>
          </div>
          <progress value="50" max="100"></progress>
          <ul class="result-list">
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('设备身份信息完整')
              }}</span
              ><b class="green">{{ page.display('通过') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('所属配送站已启用')
              }}</span
              ><b class="green">{{ page.display('通过') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span>{{
                page.display('Agent绑定关系有效')
              }}</span
              ><b class="green">{{ page.display('通过') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                page.display('Agent首次连接状态')
              }}</span
              ><b class="orange">{{ page.display('待检查') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                page.display('心跳与通信状态')
              }}</span
              ><b class="orange">{{ page.display('待检查') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/fff6179b284dc6b3.svg" alt="" /><span>{{
                page.display('设备业务能力验证')
              }}</span
              ><b class="orange">{{ page.display('待检查') }}</b>
            </li>
          </ul>
        </section>
      </div>
      <div class="two-col resume-mode">
        <section class="card">
          <h3>{{ page.display('启用方式') }}</h3>
          <div class="radio-detail">
            <label class="radio-line"
              ><PrototypeControl
                v-model="page.form['radio-enable-mode']"
                mode="radio"
                data-field="radio-enable-mode"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="启用为待检查状态"
                class=""
                option-value="启用为待检查状态"
              /><span>{{ page.display('启用为待检查状态') }}</span></label
            >
            <p>
              {{
                page.display('设备账号状态将恢复，但在连接与安全检查完成前，不会进入运营端可用无人机列表。')
              }}
            </p>
          </div>
          <div class="radio-detail">
            <label class="radio-line"
              ><PrototypeControl
                v-model="page.form['radio-enable-mode']"
                mode="radio"
                data-field="radio-enable-mode"
                type="radio"
                :disabled="true || page.busy.value"
                aria-label="完成全部检查后启用为可用状态"
                class=""
                option-value="完成全部检查后启用为可用状态" /><span
                >{{ page.display('完成全部检查后启用为可用状态 ')
                }}<img class="icon" src="/assets/7f07d0433e46ea1f.svg" alt="" /></span
            ></label>
            <p>{{ page.display('需要先完成Agent连接和安全检查。') }}</p>
          </div>
        </section>
        <section class="card">
          <h3>{{ page.display('启用后的初始状态') }}</h3>
          <div class="two-col">
            <dl class="kv">
              <div>
                <dt>{{ page.display('设备管理状态') }}</dt>
                <dd>
                  <span class="tag green">{{ page.display('已启用') }}</span>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('在线状态') }}</dt>
                <dd>
                  <span class="tag gray">{{ page.display('未连接') }}</span>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('Agent状态') }}</dt>
                <dd>
                  <span class="tag amber">{{ page.display('待连接') }}</span>
                </dd>
              </div>
            </dl>
            <dl class="kv">
              <div>
                <dt>{{ page.display('业务可用状态') }}</dt>
                <dd>
                  <span class="tag amber">{{ page.display('待检查') }}</span>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('任务状态') }}</dt>
                <dd>
                  <span class="tag gray">{{ page.display('不可用') }}</span>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('安全检查') }}</dt>
                <dd>
                  <span class="tag amber">{{ page.display('未完成') }}</span>
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </div>
      <div class="resume-explanation">
        <section class="card blue-card">
          <h3>{{ page.display('后续连接检查') }}</h3>
          <p>
            {{
              page.display(
                '重新启用后，请进入Agent连接检查视图，确认AGENT-05身份验证、心跳、通信和服务健康状态。',
              )
            }}
          </p>
          <button
            type="button"
            class="outline-blue"
            @click="page.act('启用后前往连接检查', undefined, '后续连接检查')"
            :aria-disabled="!page.isAvailable('启用后前往连接检查')"
            :title="page.actionTitle('启用后前往连接检查')"
          >
            {{ page.display('启用后前往连接检查') }}
          </button>
        </section>
        <section class="card">
          <h3>
            {{ page.display('启用说明 ') }}<small>{{ page.display('（本说明记录至系统日志）') }}</small>
          </h3>
          <div class="textarea-wrap">
            <PrototypeControl
              maxlength="200"
              aria-label="设备备注或启用说明"
              placeholder=""
              v-model="page.form['f2']"
              mode="textarea"
              data-field="f2"
              :disabled="false || page.busy.value"
              class="prototype-textarea"
            /><span class="character-count">{{ page.display('0 / 200') }}</span>
          </div>
        </section>
      </div>
      <div class="notify-form">
        <label class="check-line"
          ><PrototypeControl
            v-model="page.form['f3']"
            mode="checkbox"
            data-field="f3"
            type="checkbox"
            :disabled="false || page.busy.value"
            aria-label="通知所属配送站的调度运营人员"
            class=""
          /><span>{{ page.display('通知所属配送站的调度运营人员') }}</span></label
        >
        <p>{{ page.display('通知对象：  李运营 | OP-0001') }}</p>
        <p>
          {{
            page.display('通知摘要：  UAV-05已恢复管理状态，但完成连接和安全检查前仍不可用于Mission分配。')
          }}
        </p>
      </div>
      <section class="notice orange">
        <img class="icon" src="/assets/9d7495a6b6b417c9.svg" alt="" />
        <div>
          <h3>{{ page.display('重新启用不代表可以立即执行任务') }}</h3>
          <p>
            {{ page.display('本操作只恢复设备的管理状态，不会启动无人机、连接电机或下发飞行指令。') }}<br />{{
              page.display('设备必须完成Agent连接、通信和安全验证后，才能进入业务可用状态。')
            }}
          </p>
          <p class="safety-tail">{{ page.display('本操作将记录至系统日志。') }}</p>
        </div>
      </section>
      <label class="check-line"
        ><PrototypeControl
          v-model="page.form['f4']"
          mode="checkbox"
          data-field="f4"
          type="checkbox"
          :disabled="false || page.busy.value"
          aria-label="我已核对设备信息和Agent绑定状态，并了解重新启用后设备仍需完成连接与安全检查。"
          class=""
        /><span>{{
          page.display('我已核对设备信息和Agent绑定状态，并了解重新启用后设备仍需完成连接与安全检查。')
        }}</span></label
      >
      <div class="confirm-actions">
        <button
          type="button"
          class=""
          data-close-modal=""
          @click="page.act('取消', undefined, '确认重新启用无人机设备？')"
          :aria-disabled="!page.isAvailable('取消')"
          :title="page.actionTitle('取消')"
        >
          {{ page.display('取消') }}</button
        ><button
          type="button"
          class=""
          @click="page.act('查看设备详情', undefined, '确认重新启用无人机设备？')"
          :aria-disabled="!page.isAvailable('查看设备详情')"
          :title="page.actionTitle('查看设备详情')"
        >
          {{ page.display('查看设备详情') }}</button
        ><button
          type="button"
          class=""
          @click="page.act('确认重新启用', undefined, '确认重新启用无人机设备？')"
          :aria-disabled="!page.isAvailable('确认重新启用')"
          :title="page.actionTitle('确认重新启用')"
        >
          {{ page.display('确认重新启用') }}
        </button>
      </div>
      <p class="footnote">
        {{
          page.display(
            '操作说明：取消 关闭弹窗，不改变设备状态；查看设备详情 打开 UAV-05 详情；确认重新启用 将设备恢复为“已启用、待检查”，不会直接变为业务可用。',
          )
        }}
      </p>
    </section></PrototypeDialog
  >
</template>
