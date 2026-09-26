<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('user-enable')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="a73a3f90e6"
    body-class="dialog-page enable-confirm"
    outer-class=""
    width="474"
    ><section
      class="prototype-dialog user-dialog enable-confirm-dialog"
      aria-labelledby="dialog-title"
      style="--dw: 474; --dh: 864; --dx: 2; --dy: 15"
    >
      <button
        type="button"
        class="dialog-close"
        data-close=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '确认重新启用普通用户账号？')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img src="/assets/ff29b70f0a037d6f.svg" alt="" aria-hidden="true" class="icon" />
      </button>
      <header class="dialog-heading enable-heading">
        <span class="hero-symbol orange"
          ><img src="/assets/1fbea998abb61efe.svg" alt="" aria-hidden="true" class="icon"
        /></span>
        <div>
          <h2 id="dialog-title">{{ page.display('确认重新启用普通用户账号？') }}</h2>
          <p>{{ page.display('启用后，用户可以重新登录普通用户端并使用允许的配送服务。') }}</p>
        </div>
      </header>
      <div class="surface enable-summary two-col">
        <dl>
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
        </dl>
        <dl>
          <div class="kv">
            <dt>{{ page.display('当前状态：') }}</dt>
            <dd>
              <span class="tag gray">{{ page.display('已停用') }}</span>
            </dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('停用原因：') }}</dt>
            <dd>{{ page.display('用户主动申请停用') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('停用时间：') }}</dt>
            <dd>{{ page.display('2026-09-06 11:58:32') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('历史订单：') }}</dt>
            <dd>{{ page.display('完整保留') }}</dd>
          </div>
        </dl>
      </div>
      <section class="surface enable-checks">
        <h3>
          {{ page.display('启用前检查 ') }}<span class="tag normal">{{ page.display('6项检查已通过') }}</span>
        </h3>
        <div class="three-col result-grid">
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('账号资料完整：通过')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('手机号状态正常：通过')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('角色仍为普通用户：通过')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('当前没有安全风险限制：通过')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('当前没有未处理违规记录：通过')
            }}</span>
          </p>
          <p class="result-line">
            <img src="/assets/e7d67cbb1f6a4ec2.svg" alt="" aria-hidden="true" class="icon" /><span>{{
              page.display('账号数据完整：通过')
            }}</span>
          </p>
        </div>
      </section>
      <section class="surface allowed-permissions">
        <h3>{{ page.display('启用后的账号权限') }}</h3>
        <div class="two-col">
          <div>
            <h4>{{ page.display('允许权限：') }}</h4>
            <ul>
              <li>{{ page.display('可以登录普通用户端；') }}</li>
              <li>{{ page.display('可以创建本人配送订单；') }}</li>
              <li>{{ page.display('可以查看本人历史订单；') }}</li>
              <li>{{ page.display('可以查看本人配送进度；') }}</li>
              <li>{{ page.display('可以管理个人资料；') }}</li>
              <li>{{ page.display('可以使用已启用的固定收货节点；') }}</li>
              <li>{{ page.display('可以接收订单与配送通知。') }}</li>
            </ul>
          </div>
          <div>
            <h4>{{ page.display('权限限制：') }}</h4>
            <ul>
              <li>{{ page.display('不能进入调度运营端；') }}</li>
              <li>{{ page.display('不能进入系统管理后台；') }}</li>
              <li>{{ page.display('不能查看他人订单；') }}</li>
              <li>{{ page.display('不能创建 Mission 或控制无人机。') }}</li>
            </ul>
          </div>
        </div>
      </section>
      <div class="enable-settings">
        <div>
          <section class="surface restored-state">
            <h3>{{ page.display('恢复后的账号状态') }}</h3>
            <label class="choice"
              ><PrototypeControl
                v-model="page.form['radio-restored-state']"
                mode="radio"
                data-field="radio-restored-state"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="正常"
                class=""
                option-value="正常"
              /><span>{{ page.display('正常') }}</span></label
            >
            <p>
              {{ page.display('账号启用后恢复为普通用户正常状态，原角色、个人资料和历史订单保持不变。') }}
            </p>
          </section>
          <label class="field-label" for="enable-note">{{ page.display('启用说明') }}</label>
          <div class="textarea-wrap">
            <PrototypeControl
              id="enable-note"
              maxlength="200"
              placeholder="已核实用户身份及账号状态，同意恢复使用。"
              data-count=""
              v-model="page.form['f1']"
              mode="textarea"
              data-field="f1"
              :disabled="false || page.busy.value"
              aria-label="已核实用户身份及账号状态，同意恢复使用。"
              class="prototype-textarea"
            /><span class="character-count" data-for="enable-note">{{ page.display('0 / 200') }}</span>
          </div>
          <p class="hint">{{ page.display('备注仅供后台审计，不向普通用户展示。') }}</p>
        </div>
        <section class="surface enable-notice">
          <h3>{{ page.display('通知设置') }}</h3>
          <label class="choice"
            ><PrototypeControl
              v-model="page.form['f2']"
              mode="checkbox"
              data-field="f2"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="向用户发送账号启用通知"
              class=""
            /><span>{{ page.display('向用户发送账号启用通知') }}</span></label
          >
          <dl>
            <div class="kv">
              <dt>{{ page.display('通知方式：') }}</dt>
              <dd>{{ page.display('站内消息 ＋ 短信') }}</dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('通知摘要：') }}</dt>
              <dd>
                {{ page.display('您的云翼乡递普通用户账号已恢复使用，可以使用原账号和密码重新登录。') }}
              </dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('手机号：') }}</dt>
              <dd>{{ page.display('138****6688') }}</dd>
            </div>
          </dl>
        </section>
      </div>
      <div class="acknowledgement">
        <label class="choice"
          ><PrototypeControl
            data-ack=""
            v-model="page.form['f3']"
            mode="checkbox"
            data-field="f3"
            type="checkbox"
            :disabled="false || page.busy.value"
            aria-label="我已完成账号状态和安全检查，并确认重新启用不会造成权限或配送业务风险。"
            class=""
          /><span>{{
            page.display('我已完成账号状态和安全检查，并确认重新启用不会造成权限或配送业务风险。')
          }}</span></label
        >
      </div>
      <footer class="dialog-actions three-buttons">
        <button
          type="button"
          class="button"
          data-close=""
          @click="page.act('取消', undefined, '确认重新启用普通用户账号？')"
          :aria-disabled="!page.isAvailable('取消')"
          :title="page.actionTitle('取消')"
        >
          {{ page.display('取消') }}</button
        ><button
          type="button"
          class="button"
          @click="page.act('查看用户详情', undefined, '确认重新启用普通用户账号？')"
          :aria-disabled="!page.isAvailable('查看用户详情')"
          :title="page.actionTitle('查看用户详情')"
        >
          {{ page.display('查看用户详情') }}</button
        ><button
          type="button"
          class="button disabled-gray"
          @click="page.act('确认启用', undefined, '确认重新启用普通用户账号？')"
          :aria-disabled="!page.isAvailable('确认启用')"
          :title="page.actionTitle('确认启用')"
        >
          {{ page.display('确认启用') }}
        </button>
      </footer>
      <div class="enable-rules">
        <p>
          <b>{{ page.display('重新启用规则：') }}</b
          ><span>{{
            page.display(
              '不会创建新账号；用户编号和角色保持不变；个人资料、历史订单、常用收货节点保持不变；需要保留所有限制（曾经存在安全风险限制单独重置）；启用操作写入系统日志；用户会收到账号恢复通知。',
            )
          }}</span>
        </p>
        <p>
          <b>{{ page.display('管理员权限限制：') }}</b
          ><span
            >{{ page.display('可修改账号状态、重新启用账号、填写说明、决定是否通知、查看审计记录；')
            }}<br />{{
              page.display(
                '不可查看或修改密码、修改历史订单、删除停用记录、将用户改为管理员、授予调度运营权限、创建 Mission、控制无人机或绕过安全风险限制。',
              )
            }}</span
          >
        </p>
      </div>
    </section></PrototypeDialog
  >
</template>
