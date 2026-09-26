<script setup lang="ts">
import { ref } from 'vue'
import ComputerMap from '@/modules/delivery/components/ComputerMap.vue'
import { useOpsOverviewMap } from '@/modules/delivery/composables/useMapData'
const mapData = useOpsOverviewMap()
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
const page = useFidelityPage('ops-notifications')
const computerMap = ref<InstanceType<typeof ComputerMap>>()
</script>
<template>
  <div class="fidelity-page fidelity-ops-notifications drawer-open" data-fidelity="ops-notifications">
    <WorkspaceHeader role="OPERATOR" />
    <main class="workspace" id="workspace">
      <div class="page-heading">
        <h1>运营工作台</h1>
        <p>实时掌握订单、设备与配送任务运行情况</p>
      </div>
      <section class="metrics" aria-label="工作台运行数据">
        <article class="metric orange">
          <div class="metric-art">
            <img src="/delivery-assets/ops-workbench-notifications/stat-orders.svg" alt="" />
          </div>
          <div class="metric-copy">
            <h2>待处理订单</h2>
            <p class="metric-value">12</p>
            <p class="metric-description">较昨日 +3</p>
          </div>
          <span class="metric-state">待处理</span>
        </article>
        <article class="metric blue">
          <div class="metric-art">
            <img src="/delivery-assets/ops-workbench-notifications/stat-delivery.svg" alt="" />
          </div>
          <div class="metric-copy">
            <h2>配送中任务</h2>
            <p class="metric-value">3</p>
            <p class="metric-description">较昨日 −1</p>
          </div>
          <span class="metric-state">进行中</span>
        </article>
        <article class="metric green">
          <div class="metric-art">
            <img src="/delivery-assets/ops-workbench-notifications/stat-online.svg" alt="" />
          </div>
          <div class="metric-copy">
            <h2>在线无人机</h2>
            <p class="metric-value">2 <span>/ 3</span></p>
            <p class="metric-description">在线率 66.7%</p>
          </div>
          <span class="metric-state">正常</span>
        </article>
        <article class="metric red">
          <div class="metric-art">
            <img src="/delivery-assets/ops-workbench-notifications/stat-alert.svg" alt="" />
          </div>
          <div class="metric-copy">
            <h2>待处理异常</h2>
            <p class="metric-value">1</p>
            <p class="metric-description">较昨日 +1</p>
          </div>
        </article>
      </section>
      <div class="dashboard-grid">
        <section class="panel orders-panel" aria-label="待调度订单">
          <div class="panel-heading">
            <h2>待调度订单 <span class="count-badge">12</span></h2>
            <button type="button" class="more-button" @click="page.act('查看全部', undefined, 'more-button')">
              查看全部<img src="/delivery-assets/ops-workbench-notifications/chevron-right.svg" alt="" />
            </button>
          </div>
          <div class="table-scroll" tabindex="0" aria-label="待调度订单表格，可横向滚动">
            <table class="orders-table">
              <colgroup>
                <col style="width: 17.5%" />
                <col style="width: 20.5%" />
                <col style="width: 25%" />
                <col style="width: 10%" />
                <col style="width: 11%" />
                <col style="width: 7%" />
                <col style="width: 9%" />
              </colgroup>
              <thead>
                <tr>
                  <th>订单号</th>
                  <th>起点（学校配送服务站）</th>
                  <th>终点（收货点）</th>
                  <th>包裹类型</th>
                  <th>下单时间</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <template v-for="row in page.rows('g0')" :key="row.key"
                  ><template v-if="row.variant === 0"
                    ><tr>
                      <td>{{ row.texts[0] }}</td>
                      <td>{{ row.texts[1] }}</td>
                      <td>{{ row.texts[2] }}</td>
                      <td>{{ row.texts[3] }}</td>
                      <td>{{ row.texts[4] }}</td>
                      <td>
                        <span class="pending-tag">{{ row.texts[5] }}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          class="dispatch-button"
                          @click="page.act('立即调度', row.key, 'dispatch-button')"
                        >
                          {{ row.texts[6] }}
                        </button>
                      </td>
                    </tr></template
                  ><template v-if="row.variant === 1"
                    ><tr>
                      <td>{{ row.texts[0] }}</td>
                      <td>{{ row.texts[1] }}</td>
                      <td>{{ row.texts[2] }}</td>
                      <td>{{ row.texts[3] }}</td>
                      <td>{{ row.texts[4] }}</td>
                      <td>
                        <span class="pending-tag">{{ row.texts[5] }}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          class="dispatch-button"
                          @click="page.act('立即调度', row.key, 'dispatch-button')"
                        >
                          {{ row.texts[6] }}
                        </button>
                      </td>
                    </tr></template
                  ><template v-if="row.variant === 2"
                    ><tr>
                      <td>{{ row.texts[0] }}</td>
                      <td>{{ row.texts[1] }}</td>
                      <td>{{ row.texts[2] }}</td>
                      <td>{{ row.texts[3] }}</td>
                      <td>{{ row.texts[4] }}</td>
                      <td>
                        <span class="pending-tag">{{ row.texts[5] }}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          class="dispatch-button"
                          @click="page.act('立即调度', row.key, 'dispatch-button')"
                        >
                          {{ row.texts[6] }}
                        </button>
                      </td>
                    </tr></template
                  ><template v-if="row.variant === 3"
                    ><tr>
                      <td>{{ row.texts[0] }}</td>
                      <td>{{ row.texts[1] }}</td>
                      <td>{{ row.texts[2] }}</td>
                      <td>{{ row.texts[3] }}</td>
                      <td>{{ row.texts[4] }}</td>
                      <td>
                        <span class="pending-tag">{{ row.texts[5] }}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          class="dispatch-button"
                          @click="page.act('立即调度', row.key, 'dispatch-button')"
                        >
                          {{ row.texts[6] }}
                        </button>
                      </td>
                    </tr></template
                  ><template v-if="row.variant === 4"
                    ><tr>
                      <td>{{ row.texts[0] }}</td>
                      <td>{{ row.texts[1] }}</td>
                      <td>{{ row.texts[2] }}</td>
                      <td>{{ row.texts[3] }}</td>
                      <td>{{ row.texts[4] }}</td>
                      <td>
                        <span class="pending-tag">{{ row.texts[5] }}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          class="dispatch-button"
                          @click="page.act('立即调度', row.key, 'dispatch-button')"
                        >
                          {{ row.texts[6] }}
                        </button>
                      </td>
                    </tr></template
                  ></template
                >
              </tbody>
            </table>
          </div>
        </section>
        <section class="panel fleet-panel" aria-label="无人机运行概览">
          <div class="panel-heading">
            <h2>无人机运行概览</h2>
            <button type="button" class="more-button" @click="page.act('查看全部', undefined, 'more-button')">
              查看全部<img src="/delivery-assets/ops-workbench-notifications/chevron-right.svg" alt="" />
            </button>
          </div>
          <div class="table-scroll" tabindex="0" aria-label="无人机运行概览表格，可横向滚动">
            <table class="fleet-table">
              <colgroup>
                <col style="width: 27%" />
                <col style="width: 18.5%" />
                <col style="width: 54.5%" />
              </colgroup>
              <thead>
                <tr>
                  <th>无人机</th>
                  <th>状态</th>
                  <th>当前任务</th>
                </tr>
              </thead>
              <tbody>
                <template v-for="row in page.rows('g1')" :key="row.key"
                  ><template v-if="row.variant === 0"
                    ><tr>
                      <td>
                        <div class="fleet-device">
                          <img
                            src="/delivery-assets/ops-workbench-notifications/drone-device.png"
                            alt="UAV-01"
                          /><span>{{ row.texts[0] }}</span>
                        </div>
                      </td>
                      <td>
                        <span class="fleet-state online"><i></i>{{ row.texts[1] }}</span>
                      </td>
                      <td>
                        <div class="task-id">
                          {{ row.texts[2] }}<span>{{ row.texts[3] }}</span>
                        </div>
                        <p class="task-route">{{ row.texts[4] }}<br />{{ row.texts[5] }}</p>
                      </td>
                    </tr></template
                  ><template v-if="row.variant === 1"
                    ><tr>
                      <td>
                        <div class="fleet-device">
                          <img
                            src="/delivery-assets/ops-workbench-notifications/drone-device.png"
                            alt="UAV-02"
                          /><span>{{ row.texts[0] }}</span>
                        </div>
                      </td>
                      <td>
                        <span class="fleet-state online"><i></i>{{ row.texts[1] }}</span>
                      </td>
                      <td>
                        <div class="task-id">
                          {{ row.texts[2] }}<span>{{ row.texts[3] }}</span>
                        </div>
                        <p class="task-route">{{ row.texts[4] }}<br />{{ row.texts[5] }}</p>
                      </td>
                    </tr></template
                  ><template v-if="row.variant === 2"
                    ><tr>
                      <td>
                        <div class="fleet-device">
                          <img
                            src="/delivery-assets/ops-workbench-notifications/uav-offline.svg"
                            alt="UAV-03"
                          /><span>{{ row.texts[0] }}</span>
                        </div>
                      </td>
                      <td>
                        <span class="fleet-state offline"><i></i>{{ row.texts[1] }}</span>
                      </td>
                      <td>
                        <p class="task-id">{{ row.texts[2] }}</p>
                        <p class="task-route">{{ row.texts[3] }}</p>
                      </td>
                    </tr></template
                  ></template
                >
              </tbody>
            </table>
          </div>
        </section>
        <section class="panel map-panel" aria-label="配送运行地图">
          <div class="panel-heading map-heading">
            <h2>配送运行地图</h2>
            <div class="map-legend">
              <span
                ><img
                  src="/delivery-assets/ops-workbench-notifications/map-station.svg"
                  alt=""
                />配送服务站</span
              ><span
                ><img src="/delivery-assets/ops-workbench-notifications/legend-pin.svg" alt="" />收货点</span
              ><span
                ><img
                  src="/delivery-assets/ops-workbench-notifications/map-drone.svg"
                  alt=""
                />无人机位置</span
              ><span><i class="route-sample"></i>飞行轨迹</span>
            </div>
          </div>
          <div class="map-stage">
            <ComputerMap
              ref="computerMap"
              external-zoom
              :scene="mapData.scene.value"
              :status-text="mapData.status.value"
              :route-padding="[90, 120, 100, 110]"
              :icons="{
                station: '/delivery-assets/ops-workbench-notifications/map-station.svg',
                node: '/delivery-assets/ops-workbench-notifications/map-pin.svg',
                drone: '/delivery-assets/ops-workbench-notifications/map-drone.svg',
                stationSize: [57, 46],
                nodeSize: [29, 37],
                droneSize: [52, 44],
              }"
            />
            <div class="map-tools">
              <div class="zoom-buttons">
                <button type="button" aria-label="放大地图" @click="computerMap?.zoomIn()">
                  <img src="/delivery-assets/ops-workbench-notifications/plus.svg" alt="" /></button
                ><button type="button" aria-label="缩小地图" @click="computerMap?.zoomOut()">
                  <img src="/delivery-assets/ops-workbench-notifications/minus.svg" alt="" />
                </button>
              </div>
              <button
                type="button"
                class="locate-button"
                aria-label="定位地图"
                @click="computerMap?.locate()"
                title="定位电脑位置"
              >
                <img src="/delivery-assets/ops-workbench-notifications/map-locate.svg" alt="" />
              </button>
            </div>
          </div>
        </section>
        <section class="panel events-panel" aria-label="最新事件与告警">
          <div class="panel-heading"><h2>最新事件与告警</h2></div>
          <ol class="event-list">
            <li class="event">
              <img
                src="/delivery-assets/ops-workbench-notifications/event-takeoff.svg"
                class="event-icon"
                alt=""
              /><time>10:22:31</time>
              <div>
                <h3>UAV-01 已起飞</h3>
                <p>任务 ORD-250520-0007 从 清远镇中心学校服务站 起飞，</p>
              </div>
            </li>
            <li class="event">
              <img
                src="/delivery-assets/ops-workbench-notifications/event-info.svg"
                class="event-icon"
                alt=""
              /><time>10:21:05</time>
              <div>
                <h3>NODE-001 视觉识别正常</h3>
                <p>收货垫视觉识别系统运行正常，设备状态良好</p>
              </div>
            </li>
            <li class="event event-warning">
              <img
                src="/delivery-assets/ops-workbench-notifications/event-alert.svg"
                class="event-icon"
                alt=""
              /><time>10:19:48</time>
              <div>
                <h3>UAV-02 电量偏低</h3>
                <p>当前电量 32%，建议尽快完成任务或返回换电</p>
              </div>
            </li>
            <li class="event">
              <img
                src="/delivery-assets/ops-workbench-notifications/event-delivered.svg"
                class="event-icon"
                alt=""
              /><time>10:16:12</time>
              <div>
                <h3>{{ page.display('ORD-250520-0006 已完成') }}</h3>
                <p>任务已成功送达 NODE-004 教职工公寓收货垫</p>
              </div>
            </li>
            <li class="event">
              <img
                src="/delivery-assets/ops-workbench-notifications/event-check.svg"
                class="event-icon"
                alt=""
              /><time>10:12:47</time>
              <div>
                <h3>UAV-03 设备自检完成</h3>
                <p>各项指标正常，系统就绪</p>
              </div>
            </li>
          </ol>
        </section>
      </div>
    </main>
    <aside
      class="notifications-drawer"
      id="notifications-drawer"
      role="dialog"
      aria-modal="false"
      aria-labelledby="notifications-title"
    >
      <div class="drawer-header">
        <div class="drawer-heading">
          <h2 id="notifications-title">消息通知</h2>
          <button
            id="close-notifications"
            class="close-button"
            type="button"
            aria-label="关闭消息通知"
            @click="page.act('关闭消息通知', undefined, 'close-button')"
          >
            <img src="/delivery-assets/ops-workbench-notifications/close.svg" alt="" />
          </button>
        </div>
        <div class="drawer-summary">
          <span>{{ page.unreadCount.value }}条未读</span
          ><button type="button" @click="page.act('全部标为已读', undefined, '')">全部标为已读</button>
        </div>
        <div class="notification-tabs" role="tablist" aria-label="消息分类">
          <button
            class="active"
            role="tab"
            aria-selected="true"
            type="button"
            @click="page.act('全部 8', undefined, 'active')"
          >
            全部&#160; 8</button
          ><button
            role="tab"
            aria-selected="false"
            type="button"
            @click="page.act('任务通知 5', undefined, '')"
          >
            任务通知&#160; 5</button
          ><button
            role="tab"
            aria-selected="false"
            type="button"
            @click="page.act('异常告警 3', undefined, '')"
          >
            异常告警&#160; 3
          </button>
        </div>
      </div>
      <div class="notification-scroll" tabindex="0" aria-label="通知列表">
        <div class="unread-list">
          <template v-for="row in page.rows('g2')" :key="row.key"
            ><template v-if="row.variant === 0"
              ><article :class="page.recordClass(row)">
                <div class="notice-icon warning">
                  <img src="/delivery-assets/ops-workbench-notifications/notice-warning.svg" alt="" />
                </div>
                <div class="notice-content">
                  <div class="notice-title">
                    <h3>{{ row.texts[0] }}</h3>
                    <span class="notice-badge">{{ row.texts[1] }}</span>
                  </div>
                  <p class="notice-copy">{{ row.texts[2] }}<br />{{ row.texts[3] }}</p>
                  <div class="notice-footer">
                    <span class="notice-meta">{{ row.texts[4] }}</span
                    ><button type="button" @click="page.act('查看异常', row.key, '')">
                      {{ row.texts[5] }}
                    </button>
                  </div>
                </div>
                <span class="unread-dot" aria-label="未读"></span></article></template
            ><template v-if="row.variant === 1"
              ><article :class="page.recordClass(row)">
                <div class="notice-icon order">
                  <img src="/delivery-assets/ops-workbench-notifications/notice-order.svg" alt="" />
                </div>
                <div class="notice-content">
                  <div class="notice-title">
                    <h3>{{ row.texts[0] }}</h3>
                    <span class="notice-badge">{{ row.texts[1] }}</span>
                  </div>
                  <p class="notice-copy">{{ row.texts[2] }}<br />{{ row.texts[3] }}</p>
                  <div class="notice-footer">
                    <span class="notice-meta">{{ row.texts[4] }}</span
                    ><button type="button" @click="page.act('前往调度', row.key, '')">
                      {{ row.texts[5] }}
                    </button>
                  </div>
                </div>
                <span class="unread-dot" aria-label="未读"></span></article></template
            ><template v-if="row.variant === 2"
              ><article :class="page.recordClass(row)">
                <div class="notice-icon pin">
                  <img src="/delivery-assets/ops-workbench-notifications/notice-pin.svg" alt="" />
                </div>
                <div class="notice-content">
                  <div class="notice-title">
                    <h3>{{ row.texts[0] }}</h3>
                    <span class="notice-badge">{{ row.texts[1] }}</span>
                  </div>
                  <p class="notice-copy">{{ row.texts[2] }}<br />{{ row.texts[3] }}</p>
                  <div class="notice-footer">
                    <span class="notice-meta">{{ row.texts[4] }}</span
                    ><button type="button" @click="page.act('查看任务', row.key, '')">
                      {{ row.texts[5] }}
                    </button>
                  </div>
                </div>
                <span class="unread-dot" aria-label="未读"></span></article></template
          ></template>
        </div>
        <div class="earlier-label"><span>更早</span></div>
        <div class="earlier-list">
          <template v-for="row in page.rows('g3')" :key="row.key"
            ><template v-if="row.variant === 0"
              ><article :class="page.recordClass(row)">
                <div class="notice-icon heart">
                  <img src="/delivery-assets/ops-workbench-notifications/notice-heart.svg" alt="" />
                </div>
                <div class="notice-content">
                  <h3>{{ row.texts[0] }}</h3>
                  <p class="notice-copy">{{ row.texts[1] }}</p>
                  <p class="notice-meta">{{ row.texts[2] }}</p>
                </div>
              </article></template
            ><template v-if="row.variant === 1"
              ><article :class="page.recordClass(row)">
                <div class="notice-icon mission">
                  <img src="/delivery-assets/ops-workbench-notifications/notice-mission.svg" alt="" />
                </div>
                <div class="notice-content">
                  <h3>{{ row.texts[0] }}</h3>
                  <p class="notice-copy">{{ row.texts[1] }}<br />{{ row.texts[2] }}</p>
                  <p class="notice-meta">{{ row.texts[3] }}</p>
                </div>
              </article></template
            ><template v-if="row.variant === 2"
              ><article :class="page.recordClass(row)">
                <div class="notice-icon complete">
                  <img src="/delivery-assets/ops-workbench-notifications/notice-complete.svg" alt="" />
                </div>
                <div class="notice-content">
                  <h3>{{ row.texts[0] }}</h3>
                  <p class="notice-copy">{{ row.texts[1] }}<br />{{ row.texts[2] }}</p>
                  <p class="notice-meta">{{ row.texts[3] }}</p>
                </div>
              </article></template
            ></template
          >
        </div>
      </div>
      <div class="notification-settings">
        <button type="button" @click="page.act('通知设置', undefined, '')">
          <img src="/delivery-assets/ops-workbench-notifications/settings.svg" alt="" />通知设置
        </button>
      </div>
      <div class="drawer-actions">
        <button class="clear-button" type="button" @click="page.act('清除已读', undefined, 'clear-button')">
          清除已读</button
        ><button class="all-button" type="button" @click="page.act('查看全部通知', undefined, 'all-button')">
          查看全部通知
        </button>
      </div>
    </aside>
  </div>
</template>
<style scoped src="./ops-notifications.css"></style>
<style scoped>
.map-stage > .flight-routes,
.map-stage > .map-marker {
  pointer-events: none;
}
</style>
