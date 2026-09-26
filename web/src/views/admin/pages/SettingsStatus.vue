<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('settings-status')
</script>
<template>
  <div class="prototype-page theme-4b36146972 main-page status-page" data-page="settings-status">
    <div class="app-shell admin-page-frame">
      <div class="main-shell admin-page-frame">
        <main class="workspace admin-page-main">
          <div class="page-heading">
            <div>
              <h1>系统设置</h1>
              <p>配置平台基础信息、配送业务规则、通知方式与系统安全策略。</p>
            </div>
            <div class="page-actions">
              <button
                type="button"
                class="button"
                @click="page.act('导出状态报告', undefined, '系统设置')"
                :aria-disabled="!page.isAvailable('导出状态报告')"
                :title="page.actionTitle('导出状态报告')"
              >
                导出状态报告</button
              ><button
                type="button"
                class="button primary"
                @click="page.act('立即刷新', undefined, '系统设置')"
                :aria-disabled="!page.isAvailable('立即刷新')"
                :title="page.actionTitle('立即刷新')"
                :disabled="page.busy.value"
              >
                立即刷新
              </button>
            </div>
          </div>
          <div class="status-refresh">
            最后更新：2026-09-07 10:28:36
            <span
              >自动刷新：<span class="switch-group"
                ><PrototypeControl
                  class=""
                  aria-label="自动刷新"
                  v-model="page.form['f0']"
                  mode="switch"
                  data-field="f0"
                  :disabled="false || page.busy.value"
                /><span>开启</span></span
              ></span
            ><span>刷新频率：30秒</span>
          </div>
          <div class="status-layout">
            <nav class="settings-tabs" aria-label="系统设置分类">
              <button type="button" class="button settings-tab" @click="page.go('settings-basic')">
                <span>基础信息</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-delivery')">
                <span>配送业务规则</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-notifications')">
                <img src="/assets/4071070267b8a645.svg" class="" alt="" /><span>通知设置</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-security')">
                <img src="/assets/a5d2dc4cde8b1777.svg" class="" alt="" /><span>账号安全</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-data')">
                <img src="/assets/e7a3778e29cd7977.svg" class="" alt="" /><span>日志与数据</span></button
              ><button type="button" class="button settings-tab active" @click="page.go('settings-status')">
                <img src="/assets/526fd0399692bfe1.svg" class="" alt="" /><span>系统状态</span>
              </button>
            </nav>
            <div class="status-content">
              <section class="overall-status">
                <img src="/assets/5d873812cf21a1bc.svg" class="large-shield" alt="" />
                <div class="overall-copy">
                  <h2>系统整体运行正常</h2>
                  <p>
                    当前核心服务可用，未检测到需要立即处理的系统级故障。
                    <span class="tag blue">演示环境</span>
                  </p>
                </div>
                <dl>
                  <div>
                    <dt>系统版本</dt>
                    <dd>v0.1.0</dd>
                  </div>
                  <div>
                    <dt>运行环境</dt>
                    <dd>比赛演示环境</dd>
                  </div>
                  <div>
                    <dt>运行时长</dt>
                    <dd>128 天</dd>
                  </div>
                  <div>
                    <dt>最近启动</dt>
                    <dd>2026-05-02 08:00</dd>
                  </div>
                  <div>
                    <dt>最后检查</dt>
                    <dd>2026-09-07 10:28:36</dd>
                  </div>
                </dl>
              </section>
              <div class="status-stats">
                <article class="status-stat">
                  <img src="/assets/9985fbdcc7e0024d.svg" class="" alt="" />
                  <div>
                    <h2>核心服务</h2>
                    <p><strong>6 / 6</strong> <span class="green-text">正常</span></p>
                  </div>
                </article>
                <article class="status-stat">
                  <img src="/assets/6c4df1b62529c2e5.svg" class="" alt="" />
                  <div>
                    <h2>后台任务</h2>
                    <p><strong>4 / 4</strong> <span class="green-text">正常</span></p>
                  </div>
                </article>
                <article class="status-stat">
                  <img src="/assets/87d7ab799a0421aa.svg" class="" alt="" />
                  <div>
                    <h2>设备连接</h2>
                    <p><strong>1 个</strong><span>真实 Agent 在线</span></p>
                  </div>
                </article>
                <article class="status-stat">
                  <img src="/assets/4071070267b8a645.svg" class="" alt="" />
                  <div>
                    <h2>当前告警</h2>
                    <p><strong>2 条</strong><span>中等 1 | 低 1</span></p>
                  </div>
                </article>
                <article class="status-stat">
                  <img src="/assets/6864004d1eda8269.svg" class="" alt="" />
                  <div>
                    <h2>存储使用量</h2>
                    <p><strong>19%</strong><span>9.36GB / 50GB</span></p>
                  </div>
                </article>
              </div>
              <div class="status-row-services">
                <section class="panel core-services">
                  <div class="panel-title">
                    <h2>核心服务</h2>
                    <button
                      type="button"
                      class="button text-button small-outline"
                      @click="page.act('运行健康检查', undefined, '核心服务')"
                      :aria-disabled="!page.isAvailable('运行健康检查')"
                      :title="page.actionTitle('运行健康检查')"
                    >
                      运行健康检查
                    </button>
                  </div>
                  <div
                    class="table-scroll"
                    tabindex="0"
                    aria-label="服务名称、服务说明、当前状态、响应时间、最近检查表格，可横向滚动"
                  >
                    <el-table
                      class="core-service-table prototype-table"
                      :data="page.tables.value[0] || []"
                      row-key="id"
                      empty-text="暂无符合条件的记录"
                      :row-class-name="page.rowClass"
                      ><el-table-column label="服务名称" min-width="85"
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
                          ><template v-if="row.variant === 5"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="服务说明" min-width="180"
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
                          ><template v-if="row.variant === 5"
                            ><div class="prototype-cell">{{ row.values[1] }}</div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="当前状态" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">
                              <span class="good-item"
                                ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span>{{
                                  row.values[2]
                                }}</span></span
                              >
                            </div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">
                              <span class="good-item"
                                ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span>{{
                                  row.values[2]
                                }}</span></span
                              >
                            </div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">
                              <span class="good-item"
                                ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span>{{
                                  row.values[2]
                                }}</span></span
                              >
                            </div></template
                          ><template v-if="row.variant === 3"
                            ><div class="prototype-cell">
                              <span class="good-item"
                                ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span>{{
                                  row.values[2]
                                }}</span></span
                              >
                            </div></template
                          ><template v-if="row.variant === 4"
                            ><div class="prototype-cell">
                              <span class="good-item"
                                ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span>{{
                                  row.values[2]
                                }}</span></span
                              >
                            </div></template
                          ><template v-if="row.variant === 5"
                            ><div class="prototype-cell">
                              <span class="good-item"
                                ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span>{{
                                  row.values[2]
                                }}</span></span
                              >
                            </div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="响应时间" min-width="140"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">{{ row.values[3] }}</div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">{{ row.values[3] }}</div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">{{ row.values[3] }}</div></template
                          ><template v-if="row.variant === 3"
                            ><div class="prototype-cell">{{ row.values[3] }}</div></template
                          ><template v-if="row.variant === 4"
                            ><div class="prototype-cell">{{ row.values[3] }}</div></template
                          ><template v-if="row.variant === 5"
                            ><div class="prototype-cell">{{ row.values[3] }}</div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="最近检查" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">{{ row.values[4] }}</div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">{{ row.values[4] }}</div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">{{ row.values[4] }}</div></template
                          ><template v-if="row.variant === 3"
                            ><div class="prototype-cell">{{ row.values[4] }}</div></template
                          ><template v-if="row.variant === 4"
                            ><div class="prototype-cell">{{ row.values[4] }}</div></template
                          ><template v-if="row.variant === 5"
                            ><div class="prototype-cell">{{ row.values[4] }}</div></template
                          ></template
                        ></el-table-column
                      ></el-table
                    >
                  </div>
                </section>
                <section class="panel storage-panel">
                  <div class="panel-title"><h2>数据库与存储</h2></div>
                  <div class="kv-list">
                    <div class="kv-row">
                      <span><img src="/assets/6864004d1eda8269.svg" class="" alt="" />主数据库</span
                      ><span><span class="green-text">正常</span></span>
                    </div>
                    <div class="kv-row">
                      <span><img src="/assets/6864004d1eda8269.svg" class="" alt="" />缓存服务</span
                      ><span><span class="green-text">正常</span></span>
                    </div>
                    <div class="kv-row">
                      <span><img src="/assets/6864004d1eda8269.svg" class="" alt="" />事件数据存储</span
                      ><span><span class="green-text">正常</span></span>
                    </div>
                    <div class="kv-row">
                      <span><img src="/assets/6864004d1eda8269.svg" class="" alt="" />配置存储</span
                      ><span><span class="green-text">正常</span></span>
                    </div>
                  </div>
                  <div class="storage-space">
                    <div class="kv-list">
                      <div class="kv-row"><span>存储使用</span><span>9.36GB / 50GB</span></div>
                      <div class="kv-row"><span>使用率</span><span>19%</span></div>
                    </div>
                    <div class="progress-track"><span style="width: 19%"></span></div>
                  </div>
                </section>
                <section class="panel agent-status-panel">
                  <div class="panel-title"><h2>Agent通信</h2></div>
                  <div
                    class="table-scroll"
                    tabindex="0"
                    aria-label="Agent ID、类型、在线状态、心跳状态表格，可横向滚动"
                  >
                    <el-table
                      class="agents-table prototype-table"
                      :data="page.tables.value[1] || []"
                      row-key="id"
                      empty-text="暂无符合条件的记录"
                      :row-class-name="page.rowClass"
                      ><el-table-column label="Agent ID" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="类型" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">
                              <span class="tag blue">{{ row.values[1] }}</span>
                            </div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">
                              <span class="tag blue">{{ row.values[1] }}</span>
                            </div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">{{ row.values[1] }}</div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="在线状态" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">
                              <span class="tag green">{{ row.values[2] }}</span>
                            </div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">
                              <span class="tag blue">{{ row.values[2] }}</span>
                            </div></template
                          ><template v-if="row.variant === 2"
                            ><div class="prototype-cell">{{ row.values[2] }}</div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="心跳状态" min-width="140"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">
                              <span class="green-text">{{ row.values[3] }}</span>
                            </div></template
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
              </div>
              <div class="status-middle-grid">
                <section class="panel status-notifications">
                  <div class="panel-title"><h2>通知服务</h2></div>
                  <div class="split">
                    <div class="kv-list">
                      <div class="kv-row">
                        <span><img src="/assets/b139999d7c0b0c01.svg" class="" alt="" />站内通知</span
                        ><span><span class="green-text">正常</span></span>
                      </div>
                      <div class="kv-row">
                        <span><img src="/assets/6864004d1eda8269.svg" class="" alt="" />短信通知</span
                        ><span><span class="green-text">正常</span></span>
                      </div>
                      <div class="kv-row">
                        <span><img src="/assets/d394b4ecf62c54a1.svg" class="" alt="" />浏览器通知</span
                        ><span><span class="">未启用</span></span>
                      </div>
                    </div>
                    <div class="kv-list">
                      <div class="kv-row">
                        <span><img src="/assets/39420a1e8fa2edae.svg" class="" alt="" />今日发送</span
                        ><span><span class="">104</span></span>
                      </div>
                      <div class="kv-row">
                        <span><img src="/assets/39420a1e8fa2edae.svg" class="" alt="" />待发送</span
                        ><span><span class="">1</span></span>
                      </div>
                      <div class="kv-row">
                        <span><img src="/assets/e7a3778e29cd7977.svg" class="" alt="" />最近测试</span
                        ><span><span class="green-text">成功</span></span>
                      </div>
                    </div>
                  </div>
                </section>
                <section class="panel background-tasks">
                  <div class="panel-title"><h2>后台任务</h2></div>
                  <div class="status-task-list">
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span>自动备份</span></span
                      ><span class="green-text">成功</span>
                    </div>
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span
                          >设备状态巡检</span
                        ></span
                      ><span class="green-text">成功</span>
                    </div>
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span>数据归档</span></span
                      ><span class="green-text">成功</span>
                    </div>
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span
                          >通知升级检查</span
                        ></span
                      ><span class="green-text">成功</span>
                    </div>
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span
                          >临时文件清理</span
                        ></span
                      ><span class="green-text">成功</span>
                    </div>
                  </div>
                </section>
                <section class="panel alerts-panel">
                  <div class="panel-title">
                    <h2><img src="/assets/e4101c6ac543a6b9.svg" class="" alt="" />当前系统告警</h2>
                  </div>
                  <div
                    class="table-scroll"
                    tabindex="0"
                    aria-label="告警项、等级、状态、触发时间表格，可横向滚动"
                  >
                    <el-table
                      class="alerts-table prototype-table"
                      :data="page.tables.value[2] || []"
                      row-key="id"
                      empty-text="暂无符合条件的记录"
                      :row-class-name="page.rowClass"
                      ><el-table-column label="告警项" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">{{ row.values[0] }}</div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="等级" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">
                              <span class="amber-text">{{ row.values[1] }}</span>
                            </div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">
                              <span class="green-text">{{ row.values[1] }}</span>
                            </div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="状态" min-width="85"
                        ><template #default="{ row }"
                          ><template v-if="row.variant === 0"
                            ><div class="prototype-cell">
                              <span class="amber-text">{{ row.values[2] }}</span>
                            </div></template
                          ><template v-if="row.variant === 1"
                            ><div class="prototype-cell">
                              <span class="tag blue">{{ row.values[2] }}</span>
                            </div></template
                          ></template
                        ></el-table-column
                      ><el-table-column label="触发时间" min-width="140"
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
                <section class="panel status-security">
                  <div class="panel-title">
                    <h2><img src="/assets/d394b4ecf62c54a1.svg" class="" alt="" />系统安全状态</h2>
                  </div>
                  <div class="status-security-list">
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span
                          >账号登录保护</span
                        ></span
                      ><span class="green-text">正常</span>
                    </div>
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span
                          >配置变更审计</span
                        ></span
                      ><span class="green-text">正常</span>
                    </div>
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span
                          >角色权限隔离</span
                        ></span
                      ><span class="green-text">正常</span>
                    </div>
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span>日志写入</span></span
                      ><span class="green-text">正常</span>
                    </div>
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span
                          >管理员二次验证</span
                        ></span
                      ><span class="green-text">已启用</span>
                    </div>
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span>备份加密</span></span
                      ><span class="green-text">已启用</span>
                    </div>
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span
                          >敏感数据脱敏</span
                        ></span
                      ><span class="green-text">已启用</span>
                    </div>
                    <div>
                      <span class="good-item"
                        ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span
                          >核心安全告警</span
                        ></span
                      ><span class="">0</span>
                    </div>
                  </div>
                </section>
              </div>
              <section class="panel status-events">
                <div class="panel-title">
                  <h2>近期系统状态事件</h2>
                  <button
                    type="button"
                    class="button text-button"
                    @click="page.act('查看系统日志 ›', undefined, '近期系统状态事件')"
                    :aria-disabled="!page.isAvailable('查看系统日志 ›')"
                    :title="page.actionTitle('查看系统日志 ›')"
                  >
                    查看系统日志 ›
                  </button>
                </div>
                <div
                  class="table-scroll"
                  tabindex="0"
                  aria-label="时间、对象、事件、等级、结果表格，可横向滚动"
                >
                  <el-table
                    class="status-events-table prototype-table"
                    :data="page.tables.value[3] || []"
                    row-key="id"
                    empty-text="暂无符合条件的记录"
                    :row-class-name="page.rowClass"
                    ><el-table-column label="时间" min-width="140"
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
                    ><el-table-column label="对象" min-width="85"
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
                    ><el-table-column label="事件" min-width="85"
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
                    ><el-table-column label="等级" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="">{{ row.values[3] }}</span>
                          </div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="amber-text">{{ row.values[3] }}</span>
                          </div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="">{{ row.values[3] }}</span>
                          </div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="">{{ row.values[3] }}</span>
                          </div></template
                        ></template
                      ></el-table-column
                    ><el-table-column label="结果" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="green-text">{{ row.values[4] }}</span>
                          </div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="amber-text">{{ row.values[4] }}</span>
                          </div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="green-text">{{ row.values[4] }}</span>
                          </div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="green-text">{{ row.values[4] }}</span>
                          </div></template
                        ></template
                      ></el-table-column
                    ></el-table
                  >
                </div>
              </section>
            </div>
          </div>
        </main>
        <footer class="page-footer">
          <div class="footer-meta">
            <span>最后刷新：2026-09-07 10:28:36</span><span>刷新方式：自动</span
            ><span>状态数据延迟：2 秒</span>
          </div>
          <div class="footer-actions">
            <button
              type="button"
              class="button"
              @click="page.act('运行完整健康检查', undefined, '系统设置')"
              :aria-disabled="!page.isAvailable('运行完整健康检查')"
              :title="page.actionTitle('运行完整健康检查')"
            >
              运行完整健康检查</button
            ><button
              type="button"
              class="button primary"
              @click="page.act('立即刷新状态', undefined, '系统设置')"
              :aria-disabled="!page.isAvailable('立即刷新状态')"
              :title="page.actionTitle('立即刷新状态')"
              :disabled="page.busy.value"
            >
              立即刷新状态
            </button>
          </div>
        </footer>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
