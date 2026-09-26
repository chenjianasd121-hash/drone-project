<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('delivery-saved')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="fe12fdfb49"
    body-class=""
    outer-class="modal-layer"
    width="760"
    ><section
      class="prototype-dialog success-dialog"
      aria-labelledby="success-title"
      aria-describedby="success-description"
    >
      <button
        class="close-icon icon-button"
        data-close=""
        type="button"
        aria-label="关闭保存成功弹窗"
        @click="page.act('关闭保存成功弹窗', undefined, '配送业务规则保存成功')"
        :aria-disabled="!page.isAvailable('关闭保存成功弹窗')"
        :title="page.actionTitle('关闭保存成功弹窗')"
      >
        <img class="icon" src="/assets/3de114cb06be9678.svg" alt="" draggable="false" />
      </button>
      <header class="success-header">
        <img class="icon success-icon" src="/assets/dd1c8061a9588896.svg" alt="" draggable="false" />
        <h2 id="success-title">{{ page.display('配送业务规则保存成功') }}</h2>
        <p id="success-description">{{ page.display('新规则已保存，并对符合条件的新订单生效。') }}</p>
        <div class="success-tags">
          <span class="tag green">{{ page.display('已生效') }}</span
          ><span class="tag blue">{{ page.display('仅影响新订单') }}</span>
        </div>
      </header>
      <div class="change-meta">
        <dl>
          <div>
            <dt>{{ page.display('变更编号：') }}</dt>
            <dd>{{ page.display('CFG-20260906-001') }}</dd>
          </div>
          <div>
            <dt>{{ page.display('配置分类：') }}</dt>
            <dd>{{ page.display('配送业务规则') }}</dd>
          </div>
          <div>
            <dt>{{ page.display('变更数量：') }}</dt>
            <dd>{{ page.display('2项') }}</dd>
          </div>
          <div>
            <dt>{{ page.display('生效方式：') }}</dt>
            <dd>{{ page.display('保存后立即生效') }}</dd>
          </div>
        </dl>
        <dl>
          <div>
            <dt>{{ page.display('生效时间：') }}</dt>
            <dd>{{ page.display('2026-09-06 13:46:28') }}</dd>
          </div>
          <div>
            <dt>{{ page.display('操作人：') }}</dt>
            <dd>{{ page.display('系统管理员') }}</dd>
          </div>
          <div>
            <dt>{{ page.display('风险等级：') }}</dt>
            <dd>
              <span class="tag orange">{{ page.display('中等') }}</span>
            </dd>
          </div>
          <div>
            <dt>{{ page.display('日志状态：') }}</dt>
            <dd>
              <span class="tag green">{{ page.display('已记录') }}</span>
            </dd>
          </div>
        </dl>
      </div>
      <div class="change-details">
        <section class="dialog-card saved-config">
          <h3>{{ page.display('已生效的配置') }}</h3>
          <div class="table-scroll">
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
                    ><div class="prototype-cell new-value">{{ row.values[2] }}</div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell new-value">{{ row.values[2] }}</div></template
                  ></template
                ></el-table-column
              ><el-table-column label="状态" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <span class="tag green">{{ row.values[3] }}</span>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <span class="tag green">{{ row.values[3] }}</span>
                    </div></template
                  ></template
                ></el-table-column
              ></el-table
            >
          </div>
        </section>
        <section class="dialog-card scope-card">
          <h3>{{ page.display('规则生效范围') }}</h3>
          <ul>
            <li>
              <strong>{{ page.display('普通用户端：') }}</strong
              >{{ page.display('“新创建订单最多支持2件轻小包裹，总重量不得超过2.5kg。”') }}
            </li>
            <li>
              <strong>{{ page.display('调度运营端：') }}</strong
              >{{ page.display('“待确认订单和新Mission创建时使用新规则校验。”') }}
            </li>
            <li>
              <strong>{{ page.display('系统管理后台：') }}</strong
              >{{ page.display('“配送站、节点和无人机自身能力配置保持不变。”') }}
            </li>
            <li>
              <strong>{{ page.display('Agent服务：') }}</strong
              >{{ page.display('“接收平台校验后的任务数据，不修改飞控或投件参数。”') }}
            </li>
          </ul>
        </section>
      </div>
      <div class="safety-details">
        <section class="dialog-card history-card">
          <h3>{{ page.display('历史数据结果') }}</h3>
          <dl>
            <div>
              <img class="icon" src="/assets/d156eb55ef71bd7e.svg" alt="" draggable="false" />
              <dt>{{ page.display('已完成订单：') }}</dt>
              <dd>{{ page.display('不受影响') }}</dd>
            </div>
            <div>
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" draggable="false" />
              <dt>{{ page.display('已取消订单：') }}</dt>
              <dd>{{ page.display('不受影响') }}</dd>
            </div>
            <div>
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" draggable="false" />
              <dt>{{ page.display('待确认订单：') }}</dt>
              <dd>{{ page.display('确认时重新校验') }}</dd>
            </div>
            <div>
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" draggable="false" />
              <dt>{{ page.display('已创建Mission：') }}</dt>
              <dd>{{ page.display('保持原规则') }}</dd>
            </div>
            <div>
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" draggable="false" />
              <dt>{{ page.display('执行中Mission：') }}</dt>
              <dd>{{ page.display('保持原规则') }}</dd>
            </div>
            <div>
              <img class="icon" src="/assets/d156eb55ef71bd7e.svg" alt="" draggable="false" />
              <dt>{{ page.display('新创建订单：') }}</dt>
              <dd>{{ page.display('使用新规则') }}</dd>
            </div>
          </dl>
        </section>
        <section class="dialog-card core-card">
          <h3>{{ page.display('核心安全规则保持有效') }}</h3>
          <ul>
            <li>
              <img class="icon" src="/assets/d156eb55ef71bd7e.svg" alt="" draggable="false" /><span>{{
                page.display('固定配送站→固定收货节点：')
              }}</span
              ><b>{{ page.display('已启用') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/d156eb55ef71bd7e.svg" alt="" draggable="false" /><span>{{
                page.display('订单必须人工确认：')
              }}</span
              ><b>{{ page.display('已启用') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" draggable="false" /><span>{{
                page.display('Mission仅由授权运营人员创建：')
              }}</span
              ><b>{{ page.display('已启用') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" draggable="false" /><span>{{
                page.display('设防正确AprilTag后才可投件：')
              }}</span
              ><b>{{ page.display('已启用') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" draggable="false" /><span>{{
                page.display('投件失败禁止自动重复释放：')
              }}</span
              ><b>{{ page.display('已启用') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/d156eb55ef71bd7e.svg" alt="" draggable="false" /><span>{{
                page.display('人工中止必须二次确认：')
              }}</span
              ><b>{{ page.display('已启用') }}</b>
            </li>
            <li>
              <img class="icon" src="/assets/d156eb55ef71bd7e.svg" alt="" draggable="false" /><span>{{
                page.display('系统操作日志：')
              }}</span
              ><b>{{ page.display('已启用') }}</b>
            </li>
          </ul>
        </section>
        <div class="notice-stack">
          <section class="dialog-card sent-card">
            <h3>
              <img class="icon" src="/assets/a5eeb22c952cba5b.svg" alt="" draggable="false" /><span>{{
                page.display('规则变更通知已发送')
              }}</span>
            </h3>
            <dl>
              <div>
                <dt>{{ page.display('调度运营人员：') }}</dt>
                <dd>{{ page.display('已通知') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('普通用户下单说明：') }}</dt>
                <dd>{{ page.display('已更新') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('系统配置日志：') }}</dt>
                <dd>{{ page.display('已记录') }}</dd>
              </div>
            </dl>
            <p>{{ page.display('新订单最大总重量调整为2.5kg，最多支持2件轻小包裹。') }}</p>
          </section>
          <section class="dialog-card operation-note">
            <h3>
              <img class="icon" src="/assets/a36ffbb823952094.svg" alt="" draggable="false" /><span>{{
                page.display('本次操作仅更新业务校验规则')
              }}</span>
            </h3>
            <p>
              {{
                page.display(
                  '规则保存不会直接暂停/中止Mission、修改飞控参数、控制电机、返航、降落或执行投件。',
                )
              }}
            </p>
          </section>
        </div>
      </div>
      <footer class="dialog-footer">
        <div class="dialog-actions">
          <button
            type="button"
            data-close=""
            @click="page.act('关闭', undefined, '配送业务规则保存成功')"
            :aria-disabled="!page.isAvailable('关闭')"
            :title="page.actionTitle('关闭')"
          >
            {{ page.display('关闭') }}</button
          ><button
            type="button"
            @click="page.act('查看变更记录', undefined, '配送业务规则保存成功')"
            :aria-disabled="!page.isAvailable('查看变更记录')"
            :title="page.actionTitle('查看变更记录')"
          >
            {{ page.display('查看变更记录') }}</button
          ><button
            type="button"
            class="primary"
            data-close=""
            @click="page.act('返回系统设置', undefined, '配送业务规则保存成功')"
            :aria-disabled="!page.isAvailable('返回系统设置')"
            :title="page.actionTitle('返回系统设置')"
            :disabled="page.busy.value"
          >
            {{ page.display('返回系统设置') }}
          </button>
        </div>
        <button
          type="button"
          class="preview-link"
          @click="page.act('前往普通用户下单页预览', undefined, '配送业务规则保存成功')"
          :aria-disabled="!page.isAvailable('前往普通用户下单页预览')"
          :title="page.actionTitle('前往普通用户下单页预览')"
        >
          {{ page.display('前往普通用户下单页预览')
          }}<img class="icon" src="/assets/ce99436487a3f0be.svg" alt="" draggable="false" />
        </button>
      </footer></section
  ></PrototypeDialog>
</template>
