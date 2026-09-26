<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('user-disable')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="a73a3f90e6"
    body-class="dialog-page disable-confirm"
    outer-class=""
    width="522"
    ><section
      class="prototype-dialog user-dialog disable-confirm-dialog"
      aria-labelledby="dialog-title"
      style="--dw: 522; --dh: 834; --dx: 7; --dy: 4"
    >
      <button
        type="button"
        class="dialog-close"
        data-close=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '确认停用普通用户账号？')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img src="/assets/ff29b70f0a037d6f.svg" alt="" aria-hidden="true" class="icon" />
      </button>
      <header class="dialog-heading warning-heading">
        <img src="/assets/16aa15551a437598.svg" alt="" aria-hidden="true" class="icon" />
        <div>
          <h2 id="dialog-title">{{ page.display('确认停用普通用户账号？') }}</h2>
          <p>{{ page.display('账号停用后，用户将无法登录和创建新的配送订单。') }}</p>
        </div>
      </header>
      <dl class="surface user-summary three-col">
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
        <div class="kv">
          <dt>{{ page.display('当前状态：') }}</dt>
          <dd>
            <span class="tag normal">{{ page.display('正常') }}</span>
          </dd>
        </div>
        <div class="kv">
          <dt>{{ page.display('待确认订单：') }}</dt>
          <dd>{{ page.display('0') }}</dd>
        </div>
        <div class="kv">
          <dt>{{ page.display('配送中订单：') }}</dt>
          <dd>{{ page.display('0') }}</dd>
        </div>
        <div class="kv span-two">
          <dt>{{ page.display('最近登录：') }}</dt>
          <dd>{{ page.display('2026-09-06 09:28:16') }}</dd>
        </div>
      </dl>
      <div class="disable-explain">
        <section class="surface impact-card">
          <h3>
            <img src="/assets/1a711853718f314c.svg" alt="" aria-hidden="true" class="icon" />{{
              page.display('停用影响')
            }}
          </h3>
          <ul>
            <li>{{ page.display('用户将无法登录普通用户端；') }}</li>
            <li>{{ page.display('用户不能创建新的配送订单；') }}</li>
            <li>{{ page.display('用户不能查看完整的个人订单详情；') }}</li>
            <li>{{ page.display('用户的历史订单和操作记录仍然保留；') }}</li>
            <li>{{ page.display('用户的常用收货节点和通知设置不会被删除；') }}</li>
            <li>{{ page.display('账号可以由管理员重新启用；') }}</li>
            <li>{{ page.display('本次操作将记录至系统日志。') }}</li>
          </ul>
        </section>
        <section class="surface status-check-card">
          <h3>
            <img src="/assets/e13e1fb4cee615d5.svg" alt="" aria-hidden="true" class="icon" />{{
              page.display('账号状态检查')
            }}
          </h3>
          <div class="business-checks">
            <p>
              <span>{{ page.display('待确认订单： 0') }}</span
              ><strong>{{ page.display('无进行中业务') }}</strong>
            </p>
            <p>
              <span>{{ page.display('配送中订单： 0') }}</span
              ><strong>{{ page.display('无进行中业务') }}</strong>
            </p>
            <p>
              <span>{{ page.display('未完成取消申请： 0') }}</span
              ><strong>{{ page.display('无进行中业务') }}</strong>
            </p>
            <p>
              <span>{{ page.display('账号异常记录： 0') }}</span
              ><strong>{{ page.display('无进行中业务') }}</strong>
            </p>
          </div>
          <p class="check-summary">{{ page.display('当前账号没有进行中的配送任务，可以执行停用。') }}</p>
        </section>
      </div>
      <div class="disable-settings">
        <section class="surface">
          <label for="disable-reason" class="field-label"
            >{{ page.display('停用原因 ') }}<em>{{ page.display('*') }}</em></label
          >
          <div class="select-field">
            <PrototypeControl
              id="disable-reason"
              aria-label="停用原因"
              v-model="page.form['f0']"
              mode="select"
              data-field="f0"
              :disabled="false || page.busy.value"
              class="prototype-select"
              :options="['请选择停用原因', '用户主动申请停用', '其他原因']"
            /><img src="/assets/3e3dd2583ae9113e.svg" alt="" aria-hidden="true" class="icon" />
          </div>
          <label class="field-label supplemental-label" for="disable-note">{{
            page.display('补充说明')
          }}</label>
          <div class="textarea-wrap">
            <PrototypeControl
              id="disable-note"
              maxlength="200"
              placeholder="请填写具体情况和处理依据……"
              data-count=""
              v-model="page.form['f1']"
              mode="textarea"
              data-field="f1"
              :disabled="false || page.busy.value"
              aria-label="请填写具体情况和处理依据……"
              class="prototype-textarea"
            /><span class="character-count" data-for="disable-note">{{ page.display('0 / 200') }}</span>
          </div>
          <p class="hint">{{ page.display('如果选择“其他原因”，补充说明必须填写。') }}</p>
        </section>
        <section class="surface">
          <h3>
            {{ page.display('停用期限 ') }}<em>{{ page.display('*') }}</em>
          </h3>
          <div class="radio-stack">
            <label class="choice"
              ><PrototypeControl
                v-model="page.form['radio-duration']"
                mode="radio"
                data-field="radio-duration"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="停用至管理员手动恢复"
                class=""
                option-value="manual"
              /><span>{{ page.display('停用至管理员手动恢复') }}</span></label
            ><label class="choice"
              ><PrototypeControl
                v-model="page.form['radio-duration']"
                mode="radio"
                data-field="radio-duration"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="指定恢复日期"
                class=""
                option-value="date"
              /><span>{{ page.display('指定恢复日期') }}</span></label
            ><label class="choice"
              ><PrototypeControl
                v-model="page.form['radio-duration']"
                mode="radio"
                data-field="radio-duration"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="本次停用但保留数据"
                class=""
                option-value="preserve"
              /><span>{{ page.display('本次停用但保留数据') }}</span></label
            >
          </div>
          <label class="field-label" for="restore-date">{{ page.display('恢复日期') }}</label>
          <div class="date-field">
            <PrototypeControl
              id="restore-date"
              placeholder="请选择日期"
              aria-label="恢复日期"
              v-model="page.form['f5']"
              mode="text"
              data-field="f5"
              :disabled="true || page.busy.value"
              class="prototype-input"
            /><img src="/assets/4aabc4a722473cf2.svg" alt="" aria-hidden="true" class="icon" />
          </div>
        </section>
      </div>
      <section class="surface disable-notice">
        <div class="notice-title">
          <label class="choice"
            ><PrototypeControl
              v-model="page.form['f6']"
              mode="checkbox"
              data-field="f6"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="向用户发送账号停用通知"
              class=""
            /><span>{{ page.display('向用户发送账号停用通知') }}</span></label
          ><span>{{ page.display('通知方式： 站内消息 ＋ 短信') }}</span>
        </div>
        <dl>
          <div class="kv">
            <dt>{{ page.display('通知内容摘要：') }}</dt>
            <dd>
              {{ page.display('您的云翼乡递账号已被暂停使用。如有疑问，请通过帮助与反馈联系平台服务人员。') }}
            </dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('接收手机号：') }}</dt>
            <dd>{{ page.display('138****6688') }}</dd>
          </div>
        </dl>
      </section>
      <div class="acknowledgement">
        <label class="choice"
          ><PrototypeControl
            data-ack=""
            v-model="page.form['f7']"
            mode="checkbox"
            data-field="f7"
            type="checkbox"
            :disabled="false || page.busy.value"
            aria-label="我已核对账号状态和停用影响，并确认本次操作不会影响正在执行的配送任务。"
            class=""
          /><span>{{
            page.display('我已核对账号状态和停用影响，并确认本次操作不会影响正在执行的配送任务。')
          }}</span></label
        >
      </div>
      <footer class="dialog-actions disable-actions">
        <button
          type="button"
          class="text-link"
          @click="page.act('查看用户详情', undefined, '确认停用普通用户账号？')"
          :aria-disabled="!page.isAvailable('查看用户详情')"
          :title="page.actionTitle('查看用户详情')"
        >
          {{ page.display('查看用户详情') }}
        </button>
        <div>
          <button
            type="button"
            class="button"
            data-close=""
            @click="page.act('取消', undefined, '确认停用普通用户账号？')"
            :aria-disabled="!page.isAvailable('取消')"
            :title="page.actionTitle('取消')"
          >
            {{ page.display('取消') }}</button
          ><button
            type="button"
            class="button primary disabled-warm"
            @click="page.act('确认停用', undefined, '确认停用普通用户账号？')"
            :aria-disabled="!page.isAvailable('确认停用')"
            :title="page.actionTitle('确认停用')"
            :disabled="page.busy.value"
          >
            {{ page.display('确认停用') }}
          </button>
        </div>
      </footer>
      <p class="tiny-rule">
        {{
          page.display(
            '“取消”关闭弹窗不改变账号状态；“查看用户详情”打开账号详情；“确认停用”在原因填写完整并勾选确认后执行停用。',
          )
        }}
      </p>
    </section></PrototypeDialog
  >
</template>
