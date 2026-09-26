<script setup lang="ts">
import { ref } from 'vue'
import ComputerMap from '@/modules/delivery/components/ComputerMap.vue'
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
import OpsActionDialog from '@/modules/delivery/components/OpsActionDialog.vue'
import { useOpsMission } from '@/modules/delivery/composables/useOpsPages'
import { SCREENSHOT_MODE } from '@/config/presentation'
import {
  MISSION_START_REASON,
  MISSION_START_REASON_OPTIONS,
} from '@/modules/delivery/constants/operation-reasons'
const page = useFidelityPage('ops-mission')
const live = useOpsMission()
const steps = [
  'PREPARING',
  'TAKEOFF',
  'EN_ROUTE',
  'TARGET_APPROACH',
  'VISION_SEARCH',
  'VISION_ALIGN',
  'HOVER',
  'DROP',
  'DELIVERED',
  'RETURN_HOME',
  'COMPLETED',
] as const
function showEvents() {
  document.getElementById('event-title')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}
const computerMap = ref<InstanceType<typeof ComputerMap>>()
</script>
<template>
  <div class="fidelity-page fidelity-ops-mission" data-fidelity="ops-mission">
    <WorkspaceHeader role="OPERATOR" />

    <main class="mission-page">
      <section class="mission-heading" aria-labelledby="page-title">
        <h1 id="page-title">Mission 实时监控</h1>
        <div class="mission-identity">
          <p>
            Mission ID: <span>{{ live.mission.value?.mission_id || '--' }}</span>
          </p>
          <span class="mission-badge" data-testid="mission-status">{{
            live.mission.value ? live.missionLabels[live.mission.value.status] : '暂无配送任务'
          }}</span>
        </div>
        <div class="mission-times">
          <p>
            任务开始时间：<time>{{ live.shownTime(live.progress.value.value?.command?.issued_at) }}</time>
          </p>
          <p>
            最后数据更新时间：<time>{{ live.shownTime(live.mission.value?.updated_at) }}</time>
          </p>
        </div>
        <span class="agent-status" :class="{ 'agent-offline': !live.agent.value?.is_online }"
          ><i aria-hidden="true"></i
          >{{
            live.agent.value ? (live.agent.value.is_online ? 'Agent 在线' : 'Agent 离线') : '暂无 Agent'
          }}</span
        >
      </section>

      <div class="prototype-mission-picker">
        <label>配送任务</label
        ><el-select
          v-model="live.selectedMission.value"
          @change="computerMap?.fitRoute()"
          aria-label="选择配送任务"
          placeholder="暂无配送任务"
          filterable
          :loading="live.choices.loading.value"
          ><el-option
            v-for="item in live.choices.value.value?.items"
            :key="item.mission_id"
            :value="item.mission_id"
            :label="live.optionLabel(item)"
        /></el-select>
        <el-pagination
          v-model:current-page="live.pageNo.value"
          :page-size="20"
          :total="live.choices.value.value?.total || 0"
          layout="prev, next"
        />
        <label><input v-model="live.progress.automatic.value" type="checkbox" />自动刷新</label>
        <button
          class="prototype-refresh"
          aria-label="刷新配送进度"
          title="刷新配送进度"
          @click="live.refresh"
        >
          <img src="/delivery-assets/ops-workbench/refresh.svg" alt="" width="21" height="21" />
        </button>
      </div>
      <p
        v-if="live.progress.error.value || live.choices.error.value || live.devices.error.value"
        class="prototype-feedback"
        role="alert"
      >
        {{ live.progress.error.value || live.choices.error.value || live.devices.error.value }}
      </p>
      <p
        v-if="live.mission.value?.has_event_gap || live.mission.value?.is_reconciliation_required"
        class="prototype-feedback"
        role="alert"
      >
        任务状态需要核对，执行操作已锁定。
      </p>
      <p v-if="live.progress.value.value?.command" class="prototype-command">
        {{ live.progress.value.value.command.command_type === 'MISSION_ABORT' ? '中止命令' : '启动命令' }}：{{
          live.commandLabels[live.progress.value.value.command.status]
        }}
        <span v-if="live.progress.value.value.command.error_code">{{
          live.progress.value.value.command.error_code
        }}</span>
      </p>
      <div class="workspace">
        <div class="left-column">
          <section class="map-panel" aria-label="Mission 配送路线与位置回传地图">
            <div class="map-canvas">
              <ComputerMap
                ref="computerMap"
                external-zoom
                :scene="live.mapData.scene.value"
                :status-text="live.mapData.status.value"
                :icons="{
                  station: '/delivery-assets/user-order-detail/map-origin.svg',
                  node: '/delivery-assets/ops-missions/map-node.svg',
                  drone: '/delivery-assets/ops-missions/mission-drone.svg',
                  stationSize: [40, 40],
                  nodeSize: [48, 58],
                  droneSize: [40, 40],
                }"
              />
            </div>

            <div class="telemetry" aria-label="遥测数据">
              <div class="telemetry-top">
                <div class="metric">
                  <img src="/delivery-assets/ops-missions/altitude.svg" alt="" width="40" height="40" />
                  <div>
                    <p class="metric-label">高度</p>
                    <p class="metric-value">
                      {{ live.mapData.track.latest.value?.relative_altitude_m ?? '--' }} <small>m</small>
                    </p>
                  </div>
                </div>
                <div class="metric">
                  <img src="/delivery-assets/ops-missions/speed.svg" alt="" width="40" height="40" />
                  <div>
                    <p class="metric-label">速度</p>
                    <p class="metric-value">-- <small>m/s</small></p>
                  </div>
                </div>
                <div class="metric">
                  <img src="/delivery-assets/ops-missions/battery.svg" alt="" width="40" height="40" />
                  <div>
                    <p class="metric-label">电量</p>
                    <p class="metric-value">-- <small>%</small></p>
                  </div>
                </div>
              </div>
              <div class="telemetry-bottom">
                <div class="metric">
                  <img src="/delivery-assets/ops-missions/satellite.svg" alt="" width="40" height="40" />
                  <div>
                    <p class="metric-label">GPS/RTK 状态</p>
                    <p class="metric-value fix-value">--</p>
                  </div>
                </div>
                <div class="metric">
                  <img src="/delivery-assets/ops-missions/freshness.svg" alt="" width="40" height="40" />
                  <div>
                    <p class="metric-label">位置数据距今</p>
                    <p class="metric-value">
                      {{ live.mapData.track.ageSeconds.value ?? '--' }} <small>s</small>
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div class="map-controls">
              <div class="zoom-control">
                <button
                  class="appearance-only"
                  type="button"
                  aria-label="放大地图"
                  @click="computerMap?.zoomIn()"
                >
                  +</button
                ><button
                  class="appearance-only"
                  type="button"
                  aria-label="缩小地图"
                  @click="computerMap?.zoomOut()"
                >
                  −
                </button>
              </div>
              <button
                class="locate-control appearance-only"
                type="button"
                aria-label="定位电脑位置"
                title="定位电脑位置"
                @click="computerMap?.locate()"
              >
                <img src="/delivery-assets/ops-missions/map-center.svg" alt="" width="29" height="29" />
              </button>
            </div>
            <div class="map-legend" aria-label="地图图例">
              <p>
                <img src="/delivery-assets/user-order-detail/map-origin.svg" alt="" width="25" height="25" />
                <span>配送站（固定）</span>
              </p>
              <p>
                <img
                  src="/delivery-assets/ops-missions/legend-orange.svg"
                  alt=""
                  width="43"
                  height="10"
                /><span>直线预览</span>
              </p>
              <p>
                <img src="/delivery-assets/ops-missions/legend-blue.svg" alt="" width="43" height="10" /><span
                  >回传轨迹</span
                >
              </p>
              <p>
                <img
                  class="legend-drone"
                  src="/delivery-assets/ops-missions/mission-drone.svg"
                  alt=""
                  width="36"
                  height="29"
                /><span>最后回传机位</span>
              </p>
            </div>
          </section>

          <section class="state-card panel" aria-labelledby="state-title">
            <h2 id="state-title">Mission 状态机</h2>
            <div class="state-scroller" tabindex="0" aria-label="任务状态流程">
              <ol class="state-list">
                <li
                  v-for="state in steps"
                  :key="state"
                  class="state-step"
                  :class="{
                    done: live.reached(state) && live.mission.value?.status !== state,
                    active: live.mission.value?.status === state,
                  }"
                  :aria-current="live.mission.value?.status === state ? 'step' : undefined"
                >
                  <span class="state-symbol"
                    ><img
                      :src="
                        '/delivery-assets/ops-missions/' +
                        (live.mission.value?.status === state
                          ? 'mission-drone.svg'
                          : live.reached(state)
                            ? 'check-circle.svg'
                            : 'pending-step.svg')
                      "
                      alt=""
                      width="31"
                      height="34" /></span
                  ><span>{{ live.missionLabels[state] }}</span>
                </li>
              </ol>
              <div class="finish-note">
                <img src="/delivery-assets/ops-missions/finish-flag.svg" alt="" width="23" height="24" /><span
                  >完成</span
                >
              </div>
            </div>
          </section>

          <section
            class="confirm-dialog"
            id="stop-dialog"
            role="dialog"
            aria-modal="false"
            aria-labelledby="dialog-title"
            aria-describedby="stop-note"
            v-show="live.dialog.value === 'abort'"
          >
            <button
              class="dialog-close"
              id="close-dialog"
              type="button"
              aria-label="关闭人工中止确认框"
              @click="!live.busy.value && (live.dialog.value = '')"
            >
              <img src="/delivery-assets/ops-missions/close.svg" alt="" width="21" height="21" />
            </button>
            <h2 id="dialog-title">
              <img
                src="/delivery-assets/ops-missions/warning-orange.svg"
                alt=""
                width="31"
                height="31"
              />确认人工中止任务
            </h2>
            <label for="stop-reason">中止原因 <span class="required" aria-hidden="true">*</span></label>
            <div class="reason-field">
              <textarea
                id="stop-reason"
                name="stop-reason"
                maxlength="200"
                minlength="5"
                placeholder="请输入中止原因（不少于5个字）"
                aria-required="true"
                aria-describedby="reason-counter"
                v-model="live.reason.value"
                data-field="stop-reason"
              ></textarea
              ><output id="reason-counter" for="stop-reason">{{ live.reason.value.length }}/200</output>
            </div>
            <p class="stop-note" id="stop-note">
              <img
                src="/delivery-assets/ops-missions/warning-orange.svg"
                alt=""
                width="23"
                height="23"
              /><span
                >中止后停止新的业务动作，返航、降落或人工接管<br
                  class="desktop-break"
                />由已验证安全策略决定。</span
              >
            </p>
            <p v-if="live.actionError.value" class="prototype-feedback" role="alert">
              {{ live.actionError.value }}
            </p>
            <div class="dialog-actions">
              <button
                id="cancel-stop"
                class="cancel-button"
                type="button"
                @click="!live.busy.value && (live.dialog.value = '')"
              >
                取消</button
              ><button
                class="confirm-button appearance-only"
                type="button"
                @click="live.execute(live.reason.value)"
                :disabled="live.busy.value || !live.abortable.value || live.reason.value.trim().length < 5"
              >
                确认中止
              </button>
            </div>
          </section>
        </div>

        <div class="right-column">
          <section class="camera-panel panel" aria-labelledby="camera-title">
            <div class="panel-heading">
              <h2 id="camera-title">
                机载画面
                <img src="/delivery-assets/ops-missions/info.svg" alt="" width="15" height="15" />
              </h2>
              <div class="camera-tools">
                <button
                  class="appearance-only"
                  type="button"
                  aria-label="画面截图"
                  @click="page.act('画面截图', undefined, 'appearance-only')"
                >
                  <img src="/delivery-assets/ops-missions/camera.svg" alt="" width="23" height="23" /></button
                ><button
                  class="appearance-only"
                  type="button"
                  aria-label="全屏画面"
                  @click="page.act('全屏画面', undefined, 'appearance-only')"
                >
                  <img src="/delivery-assets/ops-missions/fullscreen.svg" alt="" width="21" height="21" />
                </button>
              </div>
            </div>
            <div class="camera-frame">
              <img
                class="camera-photo"
                src="/无人机视角.png"
                alt="机载下视相机：着陆区域"
                width="1954"
                height="805"
              /><span v-if="!SCREENSHOT_MODE" class="live-badge"><i aria-hidden="true"></i>静态参考</span>
              <div class="camera-meta">
                <p>相机：下视相机</p>
                <p>分辨率: -- <span>FOV: --</span></p>
              </div>
            </div>
            <div class="camera-status">
              <span class="webrtc"
                ><img
                  src="/delivery-assets/ops-missions/check-circle.svg"
                  alt=""
                  width="17"
                  height="17"
                />WebRTC 未接入</span
              ><span class="camera-stat">码率: <b>--</b></span
              ><span class="camera-stat">延迟: <b>--</b></span>
              <div class="stream-legend">
                <span><i class="blue-dot" aria-hidden="true"></i>加载中</span
                ><span><i class="amber-dot" aria-hidden="true"></i>断流</span
                ><span><i class="green-dot" aria-hidden="true"></i>恢复</span>
              </div>
            </div>
          </section>

          <section class="recognition-panel panel" aria-labelledby="recognition-title">
            <div class="panel-heading">
              <h2 id="recognition-title">
                视觉识别状态
                <img src="/delivery-assets/ops-missions/info.svg" alt="" width="15" height="15" />
              </h2>
              <p class="version"><i class="green-dot" aria-hidden="true"></i>算法版本: --</p>
            </div>
            <div class="recognition-box">
              <div class="tag-preview">
                <img
                  src="/delivery-assets/ops-missions/tag-pattern.svg"
                  alt="目标 Tag 黑白图案示意"
                  width="79"
                  height="83"
                />
              </div>
              <div class="tag-data">
                <dl class="tag-identification">
                  <div>
                    <dt>目标 Tag ID</dt>
                    <dd>{{ live.mission.value?.target_april_tag_id ?? '--' }}</dd>
                  </div>
                  <div>
                    <dt>发现状态</dt>
                    <dd>
                      <span class="waiting-badge">{{
                        live.mission.value ? live.missionLabels[live.mission.value.status] : '等待任务'
                      }}</span>
                    </dd>
                  </div>
                </dl>
                <dl class="recognition-metrics">
                  <div>
                    <dt>X 偏差</dt>
                    <dd>--</dd>
                  </div>
                  <div>
                    <dt>Y 偏差</dt>
                    <dd>--</dd>
                  </div>
                  <div>
                    <dt>数据有效期</dt>
                    <dd>--</dd>
                  </div>
                  <div>
                    <dt>识别时间</dt>
                    <dd>--</dd>
                  </div>
                </dl>
              </div>
              <p v-if="!SCREENSHOT_MODE" class="recognition-note">
                <img src="/delivery-assets/ops-missions/info-blue.svg" alt="" width="15" height="15" /><span
                  >当前为模拟配送，视觉阶段以 Agent 回传事件为准。</span
                >
              </p>
            </div>
          </section>

          <section class="event-panel panel" aria-labelledby="event-title">
            <div class="panel-heading">
              <h2 id="event-title">Mission 事件日志</h2>
              <button class="more-events appearance-only" type="button" @click="showEvents">
                查看更多<img
                  src="/delivery-assets/ops-missions/chevron-right.svg"
                  alt=""
                  width="14"
                  height="14"
                />
              </button>
            </div>
            <div class="event-sync" role="status">
              <span>{{ live.progress.automatic.value ? '自动刷新中' : '刷新已暂停' }}</span>
              <span
                >最近同步：<time>{{ live.shownTime(live.progress.updatedAt.value) }}</time></span
              >
            </div>
            <p class="position-sync">
              {{ live.mapData.status.value }} · 位置回传：
              <time>{{ live.shownTime(live.mapData.track.latest.value?.captured_at) }}</time>
            </p>
            <ol class="event-list">
              <li v-for="event in live.progress.value.value?.events.slice().reverse()" :key="event.event_id">
                <span
                  class="event-icon"
                  :class="['FAILED', 'ABORTED'].includes(event.to_state || '') ? 'blue' : 'green'"
                  ><i></i></span
                ><time>{{ live.shownTime(event.occurred_at) }}</time>
                <div>
                  <h3>
                    {{
                      live.missionLabels[event.to_state as keyof typeof live.missionLabels] ||
                      event.event_type
                    }}{{ !SCREENSHOT_MODE && event.is_simulated ? '（模拟）' : '' }}
                  </h3>
                  <p>#{{ event.sequence }} · {{ event.source }} · {{ event.reason || '--' }}</p>
                </div>
              </li>
              <li v-if="!live.progress.value.value?.events.length" class="prototype-empty">
                {{
                  live.mission.value?.start_command_id ? '启动命令已受理，等待 Agent 回传' : '暂无配送事件'
                }}
              </li>
            </ol>
          </section>
        </div>
      </div>
      <div class="page-actions">
        <button
          v-if="live.mission.value?.status === 'ASSIGNED' && !live.mission.value.start_command_id"
          class="stop-task start-task"
          :disabled="!live.startable.value || live.busy.value"
          @click="live.open('start')"
        >
          开始配送
        </button>
        <button class="detail-log appearance-only" type="button" @click="showEvents">
          <img
            src="/delivery-assets/ops-missions/log-document.svg"
            alt=""
            width="24"
            height="24"
          />查看详细日志</button
        ><button
          class="stop-task"
          id="open-stop"
          type="button"
          aria-controls="stop-dialog"
          :aria-expanded="live.dialog.value === 'abort'"
          :disabled="!live.abortable.value || live.busy.value"
          @click="live.open('abort')"
        >
          <img src="/delivery-assets/ops-missions/warning.svg" alt="" width="27" height="27" />人工中止任务
        </button>
      </div>
    </main>
    <OpsActionDialog
      :open="live.dialog.value === 'start'"
      title="确认开始配送"
      confirm-text="确认开始"
      require-reason
      :default-reason="MISSION_START_REASON"
      :reason-options="MISSION_START_REASON_OPTIONS"
      :facts="[
        { label: '任务', value: live.mission.value?.mission_id || '--' },
        { label: '无人机', value: live.mission.value?.drone_id || '--' },
        { label: 'Agent', value: live.mission.value?.agent_id || '--' },
      ]"
      warning="请确认当前任务与设备信息。命令受理不代表已经起飞。"
      :busy="live.busy.value"
      :disabled="!live.startable.value"
      :error="live.actionError.value"
      @close="live.dialog.value = ''"
      @confirm="live.execute"
    />
  </div>
</template>
<style scoped src="./ops-mission.css"></style>
<style scoped>
.prototype-mission-picker {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding-bottom: 16px;
}
.prototype-mission-picker .el-select {
  width: min(520px, 100%);
}
.prototype-mission-picker label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}
.prototype-refresh {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  cursor: pointer;
}
.prototype-feedback {
  color: #b72f2f;
  padding: 10px 0;
}
.prototype-command {
  color: #9b621c;
  font-size: 14px;
  padding-bottom: 12px;
}
.prototype-empty {
  min-height: 90px;
  color: #858b98;
  justify-content: center;
  align-items: center;
}
.prototype-static-label {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 1;
  background: #ffffffdf;
  color: #778290;
  padding: 3px 9px;
  font-size: 12px;
  border-radius: 4px;
}
.mission-identity p,
.mission-identity p span {
  overflow-wrap: anywhere;
  white-space: normal;
}
.mission-heading {
  flex-wrap: wrap;
}
.mission-identity {
  min-width: 0;
}
.state-list {
  min-width: 750px;
  grid-template-columns: repeat(11, minmax(60px, 1fr));
}
.event-panel .event-list {
  max-height: 310px;
  overflow: auto;
}
.event-sync,
.position-sync {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  padding: 8px 14px 0;
  font-size: 12px;
  line-height: 20px;
  color: #617082;
}
.position-sync {
  padding-top: 2px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e5eaf1;
}
.event-list p {
  overflow-wrap: anywhere;
}
.agent-offline {
  color: #939aa4;
}
.start-task {
  background: #ff4b14;
}
button.appearance-only {
  cursor: pointer;
}
button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
<style scoped>
.map-canvas > .flight-paths,
.map-canvas > .station-marker,
.map-canvas > .drone-marker,
.map-canvas > .node-marker,
.map-canvas > .prototype-static-label {
  pointer-events: none;
}
</style>
