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
const page = useFidelityPage('ops-mission-full')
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
  document.getElementById('events-title')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}
const computerMap = ref<InstanceType<typeof ComputerMap>>()
</script>
<template>
  <div class="fidelity-page fidelity-ops-mission-full" data-fidelity="ops-mission-full">
    <WorkspaceHeader role="OPERATOR" />
    <main>
      <section class="mission-summary" aria-labelledby="page-title">
        <div class="mission-identity">
          <h1 id="page-title">Mission 实时监控</h1>
          <span class="mission-id">Mission ID: {{ live.mission.value?.mission_id || '--' }}</span
          ><span class="flight-status" data-testid="mission-status">{{
            live.mission.value ? live.missionLabels[live.mission.value.status] : '暂无配送任务'
          }}</span>
        </div>
        <div class="mission-timing">
          <span>任务开始时间：{{ live.shownTime(live.progress.value.value?.command?.issued_at) }}</span
          ><span>最后数据更新时间：{{ live.shownTime(live.mission.value?.updated_at) }}</span
          ><span class="agent-status"
            ><i class="status-dot green" aria-hidden="true"></i
            >{{
              live.agent.value ? (live.agent.value.is_online ? 'Agent 在线' : 'Agent 离线') : '暂无 Agent'
            }}</span
          >
        </div>
      </section>
      <div class="prototype-mission-picker">
        <label>配送任务</label
        ><el-select
          v-model="live.selectedMission.value"
          @change="computerMap?.fitRoute()"
          placeholder="暂无配送任务"
          aria-label="选择配送任务"
          filterable
          ><el-option
            v-for="item in live.choices.value.value?.items"
            :key="item.mission_id"
            :value="item.mission_id"
            :label="live.optionLabel(item)" /></el-select
        ><el-pagination
          v-model:current-page="live.pageNo.value"
          :page-size="20"
          :total="live.choices.value.value?.total || 0"
          layout="prev, next"
        /><label><input v-model="live.progress.automatic.value" type="checkbox" />自动刷新</label
        ><button aria-label="刷新配送进度" title="刷新配送进度" @click="live.refresh">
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
      </p>
      <div class="monitor-grid">
        <div class="map-column">
          <section class="map-panel" aria-label="Mission 配送航线及遥测数据">
            <div class="map-canvas">
              <ComputerMap
                ref="computerMap"
                external-zoom
                :scene="live.mapData.scene.value"
                :status-text="live.mapData.status.value"
                :route-padding="[110, 130, 150, 110]"
                :icons="{
                  station: '/delivery-assets/user-order-detail/map-origin.svg',
                  node: '/delivery-assets/ops-missions/map-node.svg',
                  drone: '/delivery-assets/ops-missions/mission-drone.svg',
                  stationSize: [40, 40],
                  nodeSize: [44, 56],
                  droneSize: [40, 40],
                }"
              />
              <div class="map-controls" aria-label="地图控件">
                <div class="zoom-controls">
                  <button type="button" aria-label="放大地图" @click="computerMap?.zoomIn()">+</button
                  ><button type="button" aria-label="缩小地图" @click="computerMap?.zoomOut()">−</button>
                </div>
                <button
                  class="center-control"
                  type="button"
                  aria-label="定位电脑位置"
                  title="定位电脑位置"
                  @click="computerMap?.locate()"
                >
                  <img src="/delivery-assets/ops-missions/map-center.svg" width="30" height="30" alt="" />
                </button>
              </div>
              <div class="map-legend">
                <span
                  ><img
                    src="/delivery-assets/ops-missions/legend-orange.svg"
                    width="42"
                    height="12"
                    alt=""
                  />直线预览</span
                ><span
                  ><img
                    src="/delivery-assets/ops-missions/legend-blue.svg"
                    width="42"
                    height="12"
                    alt=""
                  />回传轨迹</span
                ><span
                  ><img
                    class="legend-drone"
                    src="/delivery-assets/ops-missions/mission-drone.svg"
                    width="40"
                    height="40"
                    alt=""
                  />最后回传机位</span
                >
              </div>
            </div>
            <dl class="telemetry-card" aria-label="当前遥测数据">
              <div class="telemetry-top">
                <div class="metric">
                  <img src="/delivery-assets/ops-missions/altitude.svg" width="36" height="36" alt="" />
                  <div>
                    <dt>高度</dt>
                    <dd>{{ live.mapData.track.latest.value?.relative_altitude_m ?? '--' }} <span>m</span></dd>
                  </div>
                </div>
                <div class="metric">
                  <img src="/delivery-assets/ops-missions/speed.svg" width="36" height="36" alt="" />
                  <div>
                    <dt>速度</dt>
                    <dd>-- <span>m/s</span></dd>
                  </div>
                </div>
                <div class="metric">
                  <img src="/delivery-assets/ops-missions/battery.svg" width="36" height="36" alt="" />
                  <div>
                    <dt>电量</dt>
                    <dd>-- <span>%</span></dd>
                  </div>
                </div>
              </div>
              <div class="telemetry-bottom">
                <div class="metric">
                  <img src="/delivery-assets/ops-missions/satellite.svg" width="36" height="36" alt="" />
                  <div>
                    <dt>GPS/RTK 状态</dt>
                    <dd class="rtk-value">--</dd>
                  </div>
                </div>
                <div class="metric">
                  <img src="/delivery-assets/ops-missions/freshness.svg" width="36" height="36" alt="" />
                  <div>
                    <dt>位置数据距今</dt>
                    <dd>{{ live.mapData.track.ageSeconds.value ?? '--' }} <span>s</span></dd>
                  </div>
                </div>
              </div>
            </dl>
          </section>
          <section class="state-card card" aria-labelledby="state-title">
            <h2 id="state-title">MISSION 状态机</h2>
            <ol class="mission-steps" aria-label="任务执行进度">
              <li
                v-for="state in steps"
                :key="state"
                :class="{
                  done: live.reached(state) && live.mission.value?.status !== state,
                  active: live.mission.value?.status === state,
                }"
                :aria-current="live.mission.value?.status === state ? 'step' : undefined"
              >
                <span class="step-art"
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
                    width="34"
                    height="34" /></span
                ><span>{{ live.missionLabels[state] }}</span>
              </li>
            </ol>
          </section>
        </div>
        <div class="monitor-column">
          <section class="camera-card card" aria-labelledby="camera-title">
            <div class="card-heading">
              <h2 id="camera-title">
                机载画面
                <img src="/delivery-assets/ops-missions/info.svg" width="16" height="16" alt="" />
              </h2>
              <div class="camera-actions">
                <button type="button" aria-label="截图" @click="page.act('截图', undefined, '')">
                  <img src="/delivery-assets/ops-missions/camera.svg" width="24" height="24" alt="" /></button
                ><button type="button" aria-label="全屏" @click="page.act('全屏', undefined, '')">
                  <img src="/delivery-assets/ops-missions/fullscreen.svg" width="24" height="24" alt="" />
                </button>
              </div>
            </div>
            <figure class="camera-frame">
              <img
                class="camera-image"
                src="/无人机视角.png"
                width="1954"
                height="805"
                alt="无人机下视相机：着陆区域"
              /><span v-if="!SCREENSHOT_MODE" class="live-badge"><i class="status-dot orange" aria-hidden="true"></i>静态参考</span>
              <figcaption class="camera-caption">
                <span>相机：下视相机</span><span>分辨率: -- / FOV: --</span>
              </figcaption>
            </figure>
            <div class="stream-status">
              <span class="webrtc"
                ><img
                  src="/delivery-assets/ops-missions/check-circle.svg"
                  width="32"
                  height="32"
                  alt=""
                />WebRTC 未接入</span
              ><span>码率: --</span><span>延迟: --</span>
              <div class="stream-legend">
                <span><i class="status-dot blue" aria-hidden="true"></i>推流中</span
                ><span><i class="status-dot amber" aria-hidden="true"></i>码率</span
                ><span><i class="status-dot green" aria-hidden="true"></i>信号</span>
              </div>
            </div>
          </section>
          <section class="vision-card card" aria-labelledby="vision-title">
            <div class="card-heading">
              <h2 id="vision-title">
                视觉识别状态
                <img src="/delivery-assets/ops-missions/info.svg" width="16" height="16" alt="" />
              </h2>
              <span class="algorithm"><i class="status-dot green" aria-hidden="true"></i>算法版本: --</span>
            </div>
            <div class="vision-content">
              <div class="vision-main">
                <div class="tag-preview">
                  <img
                    src="/delivery-assets/ops-missions/tag-pattern.svg"
                    width="76"
                    height="80"
                    alt="目标 Tag 的黑白图案示意"
                  />
                </div>
                <div class="recognition-data">
                  <dl class="recognition-summary">
                    <div>
                      <dt>目标 Tag ID</dt>
                      <dd>{{ live.mission.value?.target_april_tag_id ?? '--' }}</dd>
                    </div>
                    <div>
                      <dt>发现状态</dt>
                      <dd>
                        <span class="waiting-status">{{
                          live.mission.value ? live.missionLabels[live.mission.value.status] : '等待任务'
                        }}</span>
                      </dd>
                    </div>
                  </dl>
                  <dl class="recognition-values">
                    <div>
                      <dt>X 偏差</dt>
                      <dd>--</dd>
                    </div>
                    <div>
                      <dt>Y 偏差</dt>
                      <dd>--</dd>
                    </div>
                    <div>
                      <dt>置信度/识别度</dt>
                      <dd>--</dd>
                    </div>
                    <div>
                      <dt>识别时间</dt>
                      <dd>--</dd>
                    </div>
                  </dl>
                </div>
              </div>
              <p v-if="!SCREENSHOT_MODE" class="recognition-note">
                <img src="/delivery-assets/ops-missions/info-blue.svg" width="16" height="16" alt="" /><span
                  >当前为模拟配送，视觉阶段以 Agent 回传事件为准。</span
                >
              </p>
            </div>
          </section>
          <section class="events-card card" aria-labelledby="events-title">
            <div class="card-heading">
              <h2 id="events-title">Mission 事件日志</h2>
              <button class="more-events" type="button" @click="showEvents">
                查看更多<img
                  src="/delivery-assets/ops-missions/chevron-right.svg"
                  width="16"
                  height="16"
                  alt=""
                />
              </button>
            </div>
            <ol class="event-list">
              <li v-for="event in live.progress.value.value?.events.slice().reverse()" :key="event.event_id">
                <img
                  class="event-icon"
                  src="/delivery-assets/ops-missions/check-circle.svg"
                  alt=""
                  width="32"
                  height="32"
                /><time>{{ live.shownTime(event.occurred_at) }}</time>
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
          class="stop-mission"
          :disabled="!live.startable.value || live.busy.value"
          @click="live.open('start')"
        >
          开始配送
        </button>
        <button class="detail-log" type="button" @click="showEvents">
          <img
            src="/delivery-assets/ops-missions/log-document.svg"
            width="24"
            height="26"
            alt=""
          />查看详细日志</button
        ><button
          class="stop-mission"
          type="button"
          :disabled="!live.abortable.value || live.busy.value"
          @click="live.open('abort')"
        >
          <img src="/delivery-assets/ops-missions/warning.svg" width="26" height="26" alt="" />人工中止任务
        </button>
      </div>
    </main>
    <OpsActionDialog
      :open="!!live.dialog.value"
      :title="live.dialog.value === 'start' ? '确认开始配送' : '确认人工中止任务'"
      :confirm-text="live.dialog.value === 'start' ? '确认开始' : '确认中止'"
      require-reason
      :default-reason="live.dialog.value === 'start' ? MISSION_START_REASON : ''"
      :reason-options="live.dialog.value === 'start' ? MISSION_START_REASON_OPTIONS : []"
      :facts="[
        { label: '任务', value: live.mission.value?.mission_id || '--' },
        { label: '无人机', value: live.mission.value?.drone_id || '--' },
        { label: 'Agent', value: live.mission.value?.agent_id || '--' },
      ]"
      :warning="
        live.dialog.value === 'start'
          ? '请确认当前任务与设备信息。命令受理不代表已经起飞。'
          : '请求受理不代表中止已完成，已发生的投件事实会保留。'
      "
      :busy="live.busy.value"
      :disabled="live.dialog.value === 'start' ? !live.startable.value : !live.abortable.value"
      :error="live.actionError.value"
      @close="live.dialog.value = ''"
      @confirm="live.execute"
    />
  </div>
</template>
<style scoped src="./ops-mission-full.css"></style>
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
.mission-id {
  overflow-wrap: anywhere;
  white-space: normal;
  min-width: 0;
}
.mission-summary,
.mission-identity,
.mission-timing {
  flex-wrap: wrap;
}
.mission-steps {
  grid-template-columns: repeat(11, minmax(55px, 1fr));
  min-width: 680px;
}
.state-card {
  overflow-x: auto;
}
.events-card .event-list {
  max-height: 310px;
  overflow: auto;
}
.event-list p {
  overflow-wrap: anywhere;
}
button {
  cursor: pointer;
}
button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
<style scoped>
.map-canvas > .flight-paths,
.map-canvas > .origin-marker,
.map-canvas > .current-marker,
.map-canvas > .destination-marker,
.map-canvas > .prototype-static-label {
  pointer-events: none;
}
</style>
