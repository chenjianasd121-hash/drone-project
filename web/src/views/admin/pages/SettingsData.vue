<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('settings-data')
</script>
<template>
  <div class="prototype-page theme-17949b2f8c data base" data-page="settings-data">
    <div class="page-shell admin-page-frame">
      <div class="workspace admin-page-frame">
        <main class="admin-page-main">
          <header class="page-heading">
            <div>
              <h1 tabindex="-1" id="page-title">系统设置</h1>
              <p>配置平台基础信息、配送业务规则、通知方式与系统安全策略。</p>
            </div>
            <div class="heading-actions">
              <button
                type="button"
                class="button"
                @click="page.act('查看存储报告', undefined, '系统设置')"
                :aria-disabled="!page.isAvailable('查看存储报告')"
                :title="page.actionTitle('查看存储报告')"
              >
                查看存储报告</button
              ><button
                type="button"
                class="button primary"
                @click="page.act('保存日志与数据设置', undefined, '系统设置')"
                :aria-disabled="!page.isAvailable('保存日志与数据设置')"
                :title="page.actionTitle('保存日志与数据设置')"
                :disabled="page.busy.value"
              >
                保存日志与数据设置
              </button>
            </div>
          </header>
          <section class="change-alert">
            <div>
              <img class="icon" src="/assets/de1b3389f167d017.svg" alt="" aria-hidden="true" />
              <div>
                <h2>日志与数据配置提醒</h2>
                <p>日志保留、数据备份和归档策略会影响平台审计与故障追溯，请确认合规与恢复需求后再修改。</p>
              </div>
            </div>
            <div class="updated">
              <span>最近修改： 2026-09-07 09:38</span><span>操作人： 系统管理员</span>
            </div>
          </section>
          <div class="data-layout">
            <nav class="settings-tabs" aria-label="系统设置分类">
              <button
                type="button"
                class="button"
                @click="page.act('基础信息', undefined, '数据存储概览')"
                :aria-disabled="!page.isAvailable('基础信息')"
                :title="page.actionTitle('基础信息')"
              >
                基础信息</button
              ><button
                type="button"
                class="button"
                @click="page.act('配送业务规则', undefined, '数据存储概览')"
                :aria-disabled="!page.isAvailable('配送业务规则')"
                :title="page.actionTitle('配送业务规则')"
              >
                配送业务规则</button
              ><button
                type="button"
                class="button"
                @click="page.act('通知设置', undefined, '数据存储概览')"
                :aria-disabled="!page.isAvailable('通知设置')"
                :title="page.actionTitle('通知设置')"
              >
                <img
                  class="icon"
                  src="/assets/4071070267b8a645.svg"
                  alt=""
                  aria-hidden="true"
                />通知设置</button
              ><button
                type="button"
                class="button"
                @click="page.act('账号安全', undefined, '数据存储概览')"
                :aria-disabled="!page.isAvailable('账号安全')"
                :title="page.actionTitle('账号安全')"
              >
                <img
                  class="icon"
                  src="/assets/39420a1e8fa2edae.svg"
                  alt=""
                  aria-hidden="true"
                />账号安全</button
              ><button
                type="button"
                class="button active"
                aria-current="page"
                @click="page.act('日志与数据', undefined, '数据存储概览')"
                :aria-disabled="!page.isAvailable('日志与数据')"
                :title="page.actionTitle('日志与数据')"
              >
                <img
                  class="icon"
                  src="/assets/e7a3778e29cd7977.svg"
                  alt=""
                  aria-hidden="true"
                />日志与数据</button
              ><button
                type="button"
                class="button"
                @click="page.act('系统状态', undefined, '数据存储概览')"
                :aria-disabled="!page.isAvailable('系统状态')"
                :title="page.actionTitle('系统状态')"
              >
                <img class="icon" src="/assets/526fd0399692bfe1.svg" alt="" aria-hidden="true" />系统状态
              </button>
            </nav>
            <div class="data-top">
              <section class="panel storage-overview">
                <h2>数据存储概览</h2>
                <div class="storage-layout">
                  <div>
                    <div class="storage-metrics">
                      <div>
                        <h3>数据库使用量</h3>
                        <img
                          class="icon"
                          src="/assets/6864004d1eda8269.svg"
                          alt=""
                          aria-hidden="true"
                        /><strong>1.8GB</strong>
                      </div>
                      <div>
                        <h3>文件存储使用量</h3>
                        <img
                          class="icon"
                          src="/assets/686be76180f5b2e0.svg"
                          alt=""
                          aria-hidden="true"
                        /><strong>3.2GB</strong>
                      </div>
                      <div>
                        <h3>日志存储使用量</h3>
                        <img
                          class="icon"
                          src="/assets/6dfd73e3952a5d9f.svg"
                          alt=""
                          aria-hidden="true"
                        /><strong>860MB</strong>
                      </div>
                      <div>
                        <h3>机舱画面摘要</h3>
                        <img
                          class="icon"
                          src="/assets/19b60871f68930a5.svg"
                          alt=""
                          aria-hidden="true"
                        /><strong>1.1GB</strong>
                      </div>
                      <div>
                        <h3>备份文件</h3>
                        <img
                          class="icon"
                          src="/assets/6e7ac72dfa868cde.svg"
                          alt=""
                          aria-hidden="true"
                        /><strong>2.4GB</strong>
                      </div>
                    </div>
                    <div class="note blue">
                      <img class="icon" src="/assets/e7a3778e29cd7977.svg" alt="" aria-hidden="true" />
                      <div>当前数据为比赛演示环境统计，不代表真实生产运营规模。</div>
                    </div>
                  </div>
                  <div class="storage-total">
                    <h3>总存储</h3>
                    <p><strong>9.36GB</strong> / 50GB</p>
                    <h3>使用进度</h3>
                    <div class="progress-row">
                      <span><i></i></span>19%
                    </div>
                    <h3>状态</h3>
                    <span class="tag green">存储空间充足</span>
                  </div>
                </div>
              </section>
              <section class="panel retention-policy">
                <h2>日志保留策略</h2>
                <div class="policy-tables">
                  <div
                    class="table-scroll"
                    tabindex="0"
                    role="region"
                    aria-label="日志类型表格，窄屏可横向滚动"
                  >
                    <el-table
                      class="prototype-table"
                      :data="page.tables.value[0] || []"
                      row-key="id"
                      empty-text="暂无符合条件的记录"
                      :row-class-name="page.rowClass"
                      ><el-table-column label="日志类型" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ><template v-if="row.variant === 3"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ><template v-if="row.variant === 4"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="保留期限" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">{{ row.values[1] }}</div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">{{ row.values[1] }}</div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">{{ row.values[1] }}</div></template
                          ><template v-if="row.variant === 3"
                            ><div class="prototype-cell">{{ row.values[1] }}</div></template
                          ><template v-if="row.variant === 4"
                            ><div class="prototype-cell">{{ row.values[1] }}</div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="允许归档" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/69580f9125294fe4.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[2] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/69580f9125294fe4.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[2] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/69580f9125294fe4.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[2] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 3"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/69580f9125294fe4.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[2] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 4"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/69580f9125294fe4.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[2] }}</span
                              >
                            </div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="允许手动删除" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/6bf0276d0f4c3e0c.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[3] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/6bf0276d0f4c3e0c.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[3] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/6bf0276d0f4c3e0c.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[3] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 3"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/6bf0276d0f4c3e0c.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[3] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 4"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/6bf0276d0f4c3e0c.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[3] }}</span
                              >
                            </div></template
                          ></template
                        ></el-table-column
                      ></el-table
                    >
                  </div>
                  <div
                    class="table-scroll"
                    tabindex="0"
                    role="region"
                    aria-label="日志类型表格，窄屏可横向滚动"
                  >
                    <el-table
                      class="prototype-table"
                      :data="page.tables.value[1] || []"
                      row-key="id"
                      empty-text="暂无符合条件的记录"
                      :row-class-name="page.rowClass"
                      ><el-table-column label="日志类型" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ><template v-if="row.variant === 3"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="保留期限" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">{{ row.values[1] }}</div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">{{ row.values[1] }}</div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">{{ row.values[1] }}</div></template
                          ><template v-if="row.variant === 3"
                            ><div class="prototype-cell">{{ row.values[1] }}</div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="允许归档" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/69580f9125294fe4.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[2] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/69580f9125294fe4.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[2] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/69580f9125294fe4.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[2] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 3"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/69580f9125294fe4.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[2] }}</span
                              >
                            </div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="允许手动删除" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/6bf0276d0f4c3e0c.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[3] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/6bf0276d0f4c3e0c.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[3] }}</span
                              >
                            </div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">{{ row.values[3] }}</div></template
                          ><template v-if="row.variant === 3"
                            ><div class="prototype-cell">
                              <span class="inline-state"
                                ><img
                                  class="icon"
                                  src="/assets/6bf0276d0f4c3e0c.svg"
                                  alt=""
                                  aria-hidden="true"
                                />{{ row.values[3] }}</span
                              >
                            </div></template
                          ></template
                        ></el-table-column
                      ></el-table
                    >
                  </div>
                </div>
              </section>
            </div>
            <div class="data-middle">
              <section class="panel business-retention">
                <h2>业务数据保留</h2>
                <dl class="retention-fields">
                  <div>
                    <dt>订单基础信息</dt>
                    <dd>
                      <PrototypeControl
                        aria-label="订单基础信息"
                        v-model="page.form['f0']"
                        mode="text"
                        data-field="f0"
                        :disabled="false || page.busy.value"
                        class="prototype-input"
                      />
                    </dd>
                  </div>
                  <div>
                    <dt>已完成订单</dt>
                    <dd>
                      <PrototypeControl
                        aria-label="已完成订单"
                        v-model="page.form['f1']"
                        mode="text"
                        data-field="f1"
                        :disabled="false || page.busy.value"
                        class="prototype-input"
                      />
                    </dd>
                  </div>
                  <div>
                    <dt>已取消订单</dt>
                    <dd>
                      <PrototypeControl
                        aria-label="已取消订单"
                        v-model="page.form['f2']"
                        mode="text"
                        data-field="f2"
                        :disabled="false || page.busy.value"
                        class="prototype-input"
                      />
                    </dd>
                  </div>
                  <div>
                    <dt>收件人敏感信息</dt>
                    <dd>
                      <PrototypeControl
                        aria-label="收件人敏感信息"
                        v-model="page.form['f3']"
                        mode="text"
                        data-field="f3"
                        :disabled="false || page.busy.value"
                        class="prototype-input"
                      />
                    </dd>
                  </div>
                  <div>
                    <dt>配送轨迹数据</dt>
                    <dd>
                      <PrototypeControl
                        aria-label="配送轨迹数据"
                        v-model="page.form['f4']"
                        mode="text"
                        data-field="f4"
                        :disabled="false || page.busy.value"
                        class="prototype-input"
                      />
                    </dd>
                  </div>
                  <div>
                    <dt>Mission 完整事件</dt>
                    <dd>
                      <PrototypeControl
                        aria-label="Mission 完整事件"
                        v-model="page.form['f5']"
                        mode="text"
                        data-field="f5"
                        :disabled="false || page.busy.value"
                        class="prototype-input"
                      />
                    </dd>
                  </div>
                  <div>
                    <dt>用户评价</dt>
                    <dd>
                      <PrototypeControl
                        aria-label="用户评价"
                        v-model="page.form['f6']"
                        mode="text"
                        data-field="f6"
                        :disabled="false || page.busy.value"
                        class="prototype-input"
                      />
                    </dd>
                  </div>
                  <div>
                    <dt>服务公告历史</dt>
                    <dd>
                      <PrototypeControl
                        aria-label="服务公告历史"
                        v-model="page.form['f7']"
                        mode="text"
                        data-field="f7"
                        :disabled="false || page.busy.value"
                        class="prototype-input"
                      />
                    </dd>
                  </div>
                </dl>
                <div class="note blue">
                  <img class="icon" src="/assets/b39ddfeaabb9756f.svg" alt="" aria-hidden="true" />
                  <div>订单归档不会删除关联 Mission 和安全审计索引。</div>
                </div>
              </section>
              <section class="panel privacy-panel">
                <h2>隐私数据保护</h2>
                <div class="check-list">
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >手机号列表展示默认脱敏</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >收件人姓名按权限显示</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >来源 IP 安全审计人员可查看</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >历史订单手机号完成 90 天后脱敏</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >导出文件敏感字段默认脱敏</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >管理员查看明文密码永久禁止</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >短信验证码保存不保存明文</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >Agent Token 和密钥禁止在普通管理页面展示</span
                    >
                  </p>
                </div>
              </section>
              <section class="panel archive-panel">
                <h2>自动归档策略</h2>
                <span class="title-switch"
                  ><span class="switch on orange" role="img" aria-label="已开启"></span
                ></span>
                <dl class="small-kvs">
                  <div class="kv">
                    <dt>执行频率：</dt>
                    <dd>每天 02:00</dd>
                  </div>
                  <div class="kv">
                    <dt>归档数据：</dt>
                    <dd>已完成订单、普通操作日志、历史通知</dd>
                  </div>
                </dl>
                <div class="rule">
                  <span>归档前校验</span><span class="switch on orange" role="img" aria-label="已开启"></span>
                </div>
                <div class="rule">
                  <span>归档结果通知管理员</span
                  ><span class="switch on orange" role="img" aria-label="已开启"></span>
                </div>
                <div class="rule">
                  <span>归档失败升级为系统告警</span
                  ><span class="switch on orange" role="img" aria-label="已开启"></span>
                </div>
                <div class="rule">
                  <span>归档文件完整性校验</span
                  ><span class="switch on orange" role="img" aria-label="已开启"></span>
                </div>
                <dl class="execution-meta">
                  <div class="kv">
                    <dt>最近执行：</dt>
                    <dd>2026-09-07 02:00</dd>
                  </div>
                  <div class="kv">
                    <dt>结果：</dt>
                    <dd><span class="tag green">成功</span></dd>
                  </div>
                  <div class="kv">
                    <dt>下一次执行：</dt>
                    <dd>2026-09-08 02:00</dd>
                  </div>
                </dl>
              </section>
              <section class="panel backup-panel">
                <h2>数据备份</h2>
                <span class="title-switch"
                  ><span class="switch on orange" role="img" aria-label="已开启"></span
                ></span>
                <dl class="small-kvs">
                  <div class="kv">
                    <dt>备份频率：</dt>
                    <dd>每天一次</dd>
                  </div>
                  <div class="kv">
                    <dt>备份时间：</dt>
                    <dd>03:00</dd>
                  </div>
                  <div class="kv">
                    <dt>保留备份数量：</dt>
                    <dd><span class="">7 份</span></dd>
                  </div>
                  <div class="kv">
                    <dt>备份内容：</dt>
                    <dd>数据库、系统配置、权限配置</dd>
                  </div>
                  <div class="kv">
                    <dt>Mission 和审计索引：</dt>
                    <dd>包含</dd>
                  </div>
                  <div class="kv">
                    <dt>原始机舱视频：</dt>
                    <dd>不包含</dd>
                  </div>
                </dl>
                <div class="rule">
                  <span
                    >备份加密<img
                      class="icon"
                      src="/assets/5f9d2ac8a2ef77b9.svg"
                      alt=""
                      aria-hidden="true" /></span
                  ><span class="switch on orange" role="img" aria-label="已开启"></span>
                </div>
                <div class="rule">
                  <span>备份完成校验</span
                  ><span class="switch on orange" role="img" aria-label="已开启"></span>
                </div>
                <div class="rule">
                  <span>备份失败通知</span
                  ><span class="switch on orange" role="img" aria-label="已开启"></span>
                </div>
                <dl class="backup-meta">
                  <div class="kv">
                    <dt>最近备份：</dt>
                    <dd>2026-09-07 03:00</dd>
                  </div>
                  <div class="kv">
                    <dt>结果：</dt>
                    <dd><span class="tag green">成功</span> 文件大小 346MB</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  class="button blue-button"
                  @click="page.act('立即创建备份', undefined, '数据备份')"
                  :aria-disabled="!page.isAvailable('立即创建备份')"
                  :title="page.actionTitle('立即创建备份')"
                >
                  立即创建备份
                </button>
              </section>
              <section class="panel restore-panel">
                <h2>数据恢复策略</h2>
                <div class="check-list">
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >恢复操作仅限授权系统管理员</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >恢复前必须创建当前状态备份</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >恢复范围必须明确</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >恢复操作需要二次身份验证</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >恢复过程必须留痕</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >恢复后执行数据完整性检查</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >恢复记录永久保留</span
                    >
                  </p>
                  <p class="checked">
                    <img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true" /><span
                      >禁止在 Mission 执行过程中直接恢复业务数据库</span
                    >
                  </p>
                </div>
                <button
                  type="button"
                  class="button restore-button"
                  @click="page.act('查看可用备份', undefined, '数据恢复策略')"
                  :aria-disabled="!page.isAvailable('查看可用备份')"
                  :title="page.actionTitle('查看可用备份')"
                >
                  查看可用备份
                  <img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true" />
                </button>
              </section>
            </div>
            <div class="data-bottom">
              <section class="panel cockpit-panel">
                <h2>机舱画面与图像数据</h2>
                <ul class="bullets chevron-list">
                  <li>实时画面默认不长期保存</li>
                  <li>普通用户配送画面不开放</li>
                  <li>设备舱位画面受人工授权</li>
                  <li>AprilTag 识别结果保留 180 天</li>
                  <li>异常截图保留 365 天</li>
                  <li>完整视频录制默认关闭</li>
                  <li>视频导出需要审计记录</li>
                  <li>超过保留期限自动归档或清理</li>
                </ul>
                <p class="usage">存储使用 1.1GB</p>
                <div class="note amber">
                  <img class="icon" src="/assets/e4101c6ac543a6b9.svg" alt="" aria-hidden="true" />
                  <div>不得将机舱画面用于配送业务、安全审计和故障分析之外的用途。</div>
                </div>
              </section>
              <section class="panel cleanup-panel">
                <h2>数据清理</h2>
                <div class="cleanup-columns">
                  <div>
                    <h3>允许自动清理</h3>
                    <div class="check-list">
                      <p class="checked">
                        <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span
                          >临时上传文件</span
                        >
                      </p>
                      <p class="checked">
                        <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span
                          >过期即时配送画面缓存</span
                        >
                      </p>
                      <p class="checked">
                        <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span
                          >已过期下载文件</span
                        >
                      </p>
                      <p class="checked">
                        <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span
                          >超过 30 天的调试日志</span
                        >
                      </p>
                      <p class="checked">
                        <img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" /><span
                          >失败的临时导出文件</span
                        >
                      </p>
                    </div>
                  </div>
                  <div>
                    <h3>禁止自动清理</h3>
                    <div class="check-list">
                      <p class="checked">
                        <img class="icon" src="/assets/6bf0276d0f4c3e0c.svg" alt="" aria-hidden="true" /><span
                          >账号权限变更记录</span
                        >
                      </p>
                      <p class="checked">
                        <img class="icon" src="/assets/6bf0276d0f4c3e0c.svg" alt="" aria-hidden="true" /><span
                          >管理员操作日志</span
                        >
                      </p>
                      <p class="checked">
                        <img class="icon" src="/assets/6bf0276d0f4c3e0c.svg" alt="" aria-hidden="true" /><span
                          >Mission 事件日志</span
                        >
                      </p>
                      <p class="checked">
                        <img class="icon" src="/assets/6bf0276d0f4c3e0c.svg" alt="" aria-hidden="true" /><span
                          >异常处置记录</span
                        >
                      </p>
                      <p class="checked">
                        <img class="icon" src="/assets/6bf0276d0f4c3e0c.svg" alt="" aria-hidden="true" /><span
                          >配送安全检查记录</span
                        >
                      </p>
                      <p class="checked">
                        <img class="icon" src="/assets/6bf0276d0f4c3e0c.svg" alt="" aria-hidden="true" /><span
                          >配置变更日志</span
                        >
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  class="button cleanup-button"
                  @click="page.act('查看可清理数据', undefined, '数据清理')"
                  :aria-disabled="!page.isAvailable('查看可清理数据')"
                  :title="page.actionTitle('查看可清理数据')"
                >
                  查看可清理数据
                </button>
              </section>
              <section class="panel export-panel">
                <h2>数据导出安全</h2>
                <div class="rule">
                  <span
                    ><img
                      class="icon"
                      src="/assets/5f9d2ac8a2ef77b9.svg"
                      alt=""
                      aria-hidden="true"
                    />导出必须记录操作人</span
                  ><span class="rule-state"
                    ><span class="switch on" role="img" aria-label="已开启"></span
                  ></span>
                </div>
                <div class="rule">
                  <span
                    ><img
                      class="icon"
                      src="/assets/5f9d2ac8a2ef77b9.svg"
                      alt=""
                      aria-hidden="true"
                    />导出敏感字段默认脱敏</span
                  ><span class="rule-state"
                    ><span class="switch on" role="img" aria-label="已开启"></span
                  ></span>
                </div>
                <label class="export-field"
                  >导出文件有效期<PrototypeControl
                    aria-label="导出文件有效期"
                    v-model="page.form['f8']"
                    mode="text"
                    data-field="f8"
                    :disabled="false || page.busy.value"
                    class="prototype-input" /></label
                ><label class="export-field"
                  >下载次数限制<PrototypeControl
                    aria-label="下载次数限制"
                    v-model="page.form['f9']"
                    mode="text"
                    data-field="f9"
                    :disabled="false || page.busy.value"
                    class="prototype-input"
                /></label>
                <div class="rule">
                  <span>导出文件自动清理</span
                  ><span class="rule-state"
                    ><span class="switch on" role="img" aria-label="已开启"></span
                  ></span>
                </div>
                <div class="rule">
                  <span>大批量导出二次确认</span
                  ><span class="rule-state"
                    ><span class="switch on" role="img" aria-label="已开启"></span
                  ></span>
                </div>
                <div class="rule">
                  <span>导出安全日志需要重新验证身份</span
                  ><span class="rule-state"
                    ><span class="switch on" role="img" aria-label="已开启"></span
                  ></span>
                </div>
                <div class="rule">
                  <span
                    ><img
                      class="icon"
                      src="/assets/5f9d2ac8a2ef77b9.svg"
                      alt=""
                      aria-hidden="true"
                    />普通用户数据禁止跨账号导出</span
                  ><span class="rule-state"
                    ><span class="switch on" role="img" aria-label="已开启"></span
                  ></span>
                </div>
              </section>
              <section class="panel storage-warnings">
                <h2>存储空间告警</h2>
                <dl class="warning-levels">
                  <div class="kv">
                    <dt>使用率达到 70%：</dt>
                    <dd><span class="tag amber">重要提醒</span></dd>
                  </div>
                  <div class="kv">
                    <dt>使用率达到 85%：</dt>
                    <dd><span class="tag orange">高优先级告警</span></dd>
                  </div>
                  <div class="kv">
                    <dt>使用率达到 95%：</dt>
                    <dd><span class="tag red">限制部分非关键上传</span></dd>
                  </div>
                </dl>
                <dl class="warning-levels">
                  <div class="kv">
                    <dt>备份空间不足：</dt>
                    <dd><span class="tag gray">通知系统管理员</span></dd>
                  </div>
                  <div class="kv">
                    <dt>日志写入失败：</dt>
                    <dd><span class="tag red">立即高优先级告警</span></dd>
                  </div>
                  <div class="kv">
                    <dt>数据库容量异常：</dt>
                    <dd><span class="tag red">立即通知管理员</span></dd>
                  </div>
                </dl>
                <div class="current-health">当前状态 <span class="tag green">19%，空间充足</span></div>
              </section>
            </div>
          </div>
          <section class="panel recent-tasks">
            <h2>近期数据任务</h2>
            <button
              type="button"
              class="button text-link task-link"
              @click="page.act('查看全部任务', undefined, '近期数据任务')"
              :aria-disabled="!page.isAvailable('查看全部任务')"
              :title="page.actionTitle('查看全部任务')"
            >
              查看全部任务 <img class="icon" src="/assets/899d43179034112e.svg" alt="" aria-hidden="true" />
            </button>
            <div class="table-scroll" tabindex="0" role="region" aria-label="执行时间表格，窄屏可横向滚动">
              <el-table
                class="prototype-table"
                :data="page.tables.value[2] || []"
                row-key="id"
                empty-text="暂无符合条件的记录"
                :row-class-name="page.rowClass"
                ><el-table-column label="执行时间" min-width="140"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[0] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[0] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[0] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[0] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="任务类型" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[1] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[1] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[1] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[1] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="处理范围" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[2] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[2] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[2] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[2] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="结果" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="green-text">{{ row.values[3] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="green-text">{{ row.values[3] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="green-text">{{ row.values[3] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="green-text">{{ row.values[3] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="执行方式" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[4] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[4] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[4] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[4] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="操作人" min-width="135"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[5] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[5] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[5] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[5] }}</div></template
                    ></template
                  ></el-table-column
                ></el-table
              >
            </div>
          </section>
        </main>
        <footer class="save-footer">
          <div>
            <span>当前无未保存修改</span><span>上次保存： <time>2026-09-07 09:38:16</time></span
            ><span>保存人： 系统管理员</span>
          </div>
          <div>
            <button
              type="button"
              class="button"
              @click="page.act('恢复未保存内容', undefined, '系统设置')"
              :aria-disabled="!page.isAvailable('恢复未保存内容')"
              :title="page.actionTitle('恢复未保存内容')"
            >
              恢复未保存内容</button
            ><button
              type="button"
              class="button primary"
              @click="page.act('保存日志与数据设置', undefined, '系统设置')"
              :aria-disabled="!page.isAvailable('保存日志与数据设置')"
              :title="page.actionTitle('保存日志与数据设置')"
              :disabled="page.busy.value"
            >
              保存日志与数据设置
            </button>
          </div>
        </footer>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
