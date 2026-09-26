<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('missions')
</script>
<template>
  <div class="prototype-page theme-781317a3a3" data-page="missions">
    <div class="app admin-page-frame">
      <main class="workspace admin-page-main">
        <div class="page-heading">
          <div>
            <h1>Mission 管理</h1>
            <p class="subtitle">集中查询配送任务、执行状态、关联资源及完整事件记录。</p>
          </div>
          <div class="heading-actions">
            <button
              class="button"
              type="button"
              @click="page.act('导出 Mission', undefined, 'Mission 管理')"
              :aria-disabled="!page.isAvailable('导出 Mission')"
              :title="page.actionTitle('导出 Mission')"
            >
              导出 Mission</button
            ><button
              class="button"
              type="button"
              @click="page.act('刷新状态', undefined, 'Mission 管理')"
              :aria-disabled="!page.isAvailable('刷新状态')"
              :title="page.actionTitle('刷新状态')"
            >
              刷新状态</button
            ><span class="demo-tag">演示数据</span>
          </div>
        </div>
        <section class="metrics" aria-label="Mission 统计">
          <div class="metric">
            <span class="metric-icon"><img src="/assets/087f09e8c52d67de.svg" alt="" /></span>
            <div class="metric-copy">
              <p class="metric-label">全部 Mission</p>
              <p class="metric-value">32</p>
              <p class="metric-note">累计任务记录</p>
            </div>
          </div>
          <div class="metric">
            <span class="metric-icon running"><img src="/assets/2f439a212c447eee.svg" alt="" /></span>
            <div class="metric-copy">
              <p class="metric-label">执行中</p>
              <p class="metric-value">1</p>
              <p class="metric-note">当前正在配送</p>
            </div>
          </div>
          <div class="metric">
            <span class="metric-icon completed"><img src="/assets/45321032af0769d4.svg" alt="" /></span>
            <div class="metric-copy">
              <p class="metric-label">今日已完成</p>
              <p class="metric-value">8</p>
              <p class="metric-note">投件与返航流程已结束</p>
            </div>
          </div>
          <div class="metric">
            <span class="metric-icon error"><img src="/assets/85d3c947b6b4bfbf.svg" alt="" /></span>
            <div class="metric-copy">
              <p class="metric-label">异常任务</p>
              <p class="metric-value">3</p>
              <p class="metric-note">需要查看异常原因</p>
            </div>
          </div>
          <div class="metric">
            <span class="metric-icon stopped"><img src="/assets/5e3c33e50de84102.svg" alt="" /></span>
            <div class="metric-copy">
              <p class="metric-label">已中止</p>
              <p class="metric-value">1</p>
              <p class="metric-note">由运营人员人工中止</p>
            </div>
          </div>
        </section>
        <section class="panel filters" aria-label="Mission 筛选">
          <form class="filter-grid" @submit.prevent="page.query()">
            <label class="search-field"
              ><img src="/assets/cb6488ed1b666cef.svg" alt="" /><PrototypeControl
                class="control prototype-input"
                aria-label="搜索 Mission ID、订单号或操作人"
                placeholder="搜索 Mission ID、订单号或操作人"
                autocomplete="off"
                v-model="page.form['f0']"
                mode="search"
                data-field="f0"
                :disabled="false || page.busy.value" /></label
            ><label class="filter-field"
              ><span>Mission 状态</span
              ><PrototypeControl
                class="control control-select prototype-select"
                v-model="page.form['f1']"
                mode="select"
                data-field="f1"
                :disabled="false || page.busy.value"
                aria-label="Mission 状态全部状态"
                :options="['全部状态']" /></label
            ><label class="filter-field"
              ><span>关联无人机</span
              ><PrototypeControl
                class="control control-select prototype-select"
                v-model="page.form['f2']"
                mode="select"
                data-field="f2"
                :disabled="false || page.busy.value"
                aria-label="关联无人机全部无人机"
                :options="['全部无人机']" /></label
            ><label class="filter-field"
              ><span>所属配送站</span
              ><PrototypeControl
                class="control control-select prototype-select"
                v-model="page.form['f3']"
                mode="select"
                data-field="f3"
                :disabled="false || page.busy.value"
                aria-label="所属配送站全部配送站"
                :options="['全部配送站']" /></label
            ><span class="filter-spacer"></span
            ><label class="filter-field"
              ><span>关联 Agent</span
              ><PrototypeControl
                class="control control-select prototype-select"
                v-model="page.form['f4']"
                mode="select"
                data-field="f4"
                :disabled="false || page.busy.value"
                aria-label="关联 Agent全部 Agent"
                :options="['全部 Agent']" /></label
            ><label class="filter-field"
              ><span>创建人</span
              ><PrototypeControl
                class="control control-select prototype-select"
                v-model="page.form['f5']"
                mode="select"
                data-field="f5"
                :disabled="false || page.busy.value"
                aria-label="创建人全部创建人"
                :options="['全部创建人']"
            /></label>
            <div class="filter-field date-field">
              <span>时间范围</span>
              <div class="control date-range">
                <PrototypeControl
                  aria-label="开始日期"
                  placeholder="开始日期"
                  v-model="page.form['f6']"
                  mode="text"
                  data-field="f6"
                  :disabled="false || page.busy.value"
                  class="prototype-input"
                /><span aria-hidden="true">—</span
                ><PrototypeControl
                  aria-label="结束日期"
                  placeholder="结束日期"
                  v-model="page.form['f7']"
                  mode="text"
                  data-field="f7"
                  :disabled="false || page.busy.value"
                  class="prototype-input"
                /><img src="/assets/eef313bfd7cc7bb4.svg" alt="" />
              </div>
            </div>
            <label class="filter-field"
              ><span>任务结果</span
              ><PrototypeControl
                class="control control-select prototype-select"
                v-model="page.form['f8']"
                mode="select"
                data-field="f8"
                :disabled="false || page.busy.value"
                aria-label="任务结果全部结果"
                :options="['全部结果']"
            /></label>
            <div class="filter-actions">
              <button
                class="button primary"
                type="button"
                @click="page.act('查询', undefined, '')"
                :aria-disabled="!page.isAvailable('查询')"
                :title="page.actionTitle('查询')"
                :disabled="page.busy.value"
              >
                查询</button
              ><button
                class="button"
                type="button"
                @click="page.act('重置', undefined, '')"
                :aria-disabled="!page.isAvailable('重置')"
                :title="page.actionTitle('重置')"
              >
                重置</button
              ><span class="mission-count">{{ page.countLabel('共 32 条 Mission') }}</span>
            </div>
          </form>
        </section>
        <section class="panel mission-list" aria-labelledby="mission-list-title">
          <div class="panel-heading">
            <h2 id="mission-list-title">Mission 列表</h2>
            <div class="sync">
              <span class="dot"></span><span>数据同步正常</span
              ><time datetime="2026-09-03T10:28:36">最后同步：2026-09-03 10:28:36</time>
            </div>
          </div>
          <div class="table-scroll" tabindex="0" role="region" aria-label="Mission 列表，可横向滚动">
            <el-table
              class="mission-table prototype-table"
              :data="page.tables.value[0] || []"
              row-key="id"
              empty-text="暂无符合条件的记录"
              :row-class-name="page.rowClass"
              ><el-table-column label="Mission 信息" min-width="180"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <div class="mission-info">
                        <span class="row-icon"><img src="/assets/087f09e8c52d67de.svg" alt="" /></span>
                        <div class="mission-identity">
                          <div class="mission-id">{{ row.values[0] }}</div>
                          <div class="mini-progress" aria-label="任务进度 48%">
                            <span class="track"><i></i></span
                            ><span class="progress-text">{{ row.values[1] }}</span>
                          </div>
                        </div>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <div class="mission-info">
                        <span class="row-icon"><img src="/assets/087f09e8c52d67de.svg" alt="" /></span>
                        <div class="mission-identity">
                          <div class="mission-id">{{ row.values[0] }}</div>
                          <div class="mini-progress" aria-label="任务进度 100%">
                            <span class="track"><i></i></span
                            ><span class="progress-text">{{ row.values[1] }}</span>
                          </div>
                        </div>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <div class="mission-info">
                        <span class="row-icon"><img src="/assets/087f09e8c52d67de.svg" alt="" /></span>
                        <div class="mission-identity">
                          <div class="mission-id">{{ row.values[0] }}</div>
                          <div class="mini-progress" aria-label="任务进度 62%">
                            <span class="track"><i></i></span
                            ><span class="progress-text">{{ row.values[1] }}</span>
                          </div>
                        </div>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <div class="mission-info">
                        <span class="row-icon"><img src="/assets/087f09e8c52d67de.svg" alt="" /></span>
                        <div class="mission-identity">
                          <div class="mission-id">{{ row.values[0] }}</div>
                          <div class="mini-progress" aria-label="任务进度 35%">
                            <span class="track"><i></i></span
                            ><span class="progress-text">{{ row.values[1] }}</span>
                          </div>
                        </div>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <div class="mission-info">
                        <span class="row-icon"><img src="/assets/087f09e8c52d67de.svg" alt="" /></span>
                        <div class="mission-identity">
                          <div class="mission-id">{{ row.values[0] }}</div>
                          <div class="mini-progress" aria-label="任务进度 100%">
                            <span class="sim-tag">{{ row.values[1] }}</span
                            ><span class="track"><i></i></span
                            ><span class="progress-text">{{ row.values[2] }}</span>
                          </div>
                        </div>
                      </div>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="关联订单" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <div class="order-info">
                        <button
                          type="button"
                          class="data-link"
                          @click="page.act('CYXD202609030008', row.id, '')"
                          :aria-disabled="!page.isAvailable('CYXD202609030008')"
                          :title="page.actionTitle('CYXD202609030008')"
                        >
                          {{ row.values[2] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('文件资料', row.id, '')"
                          :aria-disabled="!page.isAvailable('文件资料')"
                          :title="page.actionTitle('文件资料')"
                        >
                          {{ row.values[3] }}
                        </button>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <div class="order-info">
                        <button
                          type="button"
                          class="data-link"
                          @click="page.act('CYXD202609030007', row.id, '')"
                          :aria-disabled="!page.isAvailable('CYXD202609030007')"
                          :title="page.actionTitle('CYXD202609030007')"
                        >
                          {{ row.values[2] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('生活物资', row.id, '')"
                          :aria-disabled="!page.isAvailable('生活物资')"
                          :title="page.actionTitle('生活物资')"
                        >
                          {{ row.values[3] }}
                        </button>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <div class="order-info">
                        <button
                          type="button"
                          class="data-link"
                          @click="page.act('CYXD202609030006', row.id, '')"
                          :aria-disabled="!page.isAvailable('CYXD202609030006')"
                          :title="page.actionTitle('CYXD202609030006')"
                        >
                          {{ row.values[2] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('文件资料', row.id, '')"
                          :aria-disabled="!page.isAvailable('文件资料')"
                          :title="page.actionTitle('文件资料')"
                        >
                          {{ row.values[3] }}
                        </button>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <div class="order-info">
                        <button
                          type="button"
                          class="data-link"
                          @click="page.act('CYXD202609030005', row.id, '')"
                          :aria-disabled="!page.isAvailable('CYXD202609030005')"
                          :title="page.actionTitle('CYXD202609030005')"
                        >
                          {{ row.values[2] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('生活物资', row.id, '')"
                          :aria-disabled="!page.isAvailable('生活物资')"
                          :title="page.actionTitle('生活物资')"
                        >
                          {{ row.values[3] }}
                        </button>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <div class="order-info">
                        <button
                          type="button"
                          class="data-link"
                          @click="page.act('SIM-ORDER-004', row.id, '')"
                          :aria-disabled="!page.isAvailable('SIM-ORDER-004')"
                          :title="page.actionTitle('SIM-ORDER-004')"
                        >
                          {{ row.values[3] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('生活物资', row.id, '')"
                          :aria-disabled="!page.isAvailable('生活物资')"
                          :title="page.actionTitle('生活物资')"
                        >
                          {{ row.values[4] }}
                        </button>
                      </div>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="配送路线" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <div class="route">
                        <div>{{ row.values[4] }}</div>
                        <div>
                          <span class="route-arrow" aria-hidden="true">{{ row.values[5] }}</span
                          >{{ row.values[6] }}
                        </div>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <div class="route">
                        <div>{{ row.values[4] }}</div>
                        <div>
                          <span class="route-arrow" aria-hidden="true">{{ row.values[5] }}</span
                          >{{ row.values[6] }}
                        </div>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <div class="route">
                        <div>{{ row.values[4] }}</div>
                        <div>
                          <span class="route-arrow" aria-hidden="true">{{ row.values[5] }}</span
                          >{{ row.values[6] }}
                        </div>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <div class="route">
                        <div>{{ row.values[4] }}</div>
                        <div>
                          <span class="route-arrow" aria-hidden="true">{{ row.values[5] }}</span
                          >{{ row.values[6] }}
                        </div>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <div class="route">
                        <div>{{ row.values[5] }}</div>
                        <div>
                          <span class="route-arrow" aria-hidden="true">{{ row.values[6] }}</span
                          >{{ row.values[7] }}
                        </div>
                      </div>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="无人机 / Agent" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <div class="device">
                        <span class="dot"></span
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('UAV-01', row.id, '')"
                          :aria-disabled="!page.isAvailable('UAV-01')"
                          :title="page.actionTitle('UAV-01')"
                        >
                          {{ row.values[7] }}
                        </button>
                      </div>
                      <div class="device">
                        <span class="dot"></span
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('AGENT-01', row.id, '')"
                          :aria-disabled="!page.isAvailable('AGENT-01')"
                          :title="page.actionTitle('AGENT-01')"
                        >
                          {{ row.values[8] }}
                        </button>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <div class="device">
                        <span class="dot"></span
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('UAV-01', row.id, '')"
                          :aria-disabled="!page.isAvailable('UAV-01')"
                          :title="page.actionTitle('UAV-01')"
                        >
                          {{ row.values[7] }}
                        </button>
                      </div>
                      <div class="device">
                        <span class="dot"></span
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('AGENT-01', row.id, '')"
                          :aria-disabled="!page.isAvailable('AGENT-01')"
                          :title="page.actionTitle('AGENT-01')"
                        >
                          {{ row.values[8] }}
                        </button>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <div class="device">
                        <span class="dot"></span
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('UAV-01', row.id, '')"
                          :aria-disabled="!page.isAvailable('UAV-01')"
                          :title="page.actionTitle('UAV-01')"
                        >
                          {{ row.values[7] }}
                        </button>
                      </div>
                      <div class="device">
                        <span class="dot"></span
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('AGENT-01', row.id, '')"
                          :aria-disabled="!page.isAvailable('AGENT-01')"
                          :title="page.actionTitle('AGENT-01')"
                        >
                          {{ row.values[8] }}
                        </button>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <div class="device">
                        <span class="dot"></span
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('UAV-01', row.id, '')"
                          :aria-disabled="!page.isAvailable('UAV-01')"
                          :title="page.actionTitle('UAV-01')"
                        >
                          {{ row.values[7] }}
                        </button>
                      </div>
                      <div class="device">
                        <span class="dot"></span
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('AGENT-01', row.id, '')"
                          :aria-disabled="!page.isAvailable('AGENT-01')"
                          :title="page.actionTitle('AGENT-01')"
                        >
                          {{ row.values[8] }}
                        </button>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <div class="device">
                        <span class="dot"></span
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('UAV-SIM-02', row.id, '')"
                          :aria-disabled="!page.isAvailable('UAV-SIM-02')"
                          :title="page.actionTitle('UAV-SIM-02')"
                        >
                          {{ row.values[8] }}
                        </button>
                      </div>
                      <div class="device">
                        <span class="dot"></span
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('AGENT-SIM-02', row.id, '')"
                          :aria-disabled="!page.isAvailable('AGENT-SIM-02')"
                          :title="page.actionTitle('AGENT-SIM-02')"
                        >
                          {{ row.values[9] }}
                        </button>
                      </div>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="当前阶段" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <div class="stage stage-blue">{{ row.values[9] }}</div>
                      <div class="stage-progress" aria-label="当前阶段进度 48%">
                        <span class="track"><i></i></span
                        ><span class="progress-text">{{ row.values[10] }}</span>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <div class="stage stage-green">{{ row.values[9] }}</div>
                      <div class="stage-progress" aria-label="当前阶段进度 100%">
                        <span class="track"><i></i></span
                        ><span class="progress-text">{{ row.values[10] }}</span>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <div class="stage stage-red">{{ row.values[9] }}</div>
                      <div class="stage-progress" aria-label="当前阶段进度 62%">
                        <span class="track"><i></i></span
                        ><span class="progress-text">{{ row.values[10] }}</span>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <div class="stage stage-orange">{{ row.values[9] }}</div>
                      <div class="stage-progress" aria-label="当前阶段进度 35%">
                        <span class="track"><i></i></span
                        ><span class="progress-text">{{ row.values[10] }}</span>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <div class="stage stage-green">{{ row.values[10] }}</div>
                      <div class="stage-progress" aria-label="当前阶段进度 100%">
                        <span class="track"><i></i></span
                        ><span class="progress-text">{{ row.values[11] }}</span>
                      </div>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="任务结果" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell result-cell">
                      <span class="status blue">{{ row.values[11] }}</span>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell result-cell">
                      <span class="status green">{{ row.values[11] }}</span>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell result-cell">
                      <span class="status red">{{ row.values[11] }}</span>
                      <div class="result-reason red-text">{{ row.values[12] }}</div>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell result-cell">
                      <span class="status orange">{{ row.values[11] }}</span>
                      <div class="result-reason orange-text">{{ row.values[12] }}</div>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell result-cell">
                      <span class="status green">{{ row.values[12] }}</span>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="创建人" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell creator">{{ row.values[12] }}</div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell creator">{{ row.values[12] }}</div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell creator">{{ row.values[13] }}</div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell creator">{{ row.values[13] }}</div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell creator">{{ row.values[13] }}</div></template
                  ></template
                ></el-table-column
              ><el-table-column label="创建时间" min-width="140"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell timestamp">
                      <time datetime="2026-09-03T10:18:33">{{ row.values[13] }}</time>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell timestamp">
                      <time datetime="2026-09-03T09:36:12">{{ row.values[13] }}</time>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell timestamp">
                      <time datetime="2026-09-03T09:10:25">{{ row.values[14] }}</time>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell timestamp">
                      <time datetime="2026-09-03T08:42:10">{{ row.values[14] }}</time>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell timestamp">
                      <time datetime="2026-09-02T16:20:12">{{ row.values[14] }}</time>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="更新时间" min-width="140"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell timestamp">
                      <time datetime="2026-09-03T10:28:33">{{ row.values[14] }}</time>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell timestamp">
                      <time datetime="2026-09-03T09:58:21">{{ row.values[14] }}</time>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell timestamp">
                      <time datetime="2026-09-03T09:32:46">{{ row.values[15] }}</time>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell timestamp">
                      <time datetime="2026-09-03T09:05:17">{{ row.values[15] }}</time>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell timestamp">
                      <time datetime="2026-09-02T16:52:38">{{ row.values[15] }}</time>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="操作" min-width="135"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <div class="row-actions">
                        <button
                          type="button"
                          class="data-link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[15] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('事件记录', row.id, '')"
                          :aria-disabled="!page.isAvailable('事件记录')"
                          :title="page.actionTitle('事件记录')"
                        >
                          {{ row.values[16] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('查看监控', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看监控')"
                          :title="page.actionTitle('查看监控')"
                        >
                          {{ row.values[17] }}</button
                        ><button
                          type="button"
                          class="more-button"
                          aria-label="MIS-20260903-008 更多操作"
                          @click="page.act('MIS-20260903-008 更多操作', row.id, '')"
                          :aria-disabled="!page.isAvailable('MIS-20260903-008 更多操作')"
                          :title="page.actionTitle('MIS-20260903-008 更多操作')"
                        >
                          <img src="/assets/053a47c0c1eb3060.svg" alt="" />
                        </button>
                      </div></div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <div class="row-actions">
                        <button
                          type="button"
                          class="data-link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[15] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('事件记录', row.id, '')"
                          :aria-disabled="!page.isAvailable('事件记录')"
                          :title="page.actionTitle('事件记录')"
                        >
                          {{ row.values[16] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('配送凭证', row.id, '')"
                          :aria-disabled="!page.isAvailable('配送凭证')"
                          :title="page.actionTitle('配送凭证')"
                        >
                          {{ row.values[17] }}</button
                        ><button
                          type="button"
                          class="more-button"
                          aria-label="MIS-20260903-007 更多操作"
                          @click="page.act('MIS-20260903-007 更多操作', row.id, '')"
                          :aria-disabled="!page.isAvailable('MIS-20260903-007 更多操作')"
                          :title="page.actionTitle('MIS-20260903-007 更多操作')"
                        >
                          <img src="/assets/053a47c0c1eb3060.svg" alt="" />
                        </button>
                      </div></div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <div class="row-actions">
                        <button
                          type="button"
                          class="data-link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[16] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('事件记录', row.id, '')"
                          :aria-disabled="!page.isAvailable('事件记录')"
                          :title="page.actionTitle('事件记录')"
                        >
                          {{ row.values[17] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('查看异常', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看异常')"
                          :title="page.actionTitle('查看异常')"
                        >
                          {{ row.values[18] }}</button
                        ><button
                          type="button"
                          class="more-button"
                          aria-label="MIS-20260903-006 更多操作"
                          @click="page.act('MIS-20260903-006 更多操作', row.id, '')"
                          :aria-disabled="!page.isAvailable('MIS-20260903-006 更多操作')"
                          :title="page.actionTitle('MIS-20260903-006 更多操作')"
                        >
                          <img src="/assets/053a47c0c1eb3060.svg" alt="" />
                        </button>
                      </div></div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <div class="row-actions">
                        <button
                          type="button"
                          class="data-link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[16] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('事件记录', row.id, '')"
                          :aria-disabled="!page.isAvailable('事件记录')"
                          :title="page.actionTitle('事件记录')"
                        >
                          {{ row.values[17] }}</button
                        ><button
                          type="button"
                          class="more-button"
                          aria-label="MIS-20260903-005 更多操作"
                          @click="page.act('MIS-20260903-005 更多操作', row.id, '')"
                          :aria-disabled="!page.isAvailable('MIS-20260903-005 更多操作')"
                          :title="page.actionTitle('MIS-20260903-005 更多操作')"
                        >
                          <img src="/assets/053a47c0c1eb3060.svg" alt="" />
                        </button>
                      </div></div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <div class="row-actions">
                        <button
                          type="button"
                          class="data-link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[16] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('事件记录', row.id, '')"
                          :aria-disabled="!page.isAvailable('事件记录')"
                          :title="page.actionTitle('事件记录')"
                        >
                          {{ row.values[17] }}</button
                        ><button
                          type="button"
                          class="data-link"
                          @click="page.act('配送凭证', row.id, '')"
                          :aria-disabled="!page.isAvailable('配送凭证')"
                          :title="page.actionTitle('配送凭证')"
                        >
                          {{ row.values[18] }}</button
                        ><button
                          type="button"
                          class="more-button"
                          aria-label="MIS-SIM-20260902-004 更多操作"
                          @click="page.act('MIS-SIM-20260902-004 更多操作', row.id, '')"
                          :aria-disabled="!page.isAvailable('MIS-SIM-20260902-004 更多操作')"
                          :title="page.actionTitle('MIS-SIM-20260902-004 更多操作')"
                        >
                          <img src="/assets/053a47c0c1eb3060.svg" alt="" />
                        </button>
                      </div></div></template></template></el-table-column
            ></el-table>
          </div>
          <div class="table-footer">
            <span>{{ page.countLabel('共 32 条记录') }}</span
            ><el-pagination
              class="prototype-pagination"
              background
              layout="total, sizes, prev, pager, next"
              :total="page.total.value"
              :page-size="page.pageSize.value"
              :current-page="page.pageNo.value"
              :page-sizes="[5, 10, 20]"
              @update:current-page="page.setPage"
              @update:page-size="page.setPageSize"
            />
          </div>
        </section>
        <div class="analysis-grid">
          <section class="panel distribution" aria-labelledby="distribution-title">
            <div class="panel-heading"><h2 id="distribution-title">Mission 状态分布</h2></div>
            <div class="distribution-content">
              <img
                src="/assets/d4190c5bdfe564f5.svg"
                alt="Mission 状态分布圆环图，详细数据见右侧图例"
                class="status-ring"
              />
              <div class="distribution-legend">
                <div class="legend-line" style="--legend-color: #30a253; --legend-width: 75%">
                  <span class="dot"></span><span class="legend-label">已完成</span
                  ><span class="track"><i></i></span><span class="legend-number">22（68.8%）</span>
                </div>
                <div class="legend-line" style="--legend-color: #0085f5; --legend-width: 15%">
                  <span class="dot"></span><span class="legend-label">执行中</span
                  ><span class="track"><i></i></span><span class="legend-number">1（3.1%）</span>
                </div>
                <div class="legend-line" style="--legend-color: #f56a67; --legend-width: 12%">
                  <span class="dot"></span><span class="legend-label">异常</span
                  ><span class="track"><i></i></span><span class="legend-number">3（9.4%）</span>
                </div>
                <div class="legend-line" style="--legend-color: #f4a040; --legend-width: 12%">
                  <span class="dot"></span><span class="legend-label">已中止</span
                  ><span class="track"><i></i></span><span class="legend-number">1（3.1%）</span>
                </div>
                <div class="legend-line" style="--legend-color: #c6c9d0; --legend-width: 0%">
                  <span class="dot"></span><span class="legend-label">其他状态</span
                  ><span class="track"><i></i></span><span class="legend-number">5（15.6%）</span>
                </div>
              </div>
              <div class="statistics">
                <div class="stat">
                  <span class="stat-label">任务成功率</span
                  ><strong class="stat-value green-text">84.6%</strong>
                </div>
                <div class="stat">
                  <span class="stat-label">平均任务时长</span><strong class="stat-value">18 分 42 秒</strong>
                </div>
                <div class="stat">
                  <span class="stat-label">今日完成数量</span><strong class="stat-value green-text">8</strong>
                </div>
                <div class="stat">
                  <span class="stat-label">今日异常数量</span><strong class="stat-value red-text">3</strong>
                </div>
                <p class="statistics-note">数据为演示统计</p>
              </div>
            </div>
          </section>
          <section class="panel recent-errors" aria-labelledby="recent-title">
            <div class="panel-heading">
              <h2 id="recent-title">近期异常 Mission</h2>
              <button
                type="button"
                class="all-errors"
                @click="page.act('查看全部异常', undefined, '近期异常 Mission')"
                :aria-disabled="!page.isAvailable('查看全部异常')"
                :title="page.actionTitle('查看全部异常')"
              >
                查看全部异常
              </button>
            </div>
            <div class="table-scroll" tabindex="0" role="region" aria-label="近期异常 Mission，可横向滚动">
              <el-table
                class="exception-table prototype-table"
                :data="page.tables.value[1] || []"
                row-key="id"
                empty-text="暂无符合条件的记录"
                :row-class-name="page.rowClass"
                ><el-table-column label="Mission ID" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[0] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[0] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[0] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="异常类型" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[1] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[1] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[1] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="关联节点 / 设备" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[2] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[2] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[2] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="发生时间" min-width="140"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="状态" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="status red">{{ row.values[4] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="status green">{{ row.values[4] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="status blue">{{ row.values[4] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ></el-table
              >
            </div>
          </section>
        </div>
        <section class="panel lifecycle" aria-labelledby="lifecycle-title">
          <div class="panel-heading"><h2 id="lifecycle-title">Mission 生命周期</h2></div>
          <ol class="steps">
            <li class="step">
              <span class="step-number">1</span><span>已创建</span
              ><img src="/assets/bbd9642417fc0392.svg" alt="" class="step-arrow" />
            </li>
            <li class="step">
              <span class="step-number">2</span><span>待执行</span
              ><img src="/assets/bbd9642417fc0392.svg" alt="" class="step-arrow" />
            </li>
            <li class="step">
              <span class="step-number">3</span><span>起飞准备</span
              ><img src="/assets/bbd9642417fc0392.svg" alt="" class="step-arrow" />
            </li>
            <li class="step">
              <span class="step-number">4</span><span>飞往收货节点</span
              ><img src="/assets/bbd9642417fc0392.svg" alt="" class="step-arrow" />
            </li>
            <li class="step">
              <span class="step-number">5</span><span>视觉识别与对准</span
              ><img src="/assets/bbd9642417fc0392.svg" alt="" class="step-arrow" />
            </li>
            <li class="step">
              <span class="step-number">6</span><span>安全投件</span
              ><img src="/assets/bbd9642417fc0392.svg" alt="" class="step-arrow" />
            </li>
            <li class="step">
              <span class="step-number">7</span><span>返航</span
              ><img src="/assets/bbd9642417fc0392.svg" alt="" class="step-arrow" />
            </li>
            <li class="step"><span class="step-number">8</span><span>已完成</span></li>
          </ol>
          <p class="lifecycle-note">
            <img src="/assets/b0b197d7d6dda2be.svg" alt="" /><span
              >异常或人工中止可能在执行过程中结束 Mission，相关原因、操作人和 Agent
              回执将保留在事件记录中。</span
            >
          </p>
        </section>
      </main>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
