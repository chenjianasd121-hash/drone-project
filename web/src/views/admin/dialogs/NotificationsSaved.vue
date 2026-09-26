<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('notifications-saved')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="17949b2f8c"
    body-class="notify notify-success"
    outer-class=""
    width="478"
    ><section
      class="prototype-dialog settings-dialog notify-success-dialog"
      aria-labelledby="dialog-title"
      style="--dw: 478; --dh: 794; --dx: -1; --dy: 4"
    >
      <header class="success-heading">
        <img class="icon hero" src="/assets/418740daa7f3b8a1.svg" alt="" aria-hidden="true" />
        <h2 id="dialog-title">{{ page.display('通知设置保存成功') }}</h2>
        <p>{{ page.display('新的通知渠道与升级规则已经生效。') }}</p>
        <div>
          <span class="tag green">{{ page.display('已生效') }}</span
          ><span class="tag blue">{{ page.display('3项配置更新') }}</span>
        </div>
      </header>
      <div class="meta-box two">
        <dl>
          <div class="kv">
            <img class="icon" src="/assets/587724834dcd6fce.svg" alt="" aria-hidden="true" />
            <dt>{{ page.display('变更编号：') }}</dt>
            <dd>{{ page.display('CFG-NOTICE-20260906-001') }}</dd>
          </div>
          <div class="kv">
            <img class="icon" src="/assets/bcc72eadccba428e.svg" alt="" aria-hidden="true" />
            <dt>{{ page.display('配置分类：') }}</dt>
            <dd>{{ page.display('通知设置') }}</dd>
          </div>
          <div class="kv">
            <img class="icon" src="/assets/1b847e9e65eb0b3a.svg" alt="" aria-hidden="true" />
            <dt>{{ page.display('变更数量：') }}</dt>
            <dd>{{ page.display('3项') }}</dd>
          </div>
          <div class="kv">
            <img class="icon" src="/assets/379f53233849981e.svg" alt="" aria-hidden="true" />
            <dt>{{ page.display('生效方式：') }}</dt>
            <dd>{{ page.display('立即生效') }}</dd>
          </div>
        </dl>
        <dl>
          <div class="kv">
            <img class="icon" src="/assets/379f53233849981e.svg" alt="" aria-hidden="true" />
            <dt>{{ page.display('保存时间：') }}</dt>
            <dd>{{ page.display('2026-09-06 14:26:38') }}</dd>
          </div>
          <div class="kv">
            <img class="icon" src="/assets/5e23ecd948eafaa3.svg" alt="" aria-hidden="true" />
            <dt>{{ page.display('操作人：') }}</dt>
            <dd>{{ page.display('系统管理员') }}</dd>
          </div>
          <div class="kv">
            <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" />
            <dt>{{ page.display('风险等级：') }}</dt>
            <dd>
              <span class="tag green">{{ page.display('低风险') }}</span>
            </dd>
          </div>
          <div class="kv">
            <img class="icon" src="/assets/71cf313069180cfb.svg" alt="" aria-hidden="true" />
            <dt>{{ page.display('系统日志：') }}</dt>
            <dd>{{ page.display('已记录') }}</dd>
          </div>
        </dl>
      </div>
      <section class="notice-saved">
        <h3>{{ page.display('已生效的通知规则') }}</h3>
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
                ><template v-if="row.variant === 2"
                  ><div class="prototype-cell">
                    <span class="tag green">{{ row.values[3] }}</span>
                  </div></template
                ></template
              ></el-table-column
            ></el-table
          >
        </div>
      </section>
      <div class="dialog-grid ns-row1">
        <section class="card blue">
          <h3>
            <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" />{{
              page.display('通知对象变化')
            }}
          </h3>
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
        <section class="card pale">
          <h3>
            <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" />{{
              page.display('通知服务状态')
            }}
          </h3>
          <dl class="service-states">
            <div class="kv">
              <dt>{{ page.display('站内通知：') }}</dt>
              <dd>
                <span class="tag green">{{ page.display('运行正常') }}</span>
              </dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('短信通知：') }}</dt>
              <dd>
                <span class="tag green">{{ page.display('运行正常') }}</span>
              </dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('浏览器等级：') }}</dt>
              <dd>
                <span class="tag gray">{{ page.display('未启用') }}</span>
              </dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('高优先级声音提醒：') }}</dt>
              <dd>
                <span class="tag green">{{ page.display('运行正常') }}</span>
              </dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('重复消息合并：') }}</dt>
              <dd>
                <span class="tag green">{{ page.display('运行正常') }}</span>
              </dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('免打扰规则：') }}</dt>
              <dd>
                <span class="tag green">{{ page.display('运行正常') }}</span>
              </dd>
            </div>
          </dl>
        </section>
      </div>
      <div class="dialog-grid ns-row2">
        <section class="card green">
          <h3>
            <img class="icon" src="/assets/d407d0fc7ba2ea7a.svg" alt="" aria-hidden="true" />{{
              page.display('测试通知发送成功')
            }}
          </h3>
          <p>{{ page.display('云翼乡递通知设置已更新，本消息用于验证站内通知服务。') }}</p>
          <dl class="test-result">
            <div class="kv">
              <dt>{{ page.display('接收人：') }}</dt>
              <dd>{{ page.display('系统管理员') }}</dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('发送渠道：') }}</dt>
              <dd>{{ page.display('站内通知') }}</dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('发送时间：') }}</dt>
              <dd>{{ page.display('2026-09-06 14:26:40') }}</dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('状态：') }}</dt>
              <dd>
                <span class="green-text">{{ page.display('已送达') }}</span>
              </dd>
            </div>
          </dl>
        </section>
        <section class="card recipients">
          <h3>
            <img class="icon" src="/assets/5d37f9811a9a11cb.svg" alt="" aria-hidden="true" />{{
              page.display('通知相关人员结果')
            }}
          </h3>
          <div class="check-list">
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span
                ><span>{{ page.display('调度运营人员规则更新通知') }}</span
                ><b class="green-text">{{ page.display('已发送') }}</b></span
              >
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span
                ><span>{{ page.display('系统管理员规则更新通知') }}</span
                ><b class="green-text">{{ page.display('已发送') }}</b></span
              >
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span
                ><span>{{ page.display('普通用户后台配置公告') }}</span
                ><b class="">{{ page.display('未发送') }}</b></span
              >
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span
                ><span>{{ page.display('普通用户事件通知模板') }}</span
                ><b class="green-text">{{ page.display('已更新') }}</b></span
              >
            </p>
            <p class="checked">
              <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span
                ><span>{{ page.display('系统配置日志') }}</span
                ><b class="green-text">{{ page.display('已记录') }}</b></span
              >
            </p>
          </div>
        </section>
      </div>
      <section class="card notice-core">
        <h3>
          <img class="icon" src="/assets/5d873812cf21a1bc.svg" alt="" aria-hidden="true" />{{
            page.display('通知安全规则保持有效')
          }}
        </h3>
        <div class="check-list three-columns">
          <p class="checked">
            <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
              page.display('相同事件在宽限时间内合并')
            }}</span>
          </p>
          <p class="checked">
            <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
              page.display('高优先级消息不受免打扰影响')
            }}</span>
          </p>
          <p class="checked">
            <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
              page.display('账号安全通知不能关闭')
            }}</span>
          </p>
          <p class="checked">
            <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
              page.display('普通短信受每日发送上限限制')
            }}</span>
          </p>
          <p class="checked">
            <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
              page.display('短信验证码不会在通知中心展示')
            }}</span>
          </p>
          <p class="checked">
            <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
              page.display('通知操作记录至系统日志')
            }}</span>
          </p>
        </div>
      </section>
      <div class="note orange">
        <img class="icon" src="/assets/a5d2dc4cde8b1777.svg" alt="" aria-hidden="true" />
        <div>
          <h3>{{ page.display('本次操作只更新通知规则') }}</h3>
          <p>
            {{ page.display('通知设置保存不会创建订单、修改Mission、控制无人机、执行返航、降落或投件。') }}
          </p>
        </div>
      </div>
      <footer class="dialog-actions">
        <button
          type="button"
          class="button"
          data-close=""
          @click="page.act('关闭', undefined, '通知设置保存成功')"
          :aria-disabled="!page.isAvailable('关闭')"
          :title="page.actionTitle('关闭')"
        >
          {{ page.display('关闭') }}</button
        ><button
          type="button"
          class="button"
          @click="page.act('查看变更记录', undefined, '通知设置保存成功')"
          :aria-disabled="!page.isAvailable('查看变更记录')"
          :title="page.actionTitle('查看变更记录')"
        >
          {{ page.display('查看变更记录') }}</button
        ><button
          type="button"
          class="button primary"
          data-close=""
          @click="page.act('返回通知设置', undefined, '通知设置保存成功')"
          :aria-disabled="!page.isAvailable('返回通知设置')"
          :title="page.actionTitle('返回通知设置')"
          :disabled="page.busy.value"
        >
          {{ page.display('返回通知设置') }}
        </button>
      </footer>
    </section></PrototypeDialog
  >
</template>
