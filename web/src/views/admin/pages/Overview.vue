<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
import AdminGeographicMap from '@/components/AdminGeographicMap.vue'
import { useAdminMaps } from '@/composables/useAdminMaps'
const page = usePrototypePage('overview')
const geography = useAdminMaps('overview')
</script>
<template>
  <div class="prototype-page theme-d0bfefe324" data-page="overview">
    <div class="workspace admin-page-frame">
      <main class="admin-page-main">
        <section class="page-heading">
          <div>
            <h1>系统管理总览</h1>
            <p>集中查看平台账号、设备、站点、Mission 与系统安全状态。</p>
          </div>
          <div class="heading-actions">
            <span class="last-update"
              >最后更新：<time datetime="2026-09-03T10:28:36">2026-09-03 10:28:36</time></span
            ><button
              type="button"
              class="refresh-button"
              @click="page.act('刷新数据', undefined, '系统管理总览')"
              :aria-disabled="!page.isAvailable('刷新数据')"
              :title="page.actionTitle('刷新数据')"
            >
              <img
                class="icon"
                src="/assets/f7208f561dd104e8.svg"
                alt=""
                aria-hidden="true"
              />刷新数据</button
            ><button
              type="button"
              class="demo-button"
              @click="page.act('演示数据', undefined, '系统管理总览')"
              :aria-disabled="!page.isAvailable('演示数据')"
              :title="page.actionTitle('演示数据')"
            >
              演示数据
            </button>
          </div>
        </section>
        <section class="stats" aria-label="平台关键指标">
          <article class="stat-card">
            <span class="stat-icon blue"
              ><img class="icon" src="/assets/8395c7d2ccfdc53e.svg" alt="" aria-hidden="true"
            /></span>
            <div class="stat-info">
              <h2>平台账号</h2>
              <strong>{{ page.stat(0) }}</strong>
              <p><span>普通用户 30</span><span>调度运营 6</span><span>待审核 2</span></p>
            </div>
          </article>
          <article class="stat-card">
            <span class="stat-icon orange"
              ><img class="icon" src="/assets/1c0e7db13b39f900.svg" alt="" aria-hidden="true"
            /></span>
            <div class="stat-info">
              <h2>站点与节点</h2>
              <strong>{{ page.stat(1) }}</strong>
              <p><span>配送站 2</span><span>收货节点 6</span></p>
            </div>
          </article>
          <article class="stat-card">
            <span class="stat-icon orange"
              ><img class="icon" src="/assets/4189b8d18819fb48.svg" alt="" aria-hidden="true"
            /></span>
            <div class="stat-info">
              <h2>无人机与 Agent</h2>
              <strong>{{ page.stat(2) }}</strong>
              <p><span>无人机在线 1</span><span>Agent 在线 1</span></p>
            </div>
          </article>
          <article class="stat-card">
            <span class="stat-icon green"
              ><img class="icon" src="/assets/b0b417221d90f35b.svg" alt="" aria-hidden="true"
            /></span>
            <div class="stat-info">
              <h2>今日 Mission</h2>
              <strong>{{ page.stat(3) }}</strong>
              <p><span>执行中 1</span><span>已完成 8</span><span>异常 3</span></p>
            </div>
          </article>
        </section>
        <div class="activity-layout">
          <section class="panel live-overview" aria-labelledby="live-title">
            <h2 id="live-title">实时任务概览</h2>
            <AdminGeographicMap
              :scene="geography.scene.value"
              :status="geography.status.value"
              :options="geography.options.value"
              :selection="geography.selection.value"
              :loading="geography.inventory.loading.value"
              @select="geography.select"
              @refresh="geography.refresh"
              overview
            />
            <dl class="admin-map-summary">
              <div>
                <dt>Mission</dt>
                <dd>{{ geography.activeMission.value?.mission.mission_id || '暂无执行任务' }}</dd>
              </div>
              <div>
                <dt>配送路线</dt>
                <dd>
                  {{
                    geography.activeMission.value
                      ? (geography.inventory.value.value?.stations.find(
                          (s) => s.station_id === geography.activeMission.value?.order.station_id,
                        )?.station_name || geography.activeMission.value.order.station_id) +
                        ' → ' +
                        (geography.inventory.value.value?.nodes.find(
                          (n) => n.node_id === geography.activeMission.value?.order.node_id,
                        )?.node_name || geography.activeMission.value.order.node_id)
                      : '--'
                  }}
                </dd>
              </div>
              <div>
                <dt>当前阶段</dt>
                <dd>
                  {{
                    geography.activeMission.value
                      ? geography.missionLabels[geography.activeMission.value.mission.status]
                      : '--'
                  }}
                </dd>
              </div>
              <div>
                <dt>最近位置回传</dt>
                <dd>
                  {{
                    geography.activeMission.value?.track.at(-1)?.captured_at
                      ? new Date(geography.activeMission.value.track.at(-1)!.captured_at).toLocaleString(
                          'zh-CN',
                          { hour12: false },
                        )
                      : '--'
                  }}
                </dd>
              </div>
            </dl>
          </section>
          <div class="activity-right">
            <section class="panel mission-panel" aria-labelledby="missions-title">
              <div class="section-heading">
                <h2 id="missions-title">执行任务动态</h2>
                <button
                  type="button"
                  class="text-link"
                  @click="page.act('查看全部', undefined, '今日 Mission 动态')"
                  :aria-disabled="!page.isAvailable('查看全部')"
                  :title="page.actionTitle('查看全部')"
                >
                  查看全部
                </button>
              </div>
              <ol class="mission-list">
                <li
                  v-for="item in geography.activeMissions.value"
                  :key="item.mission.mission_id"
                  class="mission-row green"
                >
                  <time>{{
                    new Date(item.mission.updated_at).toLocaleTimeString('zh-CN', { hour12: false })
                  }}</time>
                  <i class="timeline-dot" aria-hidden="true"></i>
                  <div class="mission-copy">
                    <div class="mission-title">
                      <span>{{ item.mission.mission_id }}</span
                      ><span class="state green">{{ geography.missionLabels[item.mission.status] }}</span>
                    </div>
                    <p>
                      {{
                        geography.inventory.value.value?.stations.find(
                          (s) => s.station_id === item.order.station_id,
                        )?.station_name || item.order.station_id
                      }}
                      <span class="route-arrow">→</span
                      >{{
                        geography.inventory.value.value?.nodes.find((n) => n.node_id === item.order.node_id)
                          ?.node_name || item.order.node_id
                      }}
                    </p>
                  </div>
                  <span class="mission-device">{{ item.mission.drone_id }}</span>
                </li>
                <li v-if="!geography.activeMissions.value.length" class="admin-map-empty">暂无执行任务</li>
              </ol>
            </section>
            <section class="panel pending-panel" aria-labelledby="pending-title">
              <div class="section-heading">
                <h2 id="pending-title">待处理事项</h2>
                <button
                  type="button"
                  class="text-link"
                  @click="page.act('查看全部', undefined, '待处理事项')"
                  :aria-disabled="!page.isAvailable('查看全部')"
                  :title="page.actionTitle('查看全部')"
                >
                  查看全部
                </button>
              </div>
              <div class="pending-grid">
                <article class="pending-card orange">
                  <div class="pending-count">
                    <img class="icon" src="/assets/22f334da7e0db0c8.svg" alt="" aria-hidden="true" /><strong
                      >2</strong
                    >
                  </div>
                  <h3>运营注册申请</h3>
                  <p>待审核运营商申请</p>
                  <button
                    type="button"
                    class="handle-button"
                    @click="page.act('去处理', undefined, '运营注册申请')"
                    :aria-disabled="!page.isAvailable('去处理')"
                    :title="page.actionTitle('去处理')"
                  >
                    去处理
                  </button>
                </article>
                <article class="pending-card amber">
                  <div class="pending-count">
                    <img class="icon" src="/assets/e2dd6ce3f401d86c.svg" alt="" aria-hidden="true" /><strong
                      >1</strong
                    >
                  </div>
                  <h3>设备异常</h3>
                  <p>设备离线总告警</p>
                  <button
                    type="button"
                    class="handle-button"
                    @click="page.act('去处理', undefined, '设备异常')"
                    :aria-disabled="!page.isAvailable('去处理')"
                    :title="page.actionTitle('去处理')"
                  >
                    去处理
                  </button>
                </article>
                <article class="pending-card red">
                  <div class="pending-count">
                    <img class="icon" src="/assets/22e6e8595fd9962d.svg" alt="" aria-hidden="true" /><strong
                      >1</strong
                    >
                  </div>
                  <h3>高优先级告警</h3>
                  <p>需要立即关注处理</p>
                  <button
                    type="button"
                    class="handle-button"
                    @click="page.act('去处理', undefined, '高优先级告警')"
                    :aria-disabled="!page.isAvailable('去处理')"
                    :title="page.actionTitle('去处理')"
                  >
                    去处理
                  </button>
                </article>
              </div>
            </section>
          </div>
        </div>
        <div class="monitoring-layout">
          <section class="panel devices-panel" aria-labelledby="devices-title">
            <h2 id="devices-title">设备运行状态</h2>
            <div class="table-scroll" tabindex="0" role="region" aria-label="设备运行状态表">
              <el-table
                class="devices-table prototype-table"
                :data="page.tables.value[0] || []"
                row-key="id"
                empty-text="暂无符合条件的记录"
                :row-class-name="page.rowClass"
                ><el-table-column label="设备编号" min-width="130"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[0] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[0] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="设备类型" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[1] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[1] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="绑定关系" min-width="130"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[2] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[2] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="所属站点" min-width="130"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="在线状态" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="status-online"><i></i>{{ row.values[4] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="status-online"><i></i>{{ row.values[4] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="电量" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="battery"
                          ><img
                            class="icon"
                            src="/assets/bc0ba74d9576648d.svg"
                            alt=""
                            aria-hidden="true"
                          /><span>{{ row.values[5] }}</span></span
                        >
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="battery"
                          ><img
                            class="icon"
                            src="/assets/bc0ba74d9576648d.svg"
                            alt=""
                            aria-hidden="true"
                          /><span>{{ row.values[5] }}</span></span
                        >
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="最后心跳" min-width="140"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="操作" min-width="135"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[7] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[7] }}
                        </button>
                      </div></template
                    ></template
                  ></el-table-column
                ></el-table
              >
            </div>
          </section>
          <section class="panel security-panel" aria-labelledby="security-title">
            <h2 id="security-title">系统安全概览</h2>
            <div class="security-grid">
              <article class="security-card blue">
                <div class="security-metric">
                  <span class="security-icon"
                    ><img class="icon" src="/assets/dc927f8ae9e7fef1.svg" alt="" aria-hidden="true"
                  /></span>
                  <div>
                    <h3>登录审计</h3>
                    <strong>{{ page.stat(4) }}</strong>
                    <p>今日登录次数</p>
                  </div>
                </div>
                <img
                  class="sparkline"
                  src="/assets/ba54e8bbd20236f5.svg"
                  alt="登录审计趋势，按参考图曲线绘制"
                />
              </article>
              <article class="security-card orange">
                <div class="security-metric">
                  <span class="security-icon"
                    ><img class="icon" src="/assets/83027638f7b30354.svg" alt="" aria-hidden="true"
                  /></span>
                  <div>
                    <h3>异常告警</h3>
                    <strong>{{ page.stat(5) }}</strong>
                    <p>今日新增告警</p>
                  </div>
                </div>
                <img
                  class="sparkline"
                  src="/assets/f6d5a724dc2f1738.svg"
                  alt="异常告警趋势，按参考图曲线绘制"
                />
              </article>
              <article class="security-card green">
                <div class="security-metric">
                  <span class="security-icon"
                    ><img class="icon" src="/assets/84e3638fbbb47169.svg" alt="" aria-hidden="true"
                  /></span>
                  <div>
                    <h3>权限变更</h3>
                    <strong>{{ page.stat(6) }}</strong>
                    <p>今日变更次数</p>
                  </div>
                </div>
                <img
                  class="sparkline"
                  src="/assets/eda68516d66c8164.svg"
                  alt="权限变更趋势，按参考图曲线绘制"
                />
              </article>
            </div>
          </section>
        </div>
        <section class="panel logs-panel" aria-labelledby="logs-title">
          <div class="section-heading">
            <h2 id="logs-title">近期系统日志</h2>
            <button
              type="button"
              class="text-link"
              @click="page.act('查看全部日志', undefined, '近期系统日志')"
              :aria-disabled="!page.isAvailable('查看全部日志')"
              :title="page.actionTitle('查看全部日志')"
            >
              查看全部日志
            </button>
          </div>
          <div class="table-scroll" tabindex="0" role="region" aria-label="近期系统日志表">
            <el-table
              class="logs-table prototype-table"
              :data="page.tables.value[1] || []"
              row-key="id"
              empty-text="暂无符合条件的记录"
              :row-class-name="page.rowClass"
              ><el-table-column label="时间" min-width="140"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <time>{{ row.values[0] }}</time>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <time>{{ row.values[0] }}</time>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <time>{{ row.values[0] }}</time>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <time>{{ row.values[0] }}</time>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <time>{{ row.values[0] }}</time>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="级别" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <span class="log-level info">{{ row.values[1] }}</span>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <span class="log-level warning">{{ row.values[1] }}</span>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <span class="log-level error">{{ row.values[1] }}</span>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <span class="log-level info">{{ row.values[1] }}</span>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <span class="log-level info">{{ row.values[1] }}</span>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="模块" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">{{ row.values[2] }}</div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">{{ row.values[2] }}</div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">{{ row.values[2] }}</div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">{{ row.values[2] }}</div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">{{ row.values[2] }}</div></template
                  ></template
                ></el-table-column
              ><el-table-column label="操作内容" min-width="135"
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
                  ></template
                ></el-table-column
              ><el-table-column label="操作人" min-width="135"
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
                  ></template
                ></el-table-column
              ><el-table-column label="来源 IP" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">{{ row.values[5] }}</div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">{{ row.values[5] }}</div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">{{ row.values[5] }}</div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">{{ row.values[5] }}</div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">{{ row.values[5] }}</div></template
                  ></template
                ></el-table-column
              ></el-table
            >
          </div>
        </section>
      </main>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
