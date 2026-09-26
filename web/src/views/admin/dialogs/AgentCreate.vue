<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('agent-create')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="15a7671f56"
    body-class="register-page modal-page"
    outer-class="modal-stage"
    width="760"
    ><section class="prototype-dialog dialog register-dialog" aria-labelledby="dialog-title">
      <header class="dialog-header">
        <div class="dialog-title-row">
          <h1 id="dialog-title">{{ page.display('注册机载 Agent') }}</h1>
          <span class="tag blue">{{ page.display('Agent注册') }}</span
          ><button
            type="button"
            class="button close-dialog"
            @click="page.act('关闭', undefined, '注册机载 Agent')"
            :aria-disabled="!page.isAvailable('关闭')"
            :title="page.actionTitle('关闭')"
          >
            <img src="/assets/7b9a3e85a3faa5b3.svg" alt="" />
          </button>
        </div>
        <p>{{ page.display('登记Agent身份、部署设备、软件版本及无人机绑定关系。') }}</p>
      </header>
      <form class="register-form" @submit.prevent="page.submit()">
        <div class="registration-band band-one">
          <section>
            <h2>{{ page.display('一、Agent 身份信息') }}</h2>
            <label class="form-field"
              ><span>{{ page.display('Agent编号') }}</span>
              <div class="input-with-note">
                <PrototypeControl
                  v-model="page.form['f0']"
                  mode="text"
                  data-field="f0"
                  :disabled="true || page.busy.value"
                  aria-label="系统自动生成"
                  class="prototype-input"
                /><span>{{ page.display('系统自动生成') }}</span>
              </div></label
            ><label class="form-field"
              ><span class="required">{{ page.display('Agent名称') }}</span
              ><PrototypeControl
                v-model="page.form['f1']"
                mode="text"
                data-field="f1"
                :disabled="false || page.busy.value"
                aria-label="Agent名称"
                class="prototype-input" /></label
            ><label class="form-field"
              ><span class="required">{{ page.display('设备标识') }}</span>
              <div class="input-action">
                <PrototypeControl
                  v-model="page.form['f2']"
                  mode="text"
                  data-field="f2"
                  :disabled="false || page.busy.value"
                  aria-label="校验标识"
                  class="prototype-input"
                /><button
                  type="button"
                  class="button"
                  @click="page.act('校验标识', undefined, '一、Agent 身份信息')"
                  :aria-disabled="!page.isAvailable('校验标识')"
                  :title="page.actionTitle('校验标识')"
                >
                  {{ page.display('校验标识') }}
                </button>
              </div></label
            ><label class="form-field"
              ><span class="required">{{ page.display('Agent类型') }}</span
              ><button
                type="button"
                class="button dropdown"
                @click="page.act('模拟 Agent', undefined, '一、Agent 身份信息')"
                :aria-disabled="!page.isAvailable('模拟 Agent')"
                :title="page.actionTitle('模拟 Agent')"
              >
                <span>{{ page.display('模拟 Agent') }}</span
                ><img src="/assets/cfeaaf40ef379b25.svg" alt="" /></button
            ></label>
            <div class="standalone-tag">
              <span class="tag blue">{{ page.display('模拟') }}</span>
            </div>
            <p class="small-note">
              {{ page.display('模拟Agent不会连接真实飞控，也不会执行真实飞行或投件动作。') }}
            </p>
          </section>
          <section class="deployment">
            <h2>{{ page.display('二、部署信息') }}</h2>
            <label class="form-field"
              ><span class="required">{{ page.display('部署设备') }}</span
              ><button
                type="button"
                class="button dropdown"
                @click="page.act('模拟机载计算设备05', undefined, '二、部署信息')"
                :aria-disabled="!page.isAvailable('模拟机载计算设备05')"
                :title="page.actionTitle('模拟机载计算设备05')"
              >
                <span>{{ page.display('模拟机载计算设备05') }}</span
                ><img src="/assets/cfeaaf40ef379b25.svg" alt="" /></button></label
            ><label class="form-field"
              ><span class="required">{{ page.display('操作系统') }}</span
              ><button
                type="button"
                class="button dropdown"
                @click="page.act('Ubuntu 22.04 LTS', undefined, '二、部署信息')"
                :aria-disabled="!page.isAvailable('Ubuntu 22.04 LTS')"
                :title="page.actionTitle('Ubuntu 22.04 LTS')"
              >
                <span>{{ page.display('Ubuntu 22.04 LTS') }}</span
                ><img src="/assets/cfeaaf40ef379b25.svg" alt="" /></button></label
            ><label class="form-field"
              ><span class="required">{{ page.display('处理器架构') }}</span
              ><button
                type="button"
                class="button dropdown"
                @click="page.act('ARM64', undefined, '二、部署信息')"
                :aria-disabled="!page.isAvailable('ARM64')"
                :title="page.actionTitle('ARM64')"
              >
                <span>{{ page.display('ARM64') }}</span
                ><img src="/assets/cfeaaf40ef379b25.svg" alt="" /></button></label
            ><label class="form-field"
              ><span class="required">{{ page.display('部署环境') }}</span
              ><button
                type="button"
                class="button dropdown"
                @click="page.act('演示环境', undefined, '二、部署信息')"
                :aria-disabled="!page.isAvailable('演示环境')"
                :title="page.actionTitle('演示环境')"
              >
                <span>{{ page.display('演示环境') }}</span
                ><img src="/assets/cfeaaf40ef379b25.svg" alt="" /></button
            ></label>
          </section>
        </div>
        <div class="registration-band band-two">
          <section class="software">
            <h2>{{ page.display('三、软件版本') }}</h2>
            <label class="form-field"
              ><span class="required">{{ page.display('Agent版本') }}</span
              ><PrototypeControl
                v-model="page.form['f3']"
                mode="text"
                data-field="f3"
                :disabled="false || page.busy.value"
                aria-label="Agent版本"
                class="prototype-input" /></label
            ><label class="form-field"
              ><span class="required">{{ page.display('配置版本') }}</span
              ><PrototypeControl
                v-model="page.form['f4']"
                mode="text"
                data-field="f4"
                :disabled="false || page.busy.value"
                aria-label="配置版本"
                class="prototype-input" /></label
            ><label class="form-field"
              ><span class="required">{{ page.display('通信协议') }}</span
              ><PrototypeControl
                v-model="page.form['f5']"
                mode="text"
                data-field="f5"
                :disabled="false || page.busy.value"
                aria-label="通信协议"
                class="prototype-input" /></label
            ><label class="form-field"
              ><span class="required">{{ page.display('视觉模块版本') }}</span
              ><PrototypeControl
                v-model="page.form['f6']"
                mode="text"
                data-field="f6"
                :disabled="false || page.busy.value"
                aria-label="视觉模块版本"
                class="prototype-input"
            /></label>
            <p class="small-note">
              {{ page.display('正式接入前需完成版本兼容性检查。版本信息变更会记录至系统日志。') }}
            </p>
          </section>
          <section>
            <h2>{{ page.display('四、绑定无人机') }}</h2>
            <div class="radio-row">
              <label
                ><PrototypeControl
                  v-model="page.form['radio-binding']"
                  mode="radio"
                  data-field="radio-binding"
                  type="radio"
                  :disabled="false || page.busy.value"
                  aria-label="暂不绑定"
                  class=""
                  option-value="later"
                />{{ page.display('暂不绑定') }}</label
              ><label
                ><PrototypeControl
                  v-model="page.form['radio-binding']"
                  mode="radio"
                  data-field="radio-binding"
                  type="radio"
                  :disabled="false || page.busy.value"
                  aria-label="立即绑定无人机"
                  class=""
                  option-value="now"
                />{{ page.display('立即绑定无人机') }}</label
              >
            </div>
            <div class="binding-select">
              <span class="required">{{ page.display('无人机') }}</span
              ><PrototypeControl
                v-model="page.form['f7']"
                mode="select"
                class="button dropdown"
                aria-label="绑定无人机"
                :disabled="page.busy.value || page.form['radio-binding'] !== 'now'"
                :options="page.fieldOptions('f7', ['UAV-05 | 模拟设备 | 未绑定 Agent'])"
              />
            </div>
            <p class="bind-ready">
              <img src="/assets/e073b5dc56ea713b.svg" alt="" />{{ page.display('设备可绑定') }}
            </p>
            <p class="binding-help">{{ page.display('一架无人机同一时间只能绑定一个有效Agent。') }}</p>
          </section>
          <section class="capabilities">
            <h2>{{ page.display('五、Agent 能力') }}</h2>
            <label class="checkbox-row"
              ><PrototypeControl
                aria-label="接收与解析 Mission"
                v-model="page.form['f9']"
                mode="checkbox"
                data-field="f9"
                type="checkbox"
                :disabled="false || page.busy.value"
                class=""
              />{{ page.display('接收与解析 Mission') }}</label
            ><label class="checkbox-row"
              ><PrototypeControl
                aria-label="上报设备心跳"
                v-model="page.form['f10']"
                mode="checkbox"
                data-field="f10"
                type="checkbox"
                :disabled="false || page.busy.value"
                class=""
              />{{ page.display('上报设备心跳') }}</label
            ><label class="checkbox-row"
              ><PrototypeControl
                aria-label="上报任务状态"
                v-model="page.form['f11']"
                mode="checkbox"
                data-field="f11"
                type="checkbox"
                :disabled="false || page.busy.value"
                class=""
              />{{ page.display('上报任务状态') }}</label
            ><label class="checkbox-row"
              ><PrototypeControl
                aria-label="上报基础遥测"
                v-model="page.form['f12']"
                mode="checkbox"
                data-field="f12"
                type="checkbox"
                :disabled="false || page.busy.value"
                class=""
              />{{ page.display('上报基础遥测') }}</label
            ><label class="checkbox-row"
              ><PrototypeControl
                aria-label="上报机载画面状态"
                v-model="page.form['f13']"
                mode="checkbox"
                data-field="f13"
                type="checkbox"
                :disabled="false || page.busy.value"
                class=""
              />{{ page.display('上报机载画面状态') }}</label
            ><label class="checkbox-row"
              ><PrototypeControl
                aria-label="支持 AprilTag 视觉识别"
                v-model="page.form['f14']"
                mode="checkbox"
                data-field="f14"
                type="checkbox"
                :disabled="false || page.busy.value"
                class=""
              />{{ page.display('支持 AprilTag 视觉识别') }}</label
            ><label class="checkbox-row"
              ><PrototypeControl
                aria-label="支持受控投放机构"
                v-model="page.form['f15']"
                mode="checkbox"
                data-field="f15"
                type="checkbox"
                :disabled="false || page.busy.value"
                class=""
              />{{ page.display('支持受控投放机构') }}</label
            >
            <p class="small-note">
              {{ page.display('能力声明仅用于平台管理，真实能力必须完成接入和安全验证后才能启用。') }}
            </p>
          </section>
        </div>
        <div class="registration-band band-three">
          <section>
            <h2>{{ page.display('六、通信设置') }}</h2>
            <label class="form-field"
              ><span class="required">{{ page.display('心跳周期') }}</span>
              <div class="unit-input">
                <PrototypeControl
                  v-model="page.form['f16']"
                  mode="text"
                  data-field="f16"
                  :disabled="false || page.busy.value"
                  aria-label="秒"
                  class="prototype-input"
                /><span>{{ page.display('秒') }}</span>
              </div></label
            ><label class="form-field"
              ><span class="required">{{ page.display('离线判定时间') }}</span>
              <div class="unit-input">
                <PrototypeControl
                  v-model="page.form['f17']"
                  mode="text"
                  data-field="f17"
                  :disabled="false || page.busy.value"
                  aria-label="秒"
                  class="prototype-input"
                /><span>{{ page.display('秒') }}</span>
              </div></label
            ><label class="form-field"
              ><span class="required">{{ page.display('状态上报周期') }}</span>
              <div class="unit-input">
                <PrototypeControl
                  v-model="page.form['f18']"
                  mode="text"
                  data-field="f18"
                  :disabled="false || page.busy.value"
                  aria-label="秒"
                  class="prototype-input"
                /><span>{{ page.display('秒') }}</span>
              </div></label
            ><label class="form-field"
              ><span>{{ page.display('通信状态') }}</span
              ><span
                ><span class="tag amber">{{ page.display('待首次连接') }}</span></span
              ></label
            >
          </section>
          <section>
            <h2>{{ page.display('七、注册凭证说明') }}</h2>
            <div class="credential-note">
              <h3><img src="/assets/7881700f5332d41b.svg" alt="" />{{ page.display('注册凭证') }}</h3>
              <p>
                {{
                  page.display(
                    'Agent注册成功后，系统将生成一次性激活信息。完整凭证仅在受控环境中配置，不在普通管理页面长期展示。',
                  )
                }}
              </p>
            </div>
          </section>
          <section class="initial-state">
            <h2>{{ page.display('八、初始状态') }}</h2>
            <dl class="kv">
              <div>
                <dt>{{ page.display('注册状态') }}</dt>
                <dd>
                  <span class="tag amber">{{ page.display('待激活') }}</span>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('在线状态') }}</dt>
                <dd>
                  <span class="tag amber">{{ page.display('未连接') }}</span>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('心跳状态') }}</dt>
                <dd>
                  <span class="tag gray">{{ page.display('未知') }}</span>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('绑定状态') }}</dt>
                <dd>
                  <span class="tag amber">{{ page.display('待确认') }}</span>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('服务健康') }}</dt>
                <dd>
                  <span class="tag amber">{{ page.display('待检查') }}</span>
                </dd>
              </div>
            </dl>
          </section>
        </div>
        <div class="register-notes">
          <section class="remarks">
            <h2>{{ page.display('管理员备注') }}</h2>
            <div class="textarea-wrap">
              <PrototypeControl
                maxlength="200"
                aria-label="管理员备注"
                placeholder="请输入Agent来源、部署位置或维护说明，非必填...."
                v-model="page.form['f19']"
                mode="textarea"
                data-field="f19"
                :disabled="false || page.busy.value"
                class="prototype-textarea"
              /><span>{{ page.display('0 / 200') }}</span>
            </div>
          </section>
          <section class="safety-box">
            <h3>{{ page.display('安全提示') }}</h3>
            <strong>{{ page.display('Agent 注册不代表设备可以执行 Mission') }}</strong>
            <ul>
              <li>
                {{
                  page.display(
                    'Agent必须完成首次连接、身份验证、心跳检查、无人机绑定和服务健康检查后，才能进入业务可用状态。',
                  )
                }}
              </li>
              <li>{{ page.display('Agent不能绕过平台权限直接控制电机、飞控或投件机构。') }}</li>
            </ul>
          </section>
        </div>
        <label class="agreement"
          ><PrototypeControl
            aria-label="已核对注册信息"
            v-model="page.form['f20']"
            mode="checkbox"
            data-field="f20"
            type="checkbox"
            :disabled="false || page.busy.value"
            class=""
          /><span>{{
            page.display('我已核对Agent 身份、部署环境、软件版本和绑定关系，并了解注册后仍需完成安全验证。')
          }}</span></label
        >
        <div class="dialog-actions">
          <button
            type="button"
            class="button"
            @click="page.act('取消', undefined, '一、Agent 身份信息')"
            :aria-disabled="!page.isAvailable('取消')"
            :title="page.actionTitle('取消')"
          >
            {{ page.display('取消') }}</button
          ><button
            type="button"
            class="button"
            @click="page.act('保存草稿', undefined, '一、Agent 身份信息')"
            :aria-disabled="!page.isAvailable('保存草稿')"
            :title="page.actionTitle('保存草稿')"
          >
            {{ page.display('保存草稿') }}</button
          ><button
            type="button"
            class="button primary register-submit"
            @click="page.act('注册 Agent', undefined, '一、Agent 身份信息')"
            :aria-disabled="!page.isAvailable('注册 Agent')"
            :title="page.actionTitle('注册 Agent')"
            :disabled="page.busy.value"
          >
            {{ page.display('注册 Agent') }}
          </button>
        </div>
        <p class="operation-note">
          {{
            page.display(
              '操作说明：取消关闭弹窗，不保存内容；保存草稿保存未完成配置，不生成激活信息；注册Agent完成注册并进入待连接状态。',
            )
          }}
        </p>
      </form>
    </section></PrototypeDialog
  >
</template>
