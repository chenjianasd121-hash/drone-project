<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('security-confirm')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="4b36146972"
    body-class="dialog-page confirm-page security-page"
    outer-class="modal-layer confirm-layer"
    width="760"
    ><section class="prototype-dialog settings-dialog confirm-dialog" aria-labelledby="confirm-title">
      <header class="confirm-heading">
        <img src="/assets/a5d2dc4cde8b1777.svg" class="" alt="" />
        <div>
          <h2 id="confirm-title">{{ page.display('确认保存账号安全设置？') }}</h2>
          <p>{{ page.display('安全策略变更可能影响普通用户、调度运营人员和系统管理员的登录会话。') }}</p>
        </div>
        <button
          type="button"
          class="button dialog-close"
          aria-label="关闭"
          @click="page.act('关闭', undefined, '确认保存账号安全设置？')"
          :aria-disabled="!page.isAvailable('关闭')"
          :title="page.actionTitle('关闭')"
        >
          <img src="/assets/3de114cb06be9678.svg" class="" alt="" />
        </button>
      </header>
      <div class="change-count">
        <strong>{{ page.display('3 项安全配置变更') }}</strong
        ><span class="tag amber">{{ page.display('中等风险') }}</span>
      </div>
      <div class="confirm-main-grid">
        <section class="panel change-panel">
          <div class="panel-title">
            <h2>{{ page.display('本次变更内容') }}</h2>
          </div>
          <div
            class="table-scroll"
            tabindex="0"
            aria-label="安全配置、原配置、新配置、影响角色表格，可横向滚动"
          >
            <el-table
              class="change-table prototype-table"
              :data="page.tables.value[0] || []"
              row-key="id"
              empty-text="暂无符合条件的记录"
              :row-class-name="page.rowClass"
              ><el-table-column label="安全配置" min-width="85"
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
                      <span class="orange-text">{{ row.values[2] }}</span>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <span class="orange-text">{{ row.values[2] }}</span>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <span class="orange-text">{{ row.values[2] }}</span>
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
        <section class="panel core-validation tinted-green">
          <div class="panel-title">
            <h2>
              <span class="good-item"
                ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                  page.display('核心安全校验通过')
                }}</span></span
              >
            </h2>
          </div>
          <div class="core-check-list">
            <span class="good-item"
              ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                page.display('管理员会话有效期仍为 4 小时')
              }}</span></span
            ><span class="good-item"
              ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                page.display('管理员最大在线设备数仍为 1')
              }}</span></span
            ><span class="good-item"
              ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                page.display('管理员强制图形验证码保持开启')
              }}</span></span
            ><span class="good-item"
              ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                page.display('连续登录失败保护保持开启')
              }}</span></span
            ><span class="good-item"
              ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                page.display('敏感操作二次确认保持开启')
              }}</span></span
            ><span class="good-item"
              ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                page.display('角色访问隔离规则未发生变化')
              }}</span></span
            ><span class="good-item"
              ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                page.display('管理员核心审计权限保持开启')
              }}</span></span
            ><span class="good-item"
              ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                page.display('安全日志仍不可直接删除')
              }}</span></span
            >
          </div>
        </section>
        <section class="panel impact-panel tinted-orange">
          <div class="panel-title">
            <h2>
              <span class="good-item"
                ><img src="/assets/a36ffbb823952094.svg" class="" alt="" /><span>{{
                  page.display('变更影响说明')
                }}</span></span
              >
            </h2>
            <span class="tag amber">{{ page.display('中等') }}</span>
          </div>
          <ul class="impact-list">
            <li>
              <strong>{{ page.display('普通用户：') }}</strong
              >{{ page.display('无操作自动退出时间延长至 60 分钟，使用便利性提高，') }}<br />{{
                page.display('但公共设备上的会话暴露时间增加。')
              }}
            </li>
            <li>
              <strong>{{ page.display('调度运营：') }}</strong
              >{{ page.display('会话有效期缩短至 6 小时，长时间运营过程可能需要重新登录。') }}
            </li>
            <li>
              <strong>{{ page.display('系统管理员：') }}</strong
              >{{ page.display('密码到期提醒提前至 14 天，不改变密码实际有效期。') }}
            </li>
          </ul>
        </section>
        <section class="panel existing-sessions">
          <div class="panel-title">
            <h2>{{ page.display('现有登录会话') }}</h2>
          </div>
          <div class="session-radio">
            <span class="radio-label"
              ><PrototypeControl
                class=""
                v-model="page.form['f0']"
                mode="radio"
                data-field="f0"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="仅对新登录会话生效"
                option-value="仅对新登录会话生效"
              />{{ page.display('仅对新登录会话生效') }}</span
            ><span class="radio-label"
              ><PrototypeControl
                class=""
                v-model="page.form['f1']"
                mode="radio"
                data-field="f1"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="保存后更新现有会话策略"
                option-value="保存后更新现有会话策略"
              />{{ page.display('保存后更新现有会话策略') }}</span
            >
          </div>
          <p class="muted">
            {{ page.display('当前已经登录账号保留原会话有效期，用户下次登录后使用新策略。') }}
          </p>
        </section>
      </div>
      <div class="confirm-reason-grid">
        <section class="panel mission-note tinted-blue">
          <div class="panel-title">
            <h2>
              <span class="good-item"
                ><img src="/assets/1875d6924bff4f67.svg" class="" alt="" /><span>{{
                  page.display('任务运行不受直接影响')
                }}</span></span
              >
            </h2>
          </div>
          <p>
            {{
              page.display(
                '会话过期只停止页面继续操作和敏感接口访问，不会自动中止正在执行的 Mission，也不会向无人机发送返航、降落或电机控制指令。',
              )
            }}
          </p>
        </section>
        <section class="panel reason-panel">
          <div class="panel-title">
            <h2>{{ page.display('变更原因（必填）') }}</h2>
          </div>
          <div class="reason-field">
            <PrototypeControl
              aria-label="变更原因"
              v-model="page.form['f2']"
              mode="textarea"
              data-field="f2"
              :disabled="false || page.busy.value"
              class="prototype-textarea"
            /><span>{{ page.display('42 / 300') }}</span>
          </div>
        </section>
      </div>
      <div class="confirm-bottom-grid">
        <section class="panel admin-verification">
          <div class="panel-title">
            <h2>{{ page.display('管理员身份验证') }}</h2>
          </div>
          <label class="form-field"
            ><span>{{ page.display('当前管理员密码') }}</span
            ><PrototypeControl
              class="field prototype-input"
              placeholder="请输入当前登录密码"
              v-model="page.form['f3']"
              mode="password"
              data-field="f3"
              :disabled="false || page.busy.value"
              aria-label="请输入当前登录密码" /></label
          ><label class="form-field captcha-label"
            ><span>{{ page.display('图形验证码') }}</span
            ><span class="captcha-entry"
              ><PrototypeControl
                class="field prototype-input"
                placeholder="请输入图形验证码"
                v-model="page.form['f4']"
                mode="text"
                data-field="f4"
                :disabled="false || page.busy.value"
                aria-label="请输入图形验证码"
              /><img src="/assets/847078c5406ecdc4.svg" class="" alt="验证码 7K9P" /><button
                type="button"
                class="button text-button"
                @click="page.act('换一张', undefined, '管理员身份验证')"
                :aria-disabled="!page.isAvailable('换一张')"
                :title="page.actionTitle('换一张')"
              >
                {{ page.display('换一张') }}
              </button></span
            ></label
          >
        </section>
        <section class="panel notification-scope">
          <div class="panel-title">
            <h2>{{ page.display('通知范围') }}</h2>
          </div>
          <div class="notify-checks">
            <span class="check-label"
              ><PrototypeControl
                class=""
                aria-label="通知调度运营人员会话策略已调整"
                v-model="page.form['f5']"
                mode="checkbox"
                data-field="f5"
                type="checkbox"
                :disabled="false || page.busy.value"
              /><span>{{ page.display('通知调度运营人员会话策略已调整') }}</span></span
            ><span class="check-label"
              ><PrototypeControl
                class=""
                aria-label="向系统管理员发送安全配置变更通知"
                v-model="page.form['f6']"
                mode="checkbox"
                data-field="f6"
                type="checkbox"
                :disabled="false || page.busy.value"
              /><span>{{ page.display('向系统管理员发送安全配置变更通知') }}</span></span
            ><span class="check-label"
              ><PrototypeControl
                class=""
                aria-label="向全部普通用户发送系统公告"
                v-model="page.form['f7']"
                mode="checkbox"
                data-field="f7"
                type="checkbox"
                :disabled="false || page.busy.value"
              /><span>{{ page.display('向全部普通用户发送系统公告') }}</span></span
            >
          </div>
          <p>
            {{ page.display('普通用户将在下次登录或会话即将过期时看到对应提示，无需发送后台配置详情。') }}
          </p>
        </section>
        <section class="panel audit-preview">
          <div class="panel-title">
            <h2>
              {{ page.display('审计记录 ') }}<span>{{ page.display('（保存后自动记录）') }}</span>
            </h2>
          </div>
          <div class="kv-list">
            <div class="kv-row">
              <span>{{ page.display('操作人：') }}</span
              ><span>{{ page.display('系统管理员') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('管理员账号：') }}</span
              ><span>{{ page.display('ADMIN-01') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('操作时间：') }}</span
              ><span>{{ page.display('2026-09-06 15:18:26') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('来源 IP：') }}</span
              ><span>{{ page.display('10.10.2.35') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('变更日志：') }}</span
              ><span>{{ page.display('保存后自动记录') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('配置版本：') }}</span
              ><span>{{ page.display('保存后生成新版本') }}</span>
            </div>
          </div>
        </section>
      </div>
      <div class="acknowledgement">
        <span class="check-label"
          ><PrototypeControl
            class=""
            aria-label="我已核对安全策略变更、风险影响和会话生效方式，并确认本次修改符合平台账号安全要求。"
            v-model="page.form['f8']"
            mode="checkbox"
            data-field="f8"
            type="checkbox"
            :disabled="false || page.busy.value"
          /><span>{{
            page.display('我已核对安全策略变更、风险影响和会话生效方式，并确认本次修改符合平台账号安全要求。')
          }}</span></span
        >
      </div>
      <div class="dialog-actions">
        <button
          type="button"
          class="button"
          @click="page.act('取消', undefined, '确认保存账号安全设置？')"
          :aria-disabled="!page.isAvailable('取消')"
          :title="page.actionTitle('取消')"
        >
          {{ page.display('取消') }}</button
        ><button
          type="button"
          class="button blue-text"
          @click="page.act('返回修改', undefined, '确认保存账号安全设置？')"
          :aria-disabled="!page.isAvailable('返回修改')"
          :title="page.actionTitle('返回修改')"
        >
          {{ page.display('返回修改') }}</button
        ><button
          type="button"
          class="button disabled"
          @click="page.act('确认保存', undefined, '确认保存账号安全设置？')"
          :aria-disabled="!page.isAvailable('确认保存')"
          :title="page.actionTitle('确认保存')"
          :disabled="page.busy.value"
        >
          {{ page.display('确认保存') }}
        </button>
      </div>
    </section></PrototypeDialog
  >
</template>
