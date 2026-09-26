<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('delivery-confirm')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="17949b2f8c"
    body-class="delivery delivery-confirm"
    outer-class=""
    width="595"
    ><section
      class="prototype-dialog settings-dialog delivery-confirm-dialog"
      aria-labelledby="dialog-title"
      style="--dw: 595; --dh: 751; --dx: 1.5; --dy: 58.5"
    >
      <button
        type="button"
        class="button close"
        data-close=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '确认保存配送业务规则？')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img class="icon" src="/assets/3de114cb06be9678.svg" alt="" aria-hidden="true" />
      </button>
      <header class="confirm-heading">
        <img class="icon" src="/assets/a5d2dc4cde8b1777.svg" alt="" aria-hidden="true" />
        <div>
          <h2 id="dialog-title">{{ page.display('确认保存配送业务规则？') }}</h2>
          <p>{{ page.display('规则变更可能影响普通用户下单、订单调度和后续Mission创建。') }}</p>
          <span class="tag orange">{{ page.display('2项配置变更') }}</span>
        </div>
      </header>
      <div class="dialog-grid d-row1">
        <section class="card changes">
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
                  ></template
                ></el-table-column
              ><el-table-column label="原配置" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">{{ row.values[1] }}</div></template
                  ><template v-if="row.variant === 1"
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
                  ></template
                ></el-table-column
              ><el-table-column label="影响范围" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">{{ row.values[3] }}</div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">{{ row.values[3] }}</div></template
                  ></template
                ></el-table-column
              ></el-table
            >
          </div>
        </section>
        <section class="card green">
          <h3>
            <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" />{{
              page.display('系统校验结果')
            }}
          </h3>
          <ul class="bullets">
            <li>{{ page.display('新重量上限未超过当前实机UAV-01的3kg业务载重') }}</li>
            <li>{{ page.display('现有配送站和收货节点配置兼容') }}</li>
            <li>{{ page.display('不清除已创建或已完成的订单') }}</li>
            <li>{{ page.display('不改变或撤销正在执行的Mission') }}</li>
            <li>{{ page.display('关键安全规则保持开启') }}</li>
            <li>{{ page.display('AprilTag识别和投件保护规则未发生变化') }}</li>
          </ul>
        </section>
      </div>
      <div class="dialog-grid d-row2">
        <section class="card blue">
          <h3>
            <img class="icon" src="/assets/b39ddfeaabb9756f.svg" alt="" aria-hidden="true" />{{
              page.display('影响范围')
            }}
          </h3>
          <ul class="bullets">
            <li>
              <b>{{ page.display('普通用户端：') }}</b
              >{{ page.display('“新订单最多可以填写2件包裹，总重量不得超过2.5kg。”') }}
            </li>
            <li>
              <b>{{ page.display('调度运营端：') }}</b
              >{{ page.display('“订单确认和Mission创建时按照新上限执行校验。”') }}
            </li>
            <li>
              <b>{{ page.display('系统管理后台：') }}</b
              >{{ page.display('“设备、站点和节点自身能力配置不会自动改变。”') }}
            </li>
            <li>
              <b>{{ page.display('Agent服务：') }}</b
              >{{ page.display('“接收经过平台校验的任务数据，不修改飞控和投件参数。”') }}
            </li>
          </ul>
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
                aria-label="保存后立即对新订单生效"
                class=""
                option-value="保存后立即对新订单生效"
              /><span>{{ page.display('保存后立即对新订单生效') }}</span></label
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
            {{ page.display('执行中Mission继续使用创建时的规则，不自动切换到新配置。') }}
          </p>
        </section>
      </div>
      <div class="dialog-grid d-row3">
        <section class="card">
          <h3>{{ page.display('历史数据处理（只读）') }}</h3>
          <ul class="bullets two-columns">
            <li>{{ page.display('已完成订单：不受影响') }}</li>
            <li>{{ page.display('已取消订单：不受影响') }}</li>
            <li>{{ page.display('待确认订单：重新确认时使用新规则校验') }}</li>
            <li>{{ page.display('已创建Mission：保持原规则') }}</li>
            <li>{{ page.display('执行中Mission：保持原规则') }}</li>
            <li>{{ page.display('新创建订单：使用新规则') }}</li>
          </ul>
        </section>
        <section class="card">
          <h3>
            {{ page.display('变更原因 ') }}<em>{{ page.display('*') }}</em>
          </h3>
          <div class="textarea-wrap">
            <PrototypeControl
              id="delivery-reason"
              maxlength="300"
              aria-label="变更原因"
              data-count=""
              v-model="page.form['f2']"
              mode="textarea"
              data-field="f2"
              :disabled="false || page.busy.value"
              class="prototype-textarea"
            /><span class="character-count" data-for="delivery-reason">{{ page.display('56 / 300') }}</span>
          </div>
        </section>
      </div>
      <div class="dialog-grid d-row4">
        <section class="card">
          <h3>{{ page.display('变更风险等级') }}</h3>
          <span class="tag amber">{{ page.display('中等') }}</span>
          <p class="risk-copy">
            {{
              page.display(
                '本次变更会影响新订单的重量和数量校验，但未修改Mission执行、视觉识别或投件安全规则。',
              )
            }}
          </p>
        </section>
        <section class="card">
          <h3>{{ page.display('核心安全规则（不可修改）') }}</h3>
          <div class="check-list two-columns">
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('固定配送站→固定收货节点：保持启用')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('订单必须由调度运营人员确认：保持启用')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('Mission仅由授权调度运营人员创建：保持启用')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('识别正确AprilTag后方可投件：保持启用')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span
                >{{ page.display('投件失败禁止自动重复释放：')
                }}<img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
              /></span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span
                >{{ page.display('人工中止必须二次确认：')
                }}<img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
              /></span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span
                >{{ page.display('操作与事件日志：保持启用')
                }}<img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
              /></span>
            </p>
          </div>
        </section>
      </div>
      <div class="dialog-grid d-row5">
        <section class="card border-top">
          <h3>{{ page.display('通知相关角色') }}</h3>
          <label class="choice"
            ><PrototypeControl
              v-model="page.form['f3']"
              mode="checkbox"
              data-field="f3"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="通知调度运营人员"
              class=""
            /><span>{{ page.display('通知调度运营人员') }}</span></label
          ><label class="choice"
            ><PrototypeControl
              v-model="page.form['f4']"
              mode="checkbox"
              data-field="f4"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="在用户端下单页更新限制说明"
              class=""
            /><span>{{ page.display('在用户端下单页更新限制说明') }}</span></label
          ><label class="choice"
            ><PrototypeControl
              v-model="page.form['f5']"
              mode="checkbox"
              data-field="f5"
              type="checkbox"
              :disabled="false || page.busy.value"
              aria-label="记录系统配置变更日志"
              class=""
            /><span>{{ page.display('记录系统配置变更日志') }}</span></label
          >
        </section>
        <section class="card">
          <h3>{{ page.display('通知摘要') }}</h3>
          <p>{{ page.display('配送业务规则已更新，新订单最大总重量调整为2.5kg，最多支持2件轻小包裹。') }}</p>
        </section>
        <div class="note orange">
          <img class="icon" src="/assets/a5d2dc4cde8b1777.svg" alt="" aria-hidden="true" />
          <div>
            <h3>{{ page.display('保存配置不会执行无人机操作') }}</h3>
            <p>
              {{ page.display('本次保存仅更新平台业务校验规则，') }}<br />{{
                page.display('不会创建Mission、修改飞控参数、控制电机、返航、降落或执行投件。')
              }}
            </p>
          </div>
        </div>
      </div>
      <div class="acknowledgement">
        <label class="choice"
          ><PrototypeControl
            v-model="page.form['f6']"
            mode="checkbox"
            data-field="f6"
            type="checkbox"
            :disabled="false || page.busy.value"
            aria-label="我已核对配置变更、影响范围和生效方式，并确认本次修改符合平台安全要求。"
            class=""
          /><span>{{
            page.display('我已核对配置变更、影响范围和生效方式，并确认本次修改符合平台安全要求。')
          }}</span></label
        >
      </div>
      <footer class="dialog-actions">
        <button
          type="button"
          class="button"
          data-close=""
          @click="page.act('取消', undefined, '确认保存配送业务规则？')"
          :aria-disabled="!page.isAvailable('取消')"
          :title="page.actionTitle('取消')"
        >
          {{ page.display('取消') }}</button
        ><button
          type="button"
          class="button"
          data-close=""
          @click="page.act('返回修改', undefined, '确认保存配送业务规则？')"
          :aria-disabled="!page.isAvailable('返回修改')"
          :title="page.actionTitle('返回修改')"
        >
          {{ page.display('返回修改') }}</button
        ><button
          type="button"
          class="button disabled-save"
          @click="page.act('确认保存', undefined, '确认保存配送业务规则？')"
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
