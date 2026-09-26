<script setup lang="ts">
import { ref } from 'vue'
import { ArrowLeft, ArrowRight, Refresh } from '@element-plus/icons-vue'
import ComputerMap from '@/modules/delivery/components/ComputerMap.vue'
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useOpsExceptions } from '@/modules/delivery/composables/useOpsExceptions'
import { formatOrderNumber } from '@/modules/delivery/utils/order-number'
import { SCREENSHOT_MODE } from '@/config/presentation'
const live = useOpsExceptions()
const computerMap = ref<InstanceType<typeof ComputerMap>>()
</script>
<template>
  <div class="fidelity-page fidelity-ops-exceptions" data-fidelity="ops-exceptions">
    <WorkspaceHeader role="OPERATOR" />
    <main class="page-shell">
      <div class="page-heading">
        <div>
          <h1>异常处置中心</h1>
          <p>及时识别配送风险，记录人工判断与处置结果，保障任务安全运行。</p>
        </div>
        <div class="refresh-controls">
          <span
            >最后更新：<time>{{ live.time(live.stats.value.value?.as_of) }}</time></span
          >
          <button
            class="refresh-button"
            type="button"
            aria-label="刷新异常"
            title="刷新异常"
            :disabled="live.busy.value"
            @click="live.refresh"
          >
            <Refresh />
          </button>
          <div>
            <span id="refresh-label">自动刷新</span
            ><button
              class="switch"
              type="button"
              role="switch"
              :aria-checked="live.automatic.value"
              aria-labelledby="refresh-label"
              @click="live.automatic.value = !live.automatic.value"
            ></button>
          </div>
        </div>
      </div>
      <p
        v-if="
          live.feedback.value ||
          live.list.error.value ||
          live.detail.error.value ||
          live.stats.error.value ||
          live.activity.error.value
        "
        class="exception-feedback"
        role="alert"
      >
        {{
          live.feedback.value ||
          live.list.error.value ||
          live.detail.error.value ||
          live.stats.error.value ||
          live.activity.error.value
        }}
      </p>
      <section class="summary-cards" aria-label="异常状态统计">
        <div class="summary-card surface">
          <span class="summary-icon red"
            ><img src="/delivery-assets/ops-exceptions/warning-red.svg" alt="" width="37" height="37"
          /></span>
          <div>
            <h2>待处理异常</h2>
            <strong data-testid="exception-pending">{{ live.stats.value.value?.pending ?? '--' }}</strong>
          </div>
        </div>
        <div class="summary-card surface">
          <span class="summary-icon red"
            ><img src="/delivery-assets/ops-exceptions/priority-shield.svg" alt="" width="37" height="37"
          /></span>
          <div>
            <h2>高优先级</h2>
            <strong data-testid="exception-high">{{ live.stats.value.value?.high_priority ?? '--' }}</strong>
          </div>
        </div>
        <div class="summary-card surface">
          <span class="summary-icon orange"
            ><img src="/delivery-assets/ops-exceptions/processing-clock.svg" alt="" width="39" height="39"
          /></span>
          <div>
            <h2>处理中</h2>
            <strong data-testid="exception-processing">{{
              live.stats.value.value?.processing ?? '--'
            }}</strong>
          </div>
        </div>
        <div class="summary-card surface">
          <span class="summary-icon green"
            ><img src="/delivery-assets/ops-exceptions/success-check.svg" alt="" width="39" height="39"
          /></span>
          <div>
            <h2>今日已关闭</h2>
            <strong data-testid="exception-closed">{{ live.stats.value.value?.closed_today ?? '--' }}</strong>
          </div>
        </div>
      </section>
      <div class="workspace-grid">
        <section class="exception-list surface" aria-labelledby="list-title">
          <div class="list-heading">
            <h2 id="list-title">异常列表</h2>
            <span>共 {{ live.list.value.value?.total ?? '--' }} 条</span>
          </div>
          <div class="list-toolbar">
            <nav class="list-tabs" aria-label="异常状态">
              <button
                type="button"
                :class="{ current: !live.filter.status }"
                :aria-current="!live.filter.status"
                @click="live.filterStatus('')"
              >
                全部
              </button>
              <button
                v-for="(label, value) in live.statuses"
                :key="value"
                type="button"
                :class="{ current: live.filter.status === value }"
                :aria-current="live.filter.status === value"
                @click="live.filterStatus(value)"
              >
                {{ label }}
              </button>
            </nav>
            <button
              class="filter-button"
              type="button"
              aria-label="筛选异常"
              title="筛选异常"
              :aria-expanded="live.filtersOpen.value"
              @click="live.filtersOpen.value = !live.filtersOpen.value"
            >
              <img src="/delivery-assets/ops-exceptions/filter.svg" alt="" width="20" height="20" />
            </button>
          </div>
          <form v-if="live.filtersOpen.value" class="exception-filters" @submit.prevent="live.applyFilters">
            <input
              v-model="live.filter.keyword"
              aria-label="搜索异常"
              placeholder="异常编号、设备或任务"
              maxlength="100"
            />
            <select v-model="live.filter.severity" aria-label="异常优先级">
              <option value="">全部优先级</option>
              <option v-for="(label, value) in live.severities" :key="value" :value="value">
                {{ label }}
              </option>
            </select>
            <select v-model="live.filter.type" aria-label="异常类型">
              <option value="">全部类型</option>
              <option v-for="(label, value) in live.types" :key="value" :value="value">{{ label }}</option>
            </select>
            <button class="secondary-button" type="submit">应用筛选</button>
          </form>
          <div class="exception-items" :aria-busy="live.list.loading.value">
            <button
              v-for="row in live.list.value.value?.items"
              :key="row.exception_id"
              class="exception-item"
              :class="{ selected: live.selected.value === row.exception_id }"
              type="button"
              :aria-current="live.selected.value === row.exception_id"
              :data-exception-id="row.exception_id"
              :disabled="live.busy.value || live.dialogOpen.value"
              @click="live.select(row.exception_id)"
            >
              <div class="exception-copy">
                <img :src="live.icon(row)" alt="" width="39" height="39" />
                <div>
                  <h3>{{ row.title }}</h3>
                  <p>{{ row.description }}</p>
                </div>
              </div>
              <div class="exception-meta">
                <time :title="live.time(row.detected_at)">{{
                  new Date(row.detected_at).toLocaleTimeString('zh-CN', { hour12: false })
                }}</time
                ><span v-if="!SCREENSHOT_MODE && row.is_simulated" class="simulated-label">模拟</span
                ><span class="status" :class="row.status.toLowerCase()">{{ live.statuses[row.status] }}</span>
              </div>
            </button>
            <p v-if="!live.list.value.value?.items.length" class="exception-empty" role="status">
              {{
                live.list.error.value
                  ? '异常列表加载失败'
                  : live.list.loading.value
                    ? '正在加载异常'
                    : '暂无异常'
              }}
            </p>
          </div>
          <div class="exception-pagination">
            <button
              type="button"
              title="上一页"
              aria-label="异常上一页"
              :disabled="live.filter.page <= 1 || live.busy.value"
              @click="live.changePage(live.filter.page - 1)"
            >
              <ArrowLeft />
            </button>
            <span>{{ live.filter.page }} / {{ Math.max(1, live.list.value.value?.total_pages ?? 1) }}</span>
            <button
              type="button"
              title="下一页"
              aria-label="异常下一页"
              :disabled="live.filter.page >= (live.list.value.value?.total_pages ?? 1) || live.busy.value"
              @click="live.changePage(live.filter.page + 1)"
            >
              <ArrowRight />
            </button>
          </div>
        </section>
        <section
          class="detail-panel surface"
          aria-labelledby="detail-title"
          :aria-busy="live.detail.loading.value"
          :data-exception-id="live.current.value?.exception_id"
        >
          <div class="detail-heading">
            <span
              v-if="live.current.value"
              class="priority-badge"
              :class="live.current.value.severity.toLowerCase()"
              >{{ live.severities[live.current.value.severity] }}</span
            >
            <h2 id="detail-title">
              {{ live.current.value?.title || (live.detail.loading.value ? '正在加载详情' : '请选择异常') }}
            </h2>
            <span
              v-if="live.current.value"
              class="pending-badge"
              :class="live.current.value.status.toLowerCase()"
              >{{ live.statuses[live.current.value.status] }}</span
            >
            <button
              class="source-button"
              type="button"
              :disabled="!live.ready.value"
              @click="live.sourceOpen.value = true"
            >
              查看原始事件<img
                src="/delivery-assets/ops-exceptions/external-link.svg"
                alt=""
                width="16"
                height="16"
              />
            </button>
          </div>
          <div class="detail-data">
            <dl>
              <div>
                <dt>异常编号</dt>
                <dd>{{ live.current.value?.exception_no || '--' }}</dd>
              </div>
              <div>
                <dt>关联 Mission</dt>
                <dd>
                  <button
                    class="text-link"
                    type="button"
                    :disabled="!live.current.value"
                    @click="live.monitor"
                  >
                    {{ live.current.value?.mission_id || '--' }}
                  </button>
                </dd>
              </div>
              <div>
                <dt>关联无人机</dt>
                <dd>{{ live.current.value?.drone_id || '--' }}</dd>
              </div>
              <div>
                <dt>发生时间</dt>
                <dd>
                  <time>{{ live.current.value ? live.time(live.current.value.detected_at) : '--' }}</time>
                </dd>
              </div>
              <div>
                <dt>任务状态</dt>
                <dd>
                  {{ live.mission.value.value ? live.missionLabels[live.mission.value.value.status] : '--' }}
                </dd>
              </div>
              <div>
                <dt>当前位置</dt>
                <dd>{{ live.positionText.value }}</dd>
              </div>
            </dl>
            <dl>
              <div>
                <dt>异常类型</dt>
                <dd>{{ live.current.value ? live.types[live.current.value.type] : '--' }}</dd>
              </div>
              <div>
                <dt>关联订单</dt>
                <dd>
                  <button class="text-link" type="button" :disabled="!live.current.value" @click="live.order">
                    {{ formatOrderNumber(live.context.value?.order_no) }}
                  </button>
                </dd>
              </div>
              <div>
                <dt>关联 Agent</dt>
                <dd>{{ live.current.value?.agent_id || '--' }}</dd>
              </div>
              <div>
                <dt>当前电量</dt>
                <dd>{{ live.numeric(live.context.value?.battery_remaining_pct, '%') }}</dd>
              </div>
              <div>
                <dt>Agent 状态</dt>
                <dd>
                  {{
                    live.context.value
                      ? live.contextStale.value
                        ? '状态待刷新'
                        : live.context.value.agent_online
                          ? '在线'
                          : '离线'
                      : '--'
                  }}
                </dd>
              </div>
              <div>
                <dt>最近遥测</dt>
                <dd>
                  <time>{{
                    live.context.value?.captured_at ? live.time(live.context.value.captured_at) : '--'
                  }}</time>
                </dd>
              </div>
            </dl>
          </div>
          <section class="risk-notice" aria-labelledby="risk-title">
            <h3 id="risk-title">风险说明<span v-if="!SCREENSHOT_MODE && live.current.value?.is_simulated"> · 模拟数据</span></h3>
            <p>{{ live.detail.value.value?.risk_description || '暂无选中的异常' }}</p>
            <p v-if="live.current.value?.condition_resolved_at">
              原监测条件已解除或任务已结束，处置记录仍需人工核实。
            </p>
          </section>
          <section class="suggested-flow outlined" aria-labelledby="flow-title">
            <h3 id="flow-title">建议处置流程</h3>
            <ol>
              <li class="flow-next"><strong>1</strong><span>核对任务状态</span></li>
              <li class="flow-next"><strong>2</strong><span>查看任务监控</span></li>
              <li class="flow-next"><strong>3</strong><span>联系现场安全员</span></li>
              <li class="flow-next"><strong>4</strong><span>记录处置结果</span></li>
            </ol>
          </section>
          <form
            class="disposal-form outlined"
            aria-labelledby="record-title"
            autocomplete="off"
            @submit.prevent="live.save(false)"
          >
            <div class="record-heading">
              <h3 id="record-title">人工处置记录</h3>
              <button
                class="text-link"
                type="button"
                :disabled="!live.current.value"
                @click="live.historyOpen.value = true"
              >
                处置历史（{{ live.detail.value.value?.record_count ?? 0 }}）
              </button>
            </div>
            <p v-if="live.changed.value" class="exception-feedback" role="alert">
              异常已被更新，请重新核对后提交。<button
                class="text-link"
                type="button"
                :disabled="live.busy.value"
                @click="live.reloadForm"
              >
                重新载入
              </button>
            </p>
            <div class="form-row method-row">
              <label for="disposal-method">处置方式 <span class="required">*</span></label
              ><select
                id="disposal-method"
                v-model="live.form.method"
                class="select-look"
                :disabled="!live.editable.value"
              >
                <option value="">请选择处置方式</option>
                <option
                  v-for="[value, label] in Object.entries(live.methods).filter(
                    ([value]) => value !== 'REQUEST_ABORT',
                  )"
                  :key="value"
                  :value="value"
                >
                  {{ label }}
                </option>
              </select>
            </div>
            <div class="form-row description-row">
              <label for="disposal-description">处置说明 <span class="required">*</span></label
              ><textarea
                id="disposal-description"
                v-model="live.form.note"
                rows="3"
                maxlength="2000"
                aria-required="true"
                placeholder="请填写判断依据、处置过程与处置后状态..."
                :disabled="!live.editable.value"
              ></textarea>
            </div>
            <div class="form-row operator-row">
              <label for="operator">处置人</label
              ><input
                id="operator"
                type="text"
                readonly
                :value="live.session.identity?.display_name || '--'"
              />
            </div>
            <label class="checkbox-line record-agreement"
              ><input
                id="record-confirm"
                v-model="live.form.confirmed"
                type="checkbox"
                :disabled="!live.editable.value"
              /><span>我已核对遥测数据、事件日志及现场情况，并对处置结果负责</span></label
            >
            <div class="record-actions">
              <button
                class="secondary-button"
                type="button"
                :disabled="!live.editable.value"
                @click="live.save(true)"
              >
                暂存记录</button
              ><button
                class="primary-button"
                type="submit"
                :disabled="!live.editable.value || live.changed.value"
              >
                {{ live.busy.value ? '正在保存' : '保存处置记录' }}
              </button>
            </div>
          </form>
          <section class="danger-zone">
            <div>
              <h3>高风险操作</h3>
              <p>仅当任务存在明确风险并完成状态核对后，才可申请人工中止。</p>
            </div>
            <button
              class="stop-mission-button"
              type="button"
              :disabled="!live.canAbort.value"
              @click="live.openAbort"
            >
              <img
                src="/delivery-assets/ops-exceptions/warning-action.svg"
                alt=""
                width="20"
                height="20"
              />人工中止 Mission
            </button>
          </section>
          <p v-if="live.command.value.value" class="exception-command" role="status">
            中止命令：{{ live.commandLabels[live.command.value.value.status] }} ·
            {{ live.command.value.value.command_id }}
          </p>
          <p v-if="live.command.error.value" class="exception-feedback" role="alert">
            {{ live.command.error.value }}
          </p>
        </section>
        <div class="context-column">
          <section class="mission-panel surface" aria-labelledby="mission-title">
            <h2 id="mission-title">关联任务摘要</h2>
            <p v-if="live.mission.error.value" class="exception-feedback" role="alert">
              {{ live.mission.error.value }}
            </p>
            <dl class="mission-data">
              <div>
                <dt>Mission</dt>
                <dd>
                  <button
                    class="text-link"
                    type="button"
                    :disabled="!live.current.value"
                    @click="live.monitor"
                  >
                    {{ live.current.value?.mission_id || '--' }}
                  </button>
                </dd>
              </div>
              <div>
                <dt>无人机</dt>
                <dd>{{ live.context.value?.drone_name || '--' }}</dd>
              </div>
              <div>
                <dt>配送路线</dt>
                <dd>
                  {{
                    live.context.value
                      ? live.context.value.station_name + ' → ' + live.context.value.node_name
                      : '--'
                  }}
                </dd>
              </div>
              <div>
                <dt>当前阶段</dt>
                <dd>
                  {{ live.mission.value.value ? live.missionLabels[live.mission.value.value.status] : '--' }}
                </dd>
              </div>
              <div>
                <dt>阶段进度</dt>
                <dd class="mission-progress">
                  <span
                    role="progressbar"
                    aria-label="任务阶段进度"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    :aria-valuenow="live.progress.value"
                    ><i :style="{ width: (live.progress.value ?? 0) + '%' }"></i></span
                  ><span>{{ live.progress.value == null ? '--' : live.progress.value + '%' }}</span>
                </dd>
              </div>
              <div>
                <dt>当前速度</dt>
                <dd>{{ live.numeric(live.context.value?.ground_speed_m_s, 'm/s') }}</dd>
              </div>
              <div>
                <dt>飞行高度</dt>
                <dd>{{ live.numeric(live.context.value?.relative_altitude_m, 'm') }}</dd>
              </div>
              <div>
                <dt>最新遥测</dt>
                <dd>
                  <time>{{
                    live.context.value?.captured_at
                      ? new Date(live.context.value.captured_at).toLocaleTimeString('zh-CN', {
                          hour12: false,
                        })
                      : '--'
                  }}</time>
                </dd>
              </div>
            </dl>
            <button
              class="monitor-button"
              type="button"
              :disabled="!live.current.value"
              @click="live.monitor"
            >
              进入任务监控
            </button>
            <div class="mini-map" role="group" aria-label="关联任务地图">
              <ComputerMap
                ref="computerMap"
                compact
                :scene="live.mapScene.value"
                :status-text="live.current.value ? live.map.status.value : '未关联真实任务'"
              />
            </div>
          </section>
          <section class="safety-panel surface" aria-labelledby="safety-title">
            <h2 id="safety-title">
              <img
                src="/delivery-assets/ops-exceptions/safety-shield.svg"
                alt=""
                width="20"
                height="23"
              />安全处置原则
            </h2>
            <ol>
              <li>以人身安全与设备安全为最高优先级；</li>
              <li>核实信息，避免基于单一告警做出结论；</li>
              <li>处置前确认任务阶段与周边环境；</li>
              <li>与现场人员充分沟通，告知处置目的；</li>
              <li>完整记录处置过程与结果，便于追溯。</li>
            </ol>
          </section>
          <section class="activity-panel surface" aria-labelledby="activity-title">
            <h2 id="activity-title">最近处置动态</h2>
            <ol class="activity-list">
              <li v-for="record in live.activity.value.value" :key="record.record_id">
                <time :title="live.time(record.created_at)">{{
                  new Date(record.created_at).toLocaleTimeString('zh-CN', { hour12: false })
                }}</time>
                <p>
                  <button
                    type="button"
                    class="activity-link"
                    :title="record.note"
                    @click="live.select(record.exception_id)"
                  >
                    {{ record.exception_title }}
                  </button>
                  <span :class="record.result_status.toLowerCase()">{{
                    live.statuses[record.result_status]
                  }}</span>
                </p>
              </li>
            </ol>
            <p v-if="!live.activity.value.value?.length" class="exception-empty">
              {{ live.activity.error.value ? '处置动态加载失败' : '暂无处置记录' }}
            </p>
          </section>
        </div>
      </div>
    </main>
    <el-dialog v-model="live.sourceOpen.value" title="原始事件与判定依据" width="680px">
      <pre class="exception-source">{{
        JSON.stringify(live.detail.value.value?.source_snapshot, null, 2)
      }}</pre>
    </el-dialog>
    <el-dialog v-model="live.historyOpen.value" title="处置历史" width="720px"
      ><p v-if="!live.detail.value.value?.records.length">暂无处置记录</p>
      <ol class="record-history">
        <li v-for="record in live.detail.value.value?.records" :key="record.record_id">
          <strong
            >{{ record.operator_name }} ·
            {{ live.methods[record.method as keyof typeof live.methods] || record.method }}</strong
          ><time>{{ live.time(record.created_at) }}</time>
          <p>{{ record.note }}</p>
          <p v-if="record.command_id">命令：{{ record.command_id }}</p>
        </li>
      </ol>
      <p v-if="(live.detail.value.value?.record_count ?? 0) > 20">
        显示最近 20 条，共 {{ live.detail.value.value?.record_count }} 条。
      </p></el-dialog
    >
    <el-dialog
      :model-value="live.dialogOpen.value"
      title="确认人工中止任务？"
      width="440px"
      :close-on-click-modal="false"
      :close-on-press-escape="!live.busy.value"
      :show-close="!live.busy.value"
      @close="live.closeAbort"
    >
      <div class="termination-content">
        <dl>
          <div>
            <dt>Mission</dt>
            <dd>{{ live.current.value?.mission_id || '--' }}</dd>
          </div>
          <div>
            <dt>无人机</dt>
            <dd>{{ live.current.value?.drone_id || '--' }}</dd>
          </div>
          <div>
            <dt>当前阶段</dt>
            <dd>
              {{ live.mission.value.value ? live.missionLabels[live.mission.value.value.status] : '--' }}
            </dd>
          </div>
        </dl>
        <label for="termination-description">中止依据 <span class="required">*</span></label
        ><textarea
          id="termination-description"
          v-model="live.abortForm.reason"
          rows="3"
          maxlength="500"
          placeholder="请详细说明中止依据"
          :disabled="live.busy.value"
        ></textarea>
        <p class="termination-notice">
          <img
            src="/delivery-assets/ops-exception-full/notice-orange.svg"
            alt=""
            width="17"
            height="17"
          />申请受理后仍需等待 Agent 回执；实际返航、安全降落或人工接管由既有安全策略和现场人员决定。
        </p>
        <label class="checkbox-line termination-agreement"
          ><input
            id="termination-confirm"
            v-model="live.abortForm.confirmed"
            type="checkbox"
            :disabled="live.busy.value"
          /><span>我已确认当前 Mission 状态及中止影响。</span></label
        >
        <p v-if="live.abortChanged.value" class="exception-feedback" role="alert">
          任务或异常状态已更新，请关闭弹窗后重新核对。
        </p>
        <p v-if="live.feedback.value" class="exception-feedback" role="alert">{{ live.feedback.value }}</p>
      </div>
      <template #footer
        ><button class="secondary-button" type="button" :disabled="live.busy.value" @click="live.closeAbort">
          取消</button
        ><button
          class="primary-button"
          type="button"
          :disabled="
            !live.canAbort.value ||
            live.abortChanged.value ||
            !live.abortForm.confirmed ||
            !live.abortForm.reason.trim()
          "
          @click="live.abort"
        >
          {{ live.busy.value ? '正在提交' : '确认中止' }}
        </button></template
      >
    </el-dialog>
  </div>
</template>
<style scoped src="./ops-exceptions.css"></style>
<style scoped>
.exception-feedback {
  margin: 8px 0;
  color: #c43425;
  font-size: 12px;
  overflow-wrap: anywhere;
}
.exception-empty {
  padding: 24px 8px;
  color: #7a8594;
  font-size: 13px;
  text-align: center;
}
.exception-pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 16px;
  font-size: 12px;
}
.exception-pagination button,
.refresh-button {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
}
.exception-pagination svg,
.refresh-button svg {
  width: 18px;
  height: 18px;
}
button:disabled,
select:disabled,
textarea:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.exception-filters {
  display: grid;
  gap: 8px;
  padding: 0 6px 14px;
}
.exception-filters input,
.exception-filters select {
  min-width: 0;
  width: 100%;
  border: 1px solid #d4dbe5;
  border-radius: 4px;
  padding: 6px;
  font: inherit;
  font-size: 12px;
  background: #fff;
  color: #343842;
}
.exception-copy h3,
.exception-copy p,
.activity-link {
  overflow-wrap: anywhere;
}
.exception-copy h3 {
  font-size: 15px;
}
.exception-copy p {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.detail-heading {
  flex-wrap: wrap;
  gap: 8px;
}
.detail-heading h2 {
  flex: 1;
  min-width: 140px;
  white-space: normal;
  overflow-wrap: anywhere;
  font-size: 18px;
}
.priority-badge.medium {
  background: #d46d18;
}
.priority-badge.low {
  background: #2371c2;
}
.pending-badge.closed {
  color: #168443;
  border-color: #b6d8c2;
  background: #f1faf4;
}
.simulated-label {
  color: #7a6c9b;
  margin-left: auto;
}
.record-heading {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  font-size: 11px;
}
.method-row .select-look {
  width: 255px;
  appearance: none;
  background: #fff url('/delivery-assets/ops-exceptions/chevron-down.svg') right 8px center / 16px no-repeat;
  padding-right: 27px;
  color: #424954;
}
.stop-mission-button {
  display: flex;
  align-items: center;
  gap: 6px;
}
.exception-command {
  color: #58687b;
  font-size: 12px;
  overflow-wrap: anywhere;
}
.mission-data > div:nth-child(n + 5) {
  padding-right: 180px;
  grid-template-columns: 72px minmax(0, 1fr);
}
@media (min-width: 1800px) {
  .mission-data > div:nth-child(n + 5) {
    padding-right: 226px;
  }
}
.mission-progress > [role='progressbar'] {
  min-width: 25px;
  width: 70px;
  flex: 1;
}
.mission-progress > span:last-child {
  flex-shrink: 0;
}
.exception-source {
  max-height: 60vh;
  overflow: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font:
    12px/1.7 Consolas,
    monospace;
}
.record-history {
  list-style: none;
  padding: 0;
  max-height: 60vh;
  overflow: auto;
}
.record-history li {
  border-bottom: 1px solid #e1e6ee;
  padding: 12px 0;
  font-size: 13px;
  overflow-wrap: anywhere;
}
.record-history time {
  display: block;
  margin: 4px 0;
  color: #788495;
  font-size: 12px;
}
.record-history p {
  white-space: pre-wrap;
}
.termination-content {
  font-size: 13px;
}
.termination-content dl {
  margin-bottom: 14px;
}
.termination-content dl > div {
  display: grid;
  grid-template-columns: 75px minmax(0, 1fr);
  gap: 8px;
  margin-bottom: 6px;
}
.termination-content textarea {
  display: block;
  width: 100%;
  margin-top: 7px;
  border: 1px solid #d4dbe5;
  border-radius: 4px;
  padding: 8px;
}
.termination-notice {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin: 12px 0;
  padding: 8px;
  background: #fff8e9;
  border: 1px solid #ffd18b;
  border-radius: 5px;
  font-size: 12px;
  line-height: 1.6;
  color: #9d6818;
}
.termination-agreement {
  line-height: 1.6;
}
:deep(.el-dialog__footer) {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
