<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('data-saved')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="17949b2f8c"
    body-class="data data-success"
    outer-class=""
    width="626"
    ><section
      class="prototype-dialog settings-dialog data-success-dialog"
      aria-labelledby="dialog-title"
      style="--dw: 626; --dh: 784; --dx: -6; --dy: 28"
    >
      <button
        type="button"
        class="button close"
        data-close=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '日志与数据设置保存成功')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img class="icon" src="/assets/3de114cb06be9678.svg" alt="" aria-hidden="true" />
      </button>
      <header class="success-heading">
        <img class="icon hero" src="/assets/4e11abc4f7df5dd2.svg" alt="" aria-hidden="true" />
        <h2 id="dialog-title">{{ page.display('日志与数据设置保存成功') }}</h2>
        <p>{{ page.display('新的日志保留、备份和导出文件策略已经生效。') }}</p>
        <div>
          <span class="tag green">{{ page.display('保存成功') }}</span
          ><span class="tag blue">{{ page.display('3项配置更新') }}</span>
        </div>
      </header>
      <div class="meta-box three">
        <dl>
          <div class="kv">
            <dt>{{ page.display('配置编号：') }}</dt>
            <dd>{{ page.display('DATA-20260907-001') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('配置分类：') }}</dt>
            <dd>{{ page.display('日志与数据') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('变更数量：') }}</dt>
            <dd>{{ page.display('3项') }}</dd>
          </div>
        </dl>
        <dl>
          <div class="kv">
            <dt>{{ page.display('生效方式：') }}</dt>
            <dd>{{ page.display('对后续任务立即生效') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('配置快照：') }}</dt>
            <dd>
              <span class="inline-state green-text"
                ><img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" />{{
                  page.display('已创建')
                }}</span
              >
            </dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('保存时间：') }}</dt>
            <dd>{{ page.display('2026-09-07 10:08:26') }}</dd>
          </div>
        </dl>
        <dl>
          <div class="kv">
            <dt>{{ page.display('操作人：') }}</dt>
            <dd>{{ page.display('系统管理员') }}</dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('风险等级：') }}</dt>
            <dd>
              <span class="tag amber">{{ page.display('中等') }}</span>
            </dd>
          </div>
          <div class="kv">
            <dt>{{ page.display('审计日志：') }}</dt>
            <dd>
              <span class="inline-state green-text"
                ><img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" />{{
                  page.display('已记录')
                }}</span
              >
            </dd>
          </div>
        </dl>
      </div>
      <div class="dialog-grid ds-row1">
        <section class="card">
          <h3>{{ page.display('已保存的配置') }}</h3>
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
              ><el-table-column label="状态" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <span class="inline-state green-text"
                        ><img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" />{{
                          row.values[3]
                        }}</span
                      >
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <span class="inline-state green-text"
                        ><img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" />{{
                          row.values[3]
                        }}</span
                      >
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <span class="inline-state green-text"
                        ><img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" />{{
                          row.values[3]
                        }}</span
                      >
                    </div></template
                  ></template
                ></el-table-column
              ></el-table
            >
          </div>
        </section>
        <section class="card blue">
          <h3>
            <img class="icon" src="/assets/a5eeb22c952cba5b.svg" alt="" aria-hidden="true" />{{
              page.display('配置快照创建成功')
            }}
          </h3>
          <dl>
            <div class="kv">
              <dt>{{ page.display('快照编号：') }}</dt>
              <dd>{{ page.display('SNAPSHOT-20260907-001') }}</dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('快照类型：') }}</dt>
              <dd>{{ page.display('系统配置快照') }}</dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('包含内容：') }}</dt>
              <dd>{{ page.display('日志、归档、备份、导出与脱敏策略') }}</dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('创建时间：') }}</dt>
              <dd>{{ page.display('2026-09-07 10:08:24') }}</dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('状态：') }}</dt>
              <dd>
                <span class="tag green">{{ page.display('完整') }}</span>
              </dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('用途：') }}</dt>
              <dd>{{ page.display('配置回退与审计对比') }}</dd>
            </div>
          </dl>
          <p class="subtle-note">
            {{ page.display('配置快照不包含用户明文密码、短信验证码、Agent Token或设备私钥。') }}
          </p>
        </section>
      </div>
      <div class="dialog-grid ds-row2">
        <section class="card">
          <h3>
            <img class="icon" src="/assets/e7a3778e29cd7977.svg" alt="" aria-hidden="true" />{{
              page.display('数据处理影响')
            }}
          </h3>
          <div class="check-list two-columns">
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('现有备份文件完整保留')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('正在执行的备份未中断')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('已生成导出文件保留原有效期')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('新生成导出文件有效期 12 小时')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('执行中归档任务未中断')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/c7debd184a2df6f2.svg" alt="" aria-hidden="true" /><span>{{
                page.display('超过 15 天的调试日志下次清理统一处理')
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
        <section class="card pale">
          <h3>
            <img class="icon" src="/assets/b9436574fab08f8a.svg" alt="" aria-hidden="true" />{{
              page.display('存储空间评估')
            }}
          </h3>
          <dl>
            <div class="kv">
              <dt>{{ page.display('当前存储使用：') }}</dt>
              <dd>{{ page.display('9.36GB / 50GB') }}</dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('调整后预计使用：') }}</dt>
              <dd>{{ page.display('约 12GB / 50GB') }}</dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('预计使用率：') }}</dt>
              <dd>{{ page.display('约 24%') }}</dd>
            </div>
            <div class="kv">
              <dt>{{ page.display('状态：') }}</dt>
              <dd>
                <span class="tag green">{{ page.display('存储空间充足') }}</span>
              </dd>
            </div>
          </dl>
          <p class="subtle-note">{{ page.display('以上容量为演示环境估算数据。') }}</p>
        </section>
      </div>
      <div class="dialog-grid ds-row3">
        <section class="card green">
          <h3>
            <img class="icon" src="/assets/5d873812cf21a1bc.svg" alt="" aria-hidden="true" />{{
              page.display('核心数据保护保持有效')
            }}
          </h3>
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
                page.display('Mission 事件日志保留 365 天')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('异常处置记录保留 365 天')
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
                page.display('敏感字段默认脱敏保持开启')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span>{{
                page.display('备份加密保持开启')
              }}</span>
            </p>
          </div>
        </section>
        <section class="card blue">
          <h3>
            <img class="icon" src="/assets/b139999d7c0b0c01.svg" alt="" aria-hidden="true" />{{
              page.display('数据策略变更通知已发送')
            }}
          </h3>
          <div class="check-list">
            <p class="checked">
              <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" /><span>{{
                page.display('系统管理员已通知')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" /><span>{{
                page.display('调度运营人员未通知')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" /><span>{{
                page.display('普通用户未通知')
              }}</span>
            </p>
            <p class="checked">
              <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" /><span>{{
                page.display('系统配置日志已记录')
              }}</span>
            </p>
          </div>
          <p class="subtle-note">
            {{ page.display('以上设置为示例且仅作数据备份，配置不会向普通用户暴露敏感信息及配置详情。') }}
          </p>
        </section>
        <section class="card orange">
          <h3>
            <img class="icon" src="/assets/a5d2dc4cde8b1777.svg" alt="" aria-hidden="true" />{{
              page.display('安全说明')
            }}
          </h3>
          <h4 class="warm">{{ page.display('本次保存未立即删除核心数据') }}</h4>
          <p>
            {{
              page.display(
                '配置保存只更新后续的数据处理策略，没有清空数据库、删除订单、删除 Mission 事件、删除异常处置记录或中断正在执行的任务。',
              )
            }}
          </p>
        </section>
      </div>
      <footer class="dialog-actions">
        <button
          type="button"
          class="button"
          data-close=""
          @click="page.act('关闭', undefined, '日志与数据设置保存成功')"
          :aria-disabled="!page.isAvailable('关闭')"
          :title="page.actionTitle('关闭')"
        >
          {{ page.display('关闭') }}</button
        ><button
          type="button"
          class="button"
          @click="page.act('查看配置快照', undefined, '日志与数据设置保存成功')"
          :aria-disabled="!page.isAvailable('查看配置快照')"
          :title="page.actionTitle('查看配置快照')"
        >
          {{ page.display('查看配置快照') }}</button
        ><button
          type="button"
          class="button primary"
          data-close=""
          @click="page.act('返回日志与数据设置', undefined, '日志与数据设置保存成功')"
          :aria-disabled="!page.isAvailable('返回日志与数据设置')"
          :title="page.actionTitle('返回日志与数据设置')"
          :disabled="page.busy.value"
        >
          {{ page.display('返回日志与数据设置') }}
        </button>
      </footer>
      <div class="bottom-link">
        <button
          type="button"
          class="button text-link"
          @click="page.act('查看系统配置变更日志', undefined, '日志与数据设置保存成功')"
          :aria-disabled="!page.isAvailable('查看系统配置变更日志')"
          :title="page.actionTitle('查看系统配置变更日志')"
        >
          {{ page.display('查看系统配置变更日志 ')
          }}<img class="icon" src="/assets/899d43179034112e.svg" alt="" aria-hidden="true" />
        </button>
      </div></section
  ></PrototypeDialog>
</template>
