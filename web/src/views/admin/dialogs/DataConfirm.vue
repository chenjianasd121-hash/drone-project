<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('data-confirm')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="17949b2f8c"
    body-class="data data-confirm"
    outer-class=""
    width="553"
    ><section
      class="prototype-dialog settings-dialog data-confirm-dialog"
      aria-labelledby="dialog-title"
      style="--dw: 553; --dh: 775; --dx: 0.5; --dy: 30.5"
    >
      <button
        type="button"
        class="button close"
        data-close=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '确认保存日志与数据设置？')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img class="icon" src="/assets/3de114cb06be9678.svg" alt="" aria-hidden="true" />
      </button>
      <header class="confirm-heading">
        <img class="icon" src="/assets/2741c1804fb4896f.svg" alt="" aria-hidden="true" />
        <div>
          <h2 id="dialog-title">{{ page.display('确认保存日志与数据设置？') }}</h2>
          <p>{{ page.display('配置变更会影响调试日志保留、自动备份数量和导出文件有效期。') }}</p>
        </div>
      </header>
      <div class="changes-count">
        {{ page.display('3项配置变更 ') }}<span class="tag amber">{{ page.display('风险等级：中等') }}</span>
      </div>
      <div class="dialog-grid dc-row1">
        <section class="card">
          <h3>{{ page.display('本次变更内容') }}</h3>
          <div
            class="table-scroll changes-table"
            tabindex="0"
            role="region"
            aria-label="配置项表格，窄屏可横向滚动"
          >
            <el-table
              class="prototype-table"
              :data="page.tables.value[0] || []"
              row-key="id"
              empty-text="暂无符合条件的记录"
              :row-class-name="page.rowClass"
              ><el-table-column label="配置项" min-width="85"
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
              ><el-table-column label="影响范围" min-width="85"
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
        <section class="card green">
          <h3>{{ page.display('核心审计数据保护正常') }}</h3>
          <div class="check-list two-columns">
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('账号与权限变更日志永久保留')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('系统配置变更日志永久保留')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('Mission 事件日志 365 天')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('异常处置记录 365 天')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('安全审计日志 365 天')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('管理员操作日志禁止直接删除')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('配送安全检查记录禁止直接删除')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('历史订单关联索引保持完整')
              }}</span>
            </p>
          </div>
        </section>
      </div>
      <div class="dialog-grid dc-row2">
        <section class="card orange">
          <h3>
            <img class="icon" src="/assets/e4101c6ac543a6b9.svg" alt="" aria-hidden="true" />{{
              page.display('调试日志清理影响')
            }}
          </h3>
          <p>{{ page.display('保存后，超过15天且符合清理条件的调试日志将在下一次自动清理任务中处理。') }}</p>
          <ul class="bullets two-columns">
            <li>{{ page.display('不会立即删除数据') }}</li>
            <li>{{ page.display('不会清理 Mission 事件日志') }}</li>
            <li>{{ page.display('不会清理异常处置记录') }}</li>
            <li>{{ page.display('不会清理账号与权限审计') }}</li>
            <li>{{ page.display('不会清理系统配置变更日志') }}</li>
            <li>{{ page.display('不会影响正在执行的任务') }}</li>
          </ul>
        </section>
        <section class="card blue">
          <h3>
            <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" />{{
              page.display('导出文件有效期变更')
            }}
          </h3>
          <p>
            {{ page.display('保存后新生成的导出文件将在 ') }}<b>{{ page.display('12 小时') }}</b
            >{{ page.display('后自动失效并进入清理流程。') }}
          </p>
          <ul class="bullets two-columns">
            <li>{{ page.display('已生成文件保留原有效期') }}</li>
            <li>{{ page.display('新生成文件使用 12 小时有效期') }}</li>
            <li>{{ page.display('最大下载次数保持 3 次') }}</li>
            <li>{{ page.display('敏感字段脱敏保持开启') }}</li>
            <li>{{ page.display('下载操作日志保持开启') }}</li>
            <li>{{ page.display('安全日志导出仍需要重新验证身份') }}</li>
          </ul>
        </section>
      </div>
      <div class="dialog-grid dc-row3">
        <section class="card border-top">
          <h3>
            {{ page.display('备份存储影响评估 ') }}<small>{{ page.display('（演示估算）') }}</small>
          </h3>
          <div class="two-columns storage-estimate">
            <dl>
              <div class="kv">
                <dt>{{ page.display('当前单份备份大小约：') }}</dt>
                <dd>{{ page.display('346MB') }}</dd>
              </div>
              <div class="kv">
                <dt>{{ page.display('原保留数量：') }}</dt>
                <dd>{{ page.display('7 份') }}</dd>
              </div>
              <div class="kv">
                <dt>{{ page.display('新保留数量：') }}</dt>
                <dd>{{ page.display('14 份') }}</dd>
              </div>
              <div class="kv">
                <dt>{{ page.display('预计新增占用约：') }}</dt>
                <dd>{{ page.display('2.4GB') }}</dd>
              </div>
            </dl>
            <dl>
              <div class="kv">
                <dt>{{ page.display('当前剩余空间：') }}</dt>
                <dd>{{ page.display('40.64GB') }}</dd>
              </div>
              <div class="kv">
                <dt>{{ page.display('配置后预计使用率：') }}</dt>
                <dd>{{ page.display('24%') }}</dd>
              </div>
              <p>{{ page.display('评估结果') }}</p>
              <span class="tag green">{{ page.display('存储空间充足') }}</span>
            </dl>
          </div>
        </section>
        <section class="card">
          <h3>{{ page.display('生效方式') }}</h3>
          <div class="radio-stack">
            <label class="choice"
              ><PrototypeControl
                v-model="page.form['radio-effective']"
                mode="radio"
                data-field="radio-effective"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="保存后立即对新任务生效"
                class=""
                option-value="保存后立即对新任务生效"
              /><span>{{ page.display('保存后立即对新任务生效') }}</span></label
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
            {{ page.display('已完成的备份、已创建的导出文件和正在运行的归档任务不会被强制中断。') }}
          </p>
        </section>
        <section class="card">
          <h3>
            {{ page.display('已有数据处理 ') }}<small>{{ page.display('（只读）') }}</small>
          </h3>
          <div class="check-list two-columns">
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('现有备份文件完整保留')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('正在执行的备份不中断')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('已生成导出文件保留原有效期')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('执行中的归档任务继续执行')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('超过 15 天的调试日志下次清理时处理')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('核心审计日志不受影响')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('执行中 Mission 数据不受影响')
              }}</span>
            </p>
          </div>
        </section>
      </div>
      <div class="dialog-grid dc-row4">
        <section class="card">
          <h3>
            {{ page.display('变更原因 ') }}<small>{{ page.display('（必填）') }}</small>
          </h3>
          <div class="textarea-wrap">
            <PrototypeControl
              id="data-reason"
              maxlength="300"
              aria-label="变更原因"
              data-count=""
              v-model="page.form['f2']"
              mode="textarea"
              data-field="f2"
              :disabled="false || page.busy.value"
              class="prototype-textarea"
            /><span class="character-count" data-for="data-reason">{{ page.display('42 / 300') }}</span>
          </div>
        </section>
        <section class="card borderless">
          <h3>{{ page.display('备份确认') }}</h3>
          <label class="choice"
            ><PrototypeControl
              v-model="page.form['f3']"
              mode="checkbox"
              data-field="f3"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="保存配置前创建当前系统配置快照"
              class=""
            /><span>{{ page.display('保存配置前创建当前系统配置快照') }}</span></label
          >
          <p>
            {{ page.display('快照内容：日志保留策略；自动归档配置；备份策略；导出安全规则；隐私脱敏配置。') }}
          </p>
          <p>{{ page.display('配置快照只用于恢复系统设置，不包含用户明文密码、验证码、Token 或密钥。') }}</p>
        </section>
        <section class="card">
          <h3>{{ page.display('管理员身份验证') }}</h3>
          <label class="mini-label" for="admin-password">{{ page.display('当前管理员密码') }}</label>
          <div class="password-input">
            <PrototypeControl
              id="admin-password"
              placeholder="请输入当前登录密码"
              autocomplete="off"
              v-model="page.form['f4']"
              mode="password"
              data-field="f4"
              :disabled="false || page.busy.value"
              aria-label="请输入当前登录密码"
              class="prototype-input"
            /><img class="icon" src="/assets/9847ed0e39ff2fbd.svg" alt="" aria-hidden="true" />
          </div>
          <label class="mini-label" for="captcha-input">{{ page.display('图形验证码') }}</label>
          <div class="captcha-row">
            <PrototypeControl
              id="captcha-input"
              placeholder="请输入图形验证码"
              autocomplete="off"
              v-model="page.form['f5']"
              mode="text"
              data-field="f5"
              :disabled="false || page.busy.value"
              aria-label="请输入图形验证码"
              class="prototype-input"
            /><span class="captcha"
              ><i>{{ page.display('7') }}</i
              ><b>{{ page.display('K') }}</b
              ><em>{{ page.display('9') }}</em
              ><strong>{{ page.display('P') }}</strong></span
            ><button
              type="button"
              class="button text-link"
              @click="page.act('换一张', undefined, '管理员身份验证')"
              :aria-disabled="!page.isAvailable('换一张')"
              :title="page.actionTitle('换一张')"
            >
              {{ page.display('换一张') }}
            </button>
          </div>
        </section>
      </div>
      <div class="dialog-grid dc-row5">
        <section class="card">
          <h3>{{ page.display('通知范围') }}</h3>
          <label class="choice"
            ><PrototypeControl
              v-model="page.form['f6']"
              mode="checkbox"
              data-field="f6"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="向系统管理员发送数据策略变更通知"
              class=""
            /><span>{{ page.display('向系统管理员发送数据策略变更通知') }}</span></label
          ><label class="choice"
            ><PrototypeControl
              v-model="page.form['f7']"
              mode="checkbox"
              data-field="f7"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="记录系统配置变更日志"
              class=""
            /><span>{{ page.display('记录系统配置变更日志') }}</span></label
          ><label class="choice"
            ><PrototypeControl
              v-model="page.form['f8']"
              mode="checkbox"
              data-field="f8"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="通知调度运营人员"
              class=""
            /><span>{{ page.display('通知调度运营人员') }}</span></label
          >
          <p class="checked">
            <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
              page.display('本次变更不影响日常任务调度，无需向调度运营人员发送后台配置详情。')
            }}</span>
          </p>
        </section>
        <div>
          <div class="note orange">
            <img class="icon" src="/assets/a5d2dc4cde8b1777.svg" alt="" aria-hidden="true" />
            <div>
              <h3>{{ page.display('保存配置不会立即删除核心数据') }}</h3>
              <p>
                {{
                  page.display(
                    '本次操作仅更新后续保留、备份和导出策略，不会清空数据库、删除订单或停止 Mission 事件中正在执行的任务。',
                  )
                }}
              </p>
            </div>
          </div>
          <div class="acknowledgement">
            <label class="choice"
              ><PrototypeControl
                v-model="page.form['f9']"
                mode="checkbox"
                data-field="f9"
                type="checkbox"
                :disabled="false || page.busy.value"
                aria-label="我已核对配置变更、数据影响、存储空间和生效方式，并确认核心审计数据保持完整。"
                class=""
              /><span>{{
                page.display('我已核对配置变更、数据影响、存储空间和生效方式，并确认核心审计数据保持完整。')
              }}</span></label
            >
          </div>
        </div>
      </div>
      <footer class="dialog-actions">
        <button
          type="button"
          class="button"
          data-close=""
          @click="page.act('取消', undefined, '确认保存日志与数据设置？')"
          :aria-disabled="!page.isAvailable('取消')"
          :title="page.actionTitle('取消')"
        >
          {{ page.display('取消') }}</button
        ><button
          type="button"
          class="button"
          data-close=""
          @click="page.act('返回修改', undefined, '确认保存日志与数据设置？')"
          :aria-disabled="!page.isAvailable('返回修改')"
          :title="page.actionTitle('返回修改')"
        >
          {{ page.display('返回修改') }}</button
        ><button
          type="button"
          class="button disabled-save"
          @click="page.act('确认保存', undefined, '确认保存日志与数据设置？')"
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
