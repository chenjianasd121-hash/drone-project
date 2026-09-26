<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('notifications-confirm')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="17949b2f8c"
    body-class="notify notify-confirm"
    outer-class=""
    width="483"
    ><section
      class="prototype-dialog settings-dialog notify-confirm-dialog"
      aria-labelledby="dialog-title"
      style="--dw: 483; --dh: 782; --dx: -0.5; --dy: 8"
    >
      <button
        type="button"
        class="button close"
        data-close=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '确认保存通知设置？')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img class="icon" src="/assets/3de114cb06be9678.svg" alt="" aria-hidden="true" />
      </button>
      <header class="confirm-heading">
        <img class="icon" src="/assets/4071070267b8a645.svg" alt="" aria-hidden="true" />
        <div>
          <h2 id="dialog-title">{{ page.display('确认保存通知设置？') }}</h2>
          <p>{{ page.display('通知规则变更会影响用户、调度运营人员和系统管理员接收消息的方式。') }}</p>
          <span class="tag orange">{{ page.display('3项配置变更') }}</span>
        </div>
      </header>
      <section class="notice-change-block">
        <h3>{{ page.display('本次变更内容') }}</h3>
        <div
          class="table-scroll notice-changes-table"
          tabindex="0"
          role="region"
          aria-label="通知规则表格，窄屏可横向滚动"
        >
          <el-table
            class="prototype-table"
            :data="page.tables.value[0] || []"
            row-key="id"
            empty-text="暂无符合条件的记录"
            :row-class-name="page.rowClass"
            ><el-table-column label="通知规则" min-width="85"
              ><template #default="{ row }"
                ><template v-if="row.variant === 0"
                  ><div class="prototype-cell">{{ row.values[0] }}</div></template
                ><template v-if="row.variant === 1"
                  ><div class="prototype-cell">{{ row.values[0] }}</div></template
                ><template v-if="row.variant === 2"
                  ><div class="prototype-cell">{{ row.values[0] }}</div></template
                ></template
              ></el-table-column
            ><el-table-column label="原配置" min-width="85"
              ><template #default="{ row }"
                ><template v-if="row.variant === 0"
                  ><div class="prototype-cell">{{ row.values[1] }}</div></template
                ><template v-if="row.variant === 1"
                  ><div class="prototype-cell">{{ row.values[1] }}</div></template
                ><template v-if="row.variant === 2"
                  ><div class="prototype-cell">{{ row.values[1] }}</div></template
                ></template
              ></el-table-column
            ><el-table-column label="新配置" min-width="85"
              ><template #default="{ row }"
                ><template v-if="row.variant === 0"
                  ><div class="prototype-cell">
                    <span class="warm">{{ row.values[2] }}</span>
                  </div></template
                ><template v-if="row.variant === 1"
                  ><div class="prototype-cell">
                    <span class="warm">{{ row.values[2] }}</span>
                  </div></template
                ><template v-if="row.variant === 2"
                  ><div class="prototype-cell">
                    <span class="warm">{{ row.values[2] }}</span>
                  </div></template
                ></template
              ></el-table-column
            ><el-table-column label="影响角色" min-width="85"
              ><template #default="{ row }"
                ><template v-if="row.variant === 0"
                  ><div class="prototype-cell">{{ row.values[3] }}</div></template
                ><template v-if="row.variant === 1"
                  ><div class="prototype-cell">{{ row.values[3] }}</div></template
                ><template v-if="row.variant === 2"
                  ><div class="prototype-cell">{{ row.values[3] }}</div></template
                ></template
              ></el-table-column
            ></el-table
          >
        </div>
      </section>
      <div class="dialog-grid n-row2">
        <section class="card green">
          <h3>{{ page.display('配置校验通过') }}</h3>
          <div class="check-list">
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('站内通知服务保持开启')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('账号安全通知保持开启且锁定')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('高优先级告警仍不受免打扰限制')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('未处理异常通知不可删除')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('通知操作仍会写入系统日志')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('不存在全部通知渠道关闭的角色')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('短信发送上限配置有效')
              }}</span>
            </p>
          </div>
        </section>
        <section class="card blue">
          <h3>{{ page.display('变更影响') }}</h3>
          <div class="check-list">
            <p class="checked">
              <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" /><span
                ><b>{{ page.display('普通用户：') }}</b
                >{{ page.display('“订单接近收货节点时，将同时收到站内消息和短信提醒。”') }}</span
              >
            </p>
            <p class="checked">
              <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" /><span
                ><b>{{ page.display('调度运营：') }}</b
                >{{ page.display('“待调度订单超过10分钟后会触发升级提醒。”') }}</span
              >
            </p>
            <p class="checked">
              <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" /><span
                ><b>{{ page.display('系统管理员：') }}</b
                >{{ page.display('“Agent离线持续2分钟后会收到高优先级告警。”') }}</span
              >
            </p>
            <p class="checked">
              <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" /><span
                ><b>{{ page.display('系统服务：') }}</b
                >{{ page.display('“不会改变订单、Mission、设备或Agent的业务状态。”') }}</span
              >
            </p>
          </div>
        </section>
      </div>
      <div class="dialog-grid n-row3">
        <section class="card borderless">
          <h3>{{ page.display('生效方式') }}</h3>
          <div class="radio-stack">
            <label class="choice"
              ><PrototypeControl
                v-model="page.form['radio-effective']"
                mode="radio"
                data-field="radio-effective"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="保存后立即生效"
                class=""
                option-value="保存后立即生效"
              /><span>{{ page.display('保存后立即生效') }}</span></label
            ><label class="choice"
              ><PrototypeControl
                v-model="page.form['radio-effective']"
                mode="radio"
                data-field="radio-effective"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="指定时间生效"
                class=""
                option-value="指定时间生效"
              /><span>{{ page.display('指定时间生效') }}</span></label
            >
          </div>
          <p class="secondary-copy">
            {{ page.display('配置保存后只影响后续触发的通知，已发送消息不会重新批量发送。') }}
          </p>
        </section>
        <section class="card borderless">
          <h3>{{ page.display('短信发送影响评估') }}</h3>
          <ul class="bullets">
            <li>{{ page.display('预计普通用户短信增加：每个配送订单最多增加1条') }}</li>
            <li>{{ page.display('预计高优先级告警变化：Agent掉线提醒更早发送') }}</li>
            <li>{{ page.display('单账号每日短信验证上限：10条') }}</li>
            <li>{{ page.display('高优先级安全通知：不受普通短信上限限制') }}</li>
            <li>
              {{ page.display('风险评估： ') }}<span class="tag green">{{ page.display('低') }}</span>
            </li>
          </ul>
        </section>
        <section class="card borderless">
          <h3>{{ page.display('重复与防骚扰检查') }}</h3>
          <div class="check-list">
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('相同订单同类事件短时间仅发送1次')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('同一Agent重复事件在2分钟内合并')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('异常恢复后停止重复提醒')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('已关闭用户不再重复提醒')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('普通通知受每日短信上限限制')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span>{{
                page.display('高优先级通知保留主动提升机制')
              }}</span>
            </p>
          </div>
        </section>
      </div>
      <div class="dialog-grid n-row4">
        <section class="card borderless">
          <h3>
            {{ page.display('变更原因 ') }}<em>{{ page.display('（必填）') }}</em>
          </h3>
          <div class="textarea-wrap">
            <PrototypeControl
              id="notice-reason"
              maxlength="300"
              aria-label="变更原因"
              data-count=""
              v-model="page.form['f2']"
              mode="textarea"
              data-field="f2"
              :disabled="false || page.busy.value"
              class="prototype-textarea"
            /><span class="character-count" data-for="notice-reason">{{ page.display('35 / 300') }}</span>
          </div>
        </section>
        <section class="card borderless">
          <h3>{{ page.display('通知测试选项') }}</h3>
          <label class="choice"
            ><PrototypeControl
              v-model="page.form['f3']"
              mode="checkbox"
              data-field="f3"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="保存后向当前管理员发送一条测试通知"
              class=""
            /><span>{{ page.display('保存后向当前管理员发送一条测试通知') }}</span></label
          >
          <p>{{ page.display('测试通知内容摘要：') }}</p>
          <div class="sample-message">
            {{ page.display('云翼乡递通知设置已更新。本消息用于验证站内通知服务。') }}
          </div>
          <p class="secondary-copy">{{ page.display('测试通知不会触发业务状态变化。') }}</p>
        </section>
        <section class="card borderless">
          <h3>{{ page.display('通知相关角色') }}</h3>
          <label class="choice"
            ><PrototypeControl
              v-model="page.form['f4']"
              mode="checkbox"
              data-field="f4"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="通知调度运营人员规则已更新"
              class=""
            /><span>{{ page.display('通知调度运营人员规则已更新') }}</span></label
          ><label class="choice"
            ><PrototypeControl
              v-model="page.form['f5']"
              mode="checkbox"
              data-field="f5"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="通知系统管理员规则已更新"
              class=""
            /><span>{{ page.display('通知系统管理员规则已更新') }}</span></label
          ><label class="choice"
            ><PrototypeControl
              v-model="page.form['f6']"
              mode="checkbox"
              data-field="f6"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="向普通用户发送配置变更公告"
              class=""
            /><span>{{ page.display('向普通用户发送配置变更公告') }}</span></label
          >
          <p class="secondary-copy">
            {{ page.display('普通用户会在订单事件发生时收到新通知，无需接收后台配置变更说明。') }}
          </p>
        </section>
      </div>
      <div class="note orange">
        <img class="icon" src="/assets/a5d2dc4cde8b1777.svg" alt="" aria-hidden="true" />
        <div>
          <h3>{{ page.display('通知配置不执行任何业务操作') }}</h3>
          <p>
            {{
              page.display(
                '保存通知设置只改变消息发送方式，不会创建订单、修改Mission、控制无人机、执行返航、降落或投件。',
              )
            }}
          </p>
        </div>
      </div>
      <div class="acknowledgement">
        <label class="choice"
          ><PrototypeControl
            v-model="page.form['f7']"
            mode="checkbox"
            data-field="f7"
            type="checkbox"
            :disabled="false || page.busy.value"
            aria-label="我已核对通知对象、发送渠道、升级时间和短信影响，并确认本次变更符合平台通知规则。"
            class=""
          /><span>{{
            page.display('我已核对通知对象、发送渠道、升级时间和短信影响，并确认本次变更符合平台通知规则。')
          }}</span></label
        >
      </div>
      <footer class="dialog-actions">
        <button
          type="button"
          class="button"
          data-close=""
          @click="page.act('取消', undefined, '确认保存通知设置？')"
          :aria-disabled="!page.isAvailable('取消')"
          :title="page.actionTitle('取消')"
        >
          {{ page.display('取消') }}</button
        ><button
          type="button"
          class="button"
          data-close=""
          @click="page.act('返回修改', undefined, '确认保存通知设置？')"
          :aria-disabled="!page.isAvailable('返回修改')"
          :title="page.actionTitle('返回修改')"
        >
          {{ page.display('返回修改') }}</button
        ><button
          type="button"
          class="button disabled-save"
          @click="page.act('确认保存', undefined, '确认保存通知设置？')"
          :aria-disabled="!page.isAvailable('确认保存')"
          :title="page.actionTitle('确认保存')"
          :disabled="page.busy.value"
        >
          {{ page.display('确认保存') }}
        </button>
      </footer>
    </section></PrototypeDialog
  >
</template>
