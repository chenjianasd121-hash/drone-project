<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('drone-create')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="371d0fafb1"
    body-class=""
    outer-class="modal-layer add-layer"
    width="760"
    ><section aria-labelledby="dialog-title" class="prototype-dialog dialog add-dialog">
      <button
        type="button"
        class="close-button"
        data-close-modal=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '新增无人机设备 设备登记')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img class="icon" src="/assets/2d4b60e563c3587c.svg" alt="" />
      </button>
      <header class="form-header">
        <div>
          <h2 id="dialog-title">
            {{ page.display('新增无人机设备 ') }}<span class="tag blue">{{ page.display('设备登记') }}</span>
          </h2>
          <p>{{ page.display('登记无人机基础信息、设备类型、所属配送站与业务载荷能力。') }}</p>
        </div>
      </header>
      <form class="add-form" @submit.prevent="page.submit()">
        <section class="form-section">
          <h3>{{ page.display('一、设备身份信息') }}</h3>
          <div class="identity-grid">
            <label class="field"
              ><span>{{ page.display('无人机编号') }}</span
              ><span class="auto-id"
                ><PrototypeControl
                  placeholder=""
                  v-model="page.form['f0']"
                  mode="text"
                  data-field="f0"
                  :disabled="true || page.busy.value"
                  aria-label="系统自动生成"
                  class="prototype-input"
                /><small>{{ page.display('系统自动生成') }}</small></span
              ></label
            ><label class="field"
              ><span>{{ page.display('设备名称') }}</span
              ><PrototypeControl
                placeholder=""
                v-model="page.form['f1']"
                mode="text"
                data-field="f1"
                :disabled="false || page.busy.value"
                aria-label="设备名称"
                class="prototype-input" /></label
            ><label class="field"
              ><span>{{ page.display('设备序列号') }}</span
              ><span class="serial-controls"
                ><PrototypeControl
                  placeholder=""
                  v-model="page.form['f2']"
                  mode="text"
                  data-field="f2"
                  :disabled="false || page.busy.value"
                  aria-label="校验序列号序列号可用"
                  class="prototype-input"
                /><button
                  type="button"
                  class=""
                  @click="page.act('校验序列号', undefined, '')"
                  :aria-disabled="!page.isAvailable('校验序列号')"
                  :title="page.actionTitle('校验序列号')"
                >
                  {{ page.display('校验序列号') }}</button
                ><small class="green">{{ page.display('序列号可用') }}</small></span
              ></label
            ><label class="field"
              ><span>{{ page.display('设备型号') }}</span
              ><PrototypeControl
                placeholder=""
                v-model="page.form['f3']"
                mode="text"
                data-field="f3"
                :disabled="false || page.busy.value"
                aria-label="设备型号"
                class="prototype-input"
            /></label>
          </div>
        </section>
        <section class="form-section">
          <h3>{{ page.display('二、设备类型') }}</h3>
          <div class="device-types">
            <label class="type-card"
              ><PrototypeControl
                v-model="page.form['radio-device-type']"
                mode="radio"
                data-field="radio-device-type"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="实机设备实际接入飞控、Agent和通信链路的无人机。"
                class=""
                option-value="实机设备实际接入飞控、Agent和通信链路的无人机。"
              /><span
                ><b>{{ page.display('实机设备') }}</b
                ><small>{{ page.display('实际接入飞控、Agent和通信链路的无人机。') }}</small></span
              ></label
            ><label class="type-card active"
              ><PrototypeControl
                v-model="page.form['radio-device-type']"
                mode="radio"
                data-field="radio-device-type"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="模拟设备 模拟仅用于演示多设备管理和软件扩展能力。✓"
                class=""
                option-value="模拟设备 模拟仅用于演示多设备管理和软件扩展能力。✓"
              /><span
                ><b
                  >{{ page.display('模拟设备 ') }}<span class="tag blue">{{ page.display('模拟') }}</span></b
                ><small>{{ page.display('仅用于演示多设备管理和软件扩展能力。') }}</small></span
              ><span class="type-tick">{{ page.display('✓') }}</span></label
            >
          </div>
          <section class="notice blue">
            <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" />
            <div>
              <p>
                {{
                  page.display(
                    '当前V0.1实际接入设备仍为UAV-01。新增模拟设备不会接入真实飞控或执行真实配送任务。',
                  )
                }}
              </p>
            </div>
          </section>
        </section>
        <section class="form-section">
          <h3>{{ page.display('三、归属与绑定') }}</h3>
          <div class="two-col">
            <label class="field"
              ><span>{{ page.display('所属配送站') }}</span
              ><PrototypeControl
                v-model="page.form['f6']"
                mode="select"
                data-field="f6"
                :disabled="false || page.busy.value"
                aria-label="所属配送站学校配送服务站乡村综合服务站"
                class="prototype-select"
                :options="page.fieldOptions('f6', ['学校配送服务站', '乡村综合服务站'])" /></label
            ><label class="field"
              ><span>{{ page.display('绑定 Agent') }}</span
              ><PrototypeControl
                v-model="page.form['f7']"
                mode="select"
                data-field="f7"
                :disabled="false || page.busy.value"
                aria-label="绑定 Agent暂不绑定"
                class="prototype-select"
                :options="page.fieldOptions('f7', ['暂不绑定'])"
            /></label>
          </div>
          <p class="hint">
            <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" />{{
              page.display('无人机与Agent建立有效绑定后，才能进入业务可用状态。')
            }}
          </p>
        </section>
        <section class="form-section">
          <h3>{{ page.display('四、业务能力') }}</h3>
          <div class="capacity-grid">
            <label class="field"
              ><span>{{ page.display('最大业务载重') }}</span
              ><span class="unit"
                ><PrototypeControl
                  placeholder=""
                  inputmode="decimal"
                  v-model="page.form['f8']"
                  mode="text"
                  data-field="f8"
                  :disabled="false || page.busy.value"
                  aria-label="kg"
                  class="prototype-input"
                /><span>{{ page.display('kg') }}</span></span
              ></label
            ><label class="field"
              ><span>{{ page.display('预计续航时间') }}</span
              ><span class="unit"
                ><PrototypeControl
                  placeholder=""
                  inputmode="decimal"
                  v-model="page.form['f9']"
                  mode="text"
                  data-field="f9"
                  :disabled="false || page.busy.value"
                  aria-label="分钟"
                  class="prototype-input"
                /><span>{{ page.display('分钟') }}</span></span
              ></label
            ><label class="field"
              ><span>{{ page.display('安全任务半径') }}</span
              ><span class="unit"
                ><PrototypeControl
                  placeholder=""
                  inputmode="decimal"
                  v-model="page.form['f10']"
                  mode="text"
                  data-field="f10"
                  :disabled="false || page.busy.value"
                  aria-label="km"
                  class="prototype-input"
                /><span>{{ page.display('km') }}</span></span
              ></label
            ><label class="field"
              ><span>{{ page.display('业务用途') }}</span
              ><PrototypeControl
                v-model="page.form['f11']"
                mode="select"
                data-field="f11"
                :disabled="false || page.busy.value"
                aria-label="业务用途固定节点轻小件配送"
                class="prototype-select"
                :options="['固定节点轻小件配送']"
            /></label>
          </div>
          <p class="hint">{{ page.display('以上为业务管理参数，不涉及飞控、导航或控制参数。') }}</p>
        </section>
        <section class="form-section">
          <h3>{{ page.display('五、初始运行状态') }}</h3>
          <div class="radio-group">
            <label class="radio-line"
              ><PrototypeControl
                v-model="page.form['radio-initial']"
                mode="radio"
                data-field="radio-initial"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="暂不启用"
                class=""
                option-value="暂不启用"
              /><span>{{ page.display('暂不启用') }}</span></label
            ><label class="radio-line"
              ><PrototypeControl
                v-model="page.form['radio-initial']"
                mode="radio"
                data-field="radio-initial"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="登记后等待检查"
                class=""
                option-value="登记后等待检查"
              /><span>{{ page.display('登记后等待检查') }}</span></label
            >
          </div>
          <div class="initial-cards">
            <div>
              <span>{{ page.display('在线状态') }}</span
              ><span class="tag amber">{{ page.display('未连接') }}</span>
            </div>
            <div>
              <span>{{ page.display('任务状态') }}</span
              ><span class="tag amber">{{ page.display('不可用') }}</span>
            </div>
            <div>
              <span>{{ page.display('Agent状态') }}</span
              ><span class="tag amber">{{ page.display('待绑定') }}</span>
            </div>
            <div>
              <span>{{ page.display('安全检查') }}</span
              ><span class="tag amber">{{ page.display('待完成') }}</span>
            </div>
            <div>
              <span>{{ page.display('设备健康') }}</span
              ><span class="tag amber">{{ page.display('待检测') }}</span>
            </div>
          </div>
        </section>
        <section class="form-section">
          <h3>
            {{ page.display('六、设备能力标签 ')
            }}<small>{{ page.display('（能力在实际接入验证后才可启用）') }}</small>
          </h3>
          <div class="capability-options">
            <label class="check-line"
              ><PrototypeControl
                v-model="page.form['f14']"
                mode="checkbox"
                data-field="f14"
                type="checkbox"
                :disabled="false || page.busy.value"
                aria-label="支持任务通知"
                class=""
              /><span>{{ page.display('支持任务通知') }}</span></label
            ><label class="check-line"
              ><PrototypeControl
                v-model="page.form['f15']"
                mode="checkbox"
                data-field="f15"
                type="checkbox"
                :disabled="false || page.busy.value"
                aria-label="支持机载画面"
                class=""
              /><span>{{ page.display('支持机载画面') }}</span></label
            ><label class="check-line"
              ><PrototypeControl
                v-model="page.form['f16']"
                mode="checkbox"
                data-field="f16"
                type="checkbox"
                :disabled="false || page.busy.value"
                aria-label="支持AprilTag视觉识别"
                class=""
              /><span>{{ page.display('支持AprilTag视觉识别') }}</span></label
            ><label class="check-line"
              ><PrototypeControl
                v-model="page.form['f17']"
                mode="checkbox"
                data-field="f17"
                type="checkbox"
                :disabled="false || page.busy.value"
                aria-label="支持受控投放机构"
                class=""
              /><span>{{ page.display('支持受控投放机构') }}</span></label
            >
          </div>
        </section>
        <section class="form-section">
          <h3>
            {{ page.display('七、管理员备注 ') }}<small>{{ page.display('（仅供后台管理和审计）') }}</small>
          </h3>
          <label class="field"
            ><span>{{ page.display('设备备注') }}</span>
            <div class="textarea-wrap">
              <PrototypeControl
                maxlength="200"
                aria-label="设备备注或启用说明"
                placeholder="请输入设备来源、使用场景或维护说明，非必填……"
                v-model="page.form['f18']"
                mode="textarea"
                data-field="f18"
                :disabled="false || page.busy.value"
                class="prototype-textarea"
              /><span class="character-count">{{ page.display('0 / 200') }}</span>
            </div></label
          >
        </section>
        <section class="notice orange">
          <img class="icon" src="/assets/9d7495a6b6b417c9.svg" alt="" />
          <div>
            <h3>{{ page.display('设备登记不等于业务启用') }}</h3>
            <p>
              {{
                page.display(
                  '新设备登记后必须完成Agent绑定、通信检查、画面验证、载荷检查和安全验证，才能参与配送任务。',
                )
              }}
            </p>
            <p class="safety-tail">
              {{ page.display('本页面不提供飞控参数、电机控制、返航、降落或投放控制。') }}
            </p>
          </div>
        </section>
        <label class="check-line"
          ><PrototypeControl
            v-model="page.form['f19']"
            mode="checkbox"
            data-field="f19"
            type="checkbox"
            :disabled="false || page.busy.value"
            aria-label="我已核对设备身份、设备类型和所属配送站，并了解新增设备不会自动进入可执行状态。"
            class=""
          /><span>{{
            page.display('我已核对设备身份、设备类型和所属配送站，并了解新增设备不会自动进入可执行状态。')
          }}</span></label
        >
        <div class="add-actions">
          <button
            type="button"
            class=""
            data-close-modal=""
            @click="page.act('取消', undefined, '一、设备身份信息')"
            :aria-disabled="!page.isAvailable('取消')"
            :title="page.actionTitle('取消')"
          >
            {{ page.display('取消') }}</button
          ><button
            type="button"
            class="outline-orange"
            @click="page.act('保存草稿', undefined, '一、设备身份信息')"
            :aria-disabled="!page.isAvailable('保存草稿')"
            :title="page.actionTitle('保存草稿')"
          >
            {{ page.display('保存草稿') }}</button
          ><button
            type="button"
            class="primary"
            @click="page.act('登记设备', undefined, '一、设备身份信息')"
            :aria-disabled="!page.isAvailable('登记设备')"
            :title="page.actionTitle('登记设备')"
            :disabled="page.busy.value"
          >
            {{ page.display('登记设备') }}
          </button>
        </div>
      </form>
      <p class="footnote">
        {{
          page.display(
            '操作规则：取消关闭弹窗不保存；保存草稿设备状态保持未启用；登记设备完成登记但不会自动启动设备或执行任务。',
          )
        }}
      </p>
    </section></PrototypeDialog
  >
</template>
