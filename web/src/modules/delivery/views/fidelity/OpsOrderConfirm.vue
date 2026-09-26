<script setup lang="ts">
import { ref } from 'vue'
import ComputerMap from '@/modules/delivery/components/ComputerMap.vue'
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
const page = useFidelityPage('ops-order-confirm')
const computerMap = ref<InstanceType<typeof ComputerMap>>()
</script>
<template>
  <div class="fidelity-page fidelity-ops-order-confirm" data-fidelity="ops-order-confirm">
    <WorkspaceHeader role="OPERATOR" />
    <main>
      <div class="page-heading">
        <h1>订单调度</h1>
        <p>确认配送条件后，为订单分配可用无人机并创建配送任务。</p>
      </div>
      <div class="dispatch-columns">
        <section class="panel order-panel" aria-labelledby="order-title">
          <h2 id="order-title">订单信息</h2>
          <dl class="order-information">
            <div class="field-row">
              <dt>
                <span class="field-icon"
                  ><img
                    class="icon"
                    src="/delivery-assets/ops-order-dialog/field-order.svg"
                    alt=""
                    aria-hidden="true" /></span
                ><span>订单号</span>
              </dt>
              <dd>{{ page.display('CYXD20260902001') }}<span class="pending-badge">待调度</span></dd>
            </div>
            <div class="field-row route-field">
              <dt>
                <span class="field-icon"
                  ><img
                    class="icon"
                    src="/delivery-assets/ops-order-dialog/field-route.svg"
                    alt=""
                    aria-hidden="true" /></span
                ><span>配送路线</span>
              </dt>
              <dd>学校配送服务站 → NODE-001 宿舍区智能收货垫</dd>
            </div>
            <div class="field-row">
              <dt>
                <span class="field-icon"
                  ><img
                    class="icon"
                    src="/delivery-assets/ops-order-dialog/field-recipient.svg"
                    alt=""
                    aria-hidden="true" /></span
                ><span>收件人</span>
              </dt>
              <dd><span>张*学</span><span class="recipient-phone">138*****6688</span></dd>
            </div>
            <div class="field-row">
              <dt>
                <span class="field-icon"
                  ><img
                    class="icon"
                    src="/delivery-assets/ops-order-dialog/field-parcel.svg"
                    alt=""
                    aria-hidden="true" /></span
                ><span>包裹类型</span>
              </dt>
              <dd>日用品</dd>
            </div>
            <div class="field-row">
              <dt>
                <span class="field-icon"
                  ><img
                    class="icon"
                    src="/delivery-assets/ops-order-dialog/field-weight.svg"
                    alt=""
                    aria-hidden="true" /></span
                ><span>重量</span>
              </dt>
              <dd>1.2 kg</dd>
            </div>
            <div class="field-row">
              <dt>
                <span class="field-icon"
                  ><img
                    class="icon"
                    src="/delivery-assets/ops-order-dialog/field-note.svg"
                    alt=""
                    aria-hidden="true" /></span
                ><span>备注</span>
              </dt>
              <dd>无</dd>
            </div>
            <div class="field-row">
              <dt>
                <span class="field-icon"
                  ><img
                    class="icon"
                    src="/delivery-assets/ops-order-dialog/field-time.svg"
                    alt=""
                    aria-hidden="true" /></span
                ><span>创建时间</span>
              </dt>
              <dd><time datetime="2025-06-02T10:15:24">2025-06-02 10:15:24</time></dd>
            </div>
          </dl>
          <section class="route-card" aria-labelledby="route-title">
            <h3 id="route-title">推荐飞行路线</h3>
            <div class="route-map" role="group" aria-label="真实地图与任务图标示意">
              <ComputerMap ref="computerMap" toolbar-top /><img
                class="map-route"
                src="/delivery-assets/ops-order-dialog/planned-route.svg"
                alt=""
                width="470"
                height="224"
              />
              <div class="map-start map-pin">
                <img
                  class="icon"
                  src="/delivery-assets/ops-order-dialog/pin-start.svg"
                  alt=""
                  aria-hidden="true"
                />
                <div class="map-label"><b>起点</b><span>学校配送服务站</span></div>
              </div>
              <div class="map-end map-pin">
                <img
                  class="icon"
                  src="/delivery-assets/ops-order-dialog/pin-end.svg"
                  alt=""
                  aria-hidden="true"
                />
                <div class="map-label"><b>终点</b><span>NODE-001</span><span>宿舍区智能收货垫</span></div>
              </div>
              <img
                class="waypoint"
                src="/delivery-assets/ops-order-dialog/waypoint.svg"
                alt=""
                width="28"
                height="28"
              />
              <div class="distance-label"><span>2.6 km</span><span>预计 6 分钟</span></div>
            </div>
            <div class="map-legend">
              <span><i class="route-sample" aria-hidden="true"></i>推荐航线</span
              ><span
                ><img
                  class="icon"
                  src="/delivery-assets/ops-order-dialog/landing-pad.svg"
                  alt=""
                  aria-hidden="true"
                />推荐起降点</span
              ><span
                ><img
                  class="icon"
                  src="/delivery-assets/ops-order-dialog/wireless-green.svg"
                  alt=""
                  aria-hidden="true"
                />图传覆盖良好</span
              >
            </div>
          </section>
        </section>
        <section class="panel equipment-panel" aria-labelledby="equipment-title">
          <h2 id="equipment-title">选择执行设备</h2>
          <div class="device-list">
            <article class="device-card selected" aria-label="UAV-01，当前选中">
              <img
                class="device-art"
                src="/delivery-assets/ops-order-dialog/dispatch-drone.svg"
                alt="配送无人机 UAV-01"
                width="165"
                height="76"
              />
              <div class="device-info">
                <div class="device-title">
                  <h3>UAV-01</h3>
                  <span class="online"><i aria-hidden="true"></i>在线</span>
                </div>
                <dl class="device-data">
                  <dt>电量</dt>
                  <dd class="battery-value">
                    <img
                      class="icon"
                      src="/delivery-assets/ops-order-dialog/battery.svg"
                      alt=""
                      aria-hidden="true"
                    /><span>76%</span>
                  </dd>
                  <dt>飞控连接</dt>
                  <dd class="connection">
                    <img
                      class="icon"
                      src="/delivery-assets/ops-order-dialog/wireless-green.svg"
                      alt=""
                      aria-hidden="true"
                    /><span>已连接</span>
                  </dd>
                  <dt>当前 Mission</dt>
                  <dd>--</dd>
                  <dt>绑定 Agent</dt>
                  <dd>AGENT-01</dd>
                </dl>
              </div>
              <span class="selection-indicator" aria-label="已选中"
                ><img
                  class="icon"
                  src="/delivery-assets/ops-order-dialog/check-selected.svg"
                  alt=""
                  aria-hidden="true"
              /></span>
            </article>
            <article class="device-card" aria-label="UAV-02">
              <img
                class="device-art"
                src="/delivery-assets/ops-order-dialog/dispatch-drone.svg"
                alt="配送无人机 UAV-02"
                width="165"
                height="76"
              />
              <div class="device-info">
                <div class="device-title">
                  <h3>UAV-02</h3>
                  <span class="online"><i aria-hidden="true"></i>在线</span>
                </div>
                <dl class="device-data">
                  <dt>电量</dt>
                  <dd class="battery-value">
                    <img
                      class="icon"
                      src="/delivery-assets/ops-order-dialog/battery.svg"
                      alt=""
                      aria-hidden="true"
                    /><span>62%</span>
                  </dd>
                  <dt>飞控连接</dt>
                  <dd class="connection">
                    <img
                      class="icon"
                      src="/delivery-assets/ops-order-dialog/wireless-green.svg"
                      alt=""
                      aria-hidden="true"
                    /><span>已连接</span>
                  </dd>
                  <dt>当前 Mission</dt>
                  <dd>--</dd>
                  <dt>绑定 Agent</dt>
                  <dd>AGENT-02</dd>
                </dl>
              </div>
              <span class="selection-indicator" aria-label="未选中"
                ><img
                  class="icon"
                  src="/delivery-assets/ops-order-dialog/radio-empty.svg"
                  alt=""
                  aria-hidden="true"
              /></span>
            </article>
          </div>
          <section class="agent-card" aria-labelledby="agent-title">
            <h3 id="agent-title">当前绑定 Agent 详情</h3>
            <div class="agent-detail">
              <div class="agent-picture">
                <img
                  src="/delivery-assets/ops-order-dialog/agent-device.svg"
                  alt="黑色 Agent 终端"
                  width="144"
                  height="168"
                />
              </div>
              <dl>
                <dt>Agent 名称</dt>
                <dd>AGENT-01</dd>
                <dt>版本号</dt>
                <dd>v2.4.1</dd>
                <dt>最后心跳时间</dt>
                <dd><time datetime="2025-06-02T10:20:31">2025-06-02 10:20:31</time></dd>
                <dt>健康状态</dt>
                <dd class="health">
                  <img
                    class="icon"
                    src="/delivery-assets/ops-order-dialog/check-green.svg"
                    alt=""
                    aria-hidden="true"
                  />健康
                </dd>
              </dl>
            </div>
          </section>
        </section>
        <section class="panel preflight-panel" aria-labelledby="preflight-title">
          <h2 id="preflight-title">起飞前检查</h2>
          <ul>
            <li>
              <img
                class="icon"
                src="/delivery-assets/ops-order-dialog/check-green.svg"
                alt=""
                aria-hidden="true"
              /><span>Agent 在线</span><strong>通过</strong>
            </li>
            <li>
              <img
                class="icon"
                src="/delivery-assets/ops-order-dialog/check-green.svg"
                alt=""
                aria-hidden="true"
              /><span>飞控通信正常</span><strong>通过</strong>
            </li>
            <li>
              <img
                class="icon"
                src="/delivery-assets/ops-order-dialog/check-green.svg"
                alt=""
                aria-hidden="true"
              /><span>电量满足要求（≥ 30%）</span><strong>通过</strong>
            </li>
            <li>
              <img
                class="icon"
                src="/delivery-assets/ops-order-dialog/check-green.svg"
                alt=""
                aria-hidden="true"
              /><span>摄像头正常</span><strong>通过</strong>
            </li>
            <li>
              <img
                class="icon"
                src="/delivery-assets/ops-order-dialog/check-green.svg"
                alt=""
                aria-hidden="true"
              /><span>AprilTag 目标已配置</span><strong>通过</strong>
            </li>
            <li>
              <img
                class="icon"
                src="/delivery-assets/ops-order-dialog/check-green.svg"
                alt=""
                aria-hidden="true"
              /><span>收货节点状态正常</span><strong>通过</strong>
            </li>
            <li>
              <img
                class="icon"
                src="/delivery-assets/ops-order-dialog/check-green.svg"
                alt=""
                aria-hidden="true"
              /><span>投放机构安全锁定</span><strong>通过</strong>
            </li>
          </ul>
        </section>
      </div>
    </main>
    <footer class="action-bar">
      <button class="back-button" type="button" @click="page.act('返回', undefined, 'back-button')">
        返回
      </button>
      <div class="footer-actions">
        <button
          class="save-button"
          type="button"
          @click="page.act('保存为待调度', undefined, 'save-button')"
          :disabled="false || page.busy.value"
        >
          保存为待调度</button
        ><button
          id="open-confirmation"
          class="create-button"
          type="button"
          aria-haspopup="dialog"
          aria-controls="mission-confirmation"
          @click="page.act('创建 Mission 并进入确认', undefined, 'create-button')"
        >
          创建 Mission 并进入确认
        </button>
      </div>
    </footer>
    <dialog
      id="mission-confirmation"
      class="mission-dialog"
      aria-labelledby="confirmation-title"
      aria-describedby="mission-warning"
      tabindex="-1"
      :ref="page.dialogRef"
      @cancel.prevent="page.close()"
    >
      <div class="confirmation-heading">
        <h2 id="confirmation-title">确认创建 Mission</h2>
        <button
          class="close-dialog"
          id="close-confirmation"
          type="button"
          aria-label="关闭确认弹窗"
          @click="page.act('关闭确认弹窗', undefined, 'close-dialog')"
        >
          <img class="icon" src="/delivery-assets/ops-order-dialog/close.svg" alt="" aria-hidden="true" />
        </button>
      </div>
      <dl class="confirmation-details">
        <div>
          <dt>
            <span class="field-icon"
              ><img
                class="icon"
                src="/delivery-assets/ops-order-dialog/field-order.svg"
                alt=""
                aria-hidden="true" /></span
            >订单号
          </dt>
          <dd>{{ page.display('CYXD20260902001') }}</dd>
        </div>
        <div>
          <dt>
            <span class="field-icon"
              ><img
                class="icon"
                src="/delivery-assets/ops-order-dialog/field-wireless.svg"
                alt=""
                aria-hidden="true" /></span
            >无人机
          </dt>
          <dd>UAV-01</dd>
        </div>
        <div>
          <dt>
            <span class="field-icon"
              ><img
                class="icon"
                src="/delivery-assets/ops-order-dialog/field-agent.svg"
                alt=""
                aria-hidden="true" /></span
            >Agent
          </dt>
          <dd>AGENT-01</dd>
        </div>
        <div>
          <dt>
            <span class="field-icon"
              ><img
                class="icon"
                src="/delivery-assets/ops-order-dialog/field-node.svg"
                alt=""
                aria-hidden="true" /></span
            >收货节点
          </dt>
          <dd>NODE-001 宿舍区智能收货垫</dd>
        </div>
      </dl>
      <p id="mission-warning" class="mission-warning">
        <img
          class="icon"
          src="/delivery-assets/ops-order-dialog/warning.svg"
          alt=""
          aria-hidden="true"
        /><span>创建后任务将进入待起飞队列，请确认起飞前检查全部通过。</span>
      </p>
      <div class="confirmation-actions">
        <button id="cancel-confirmation" type="button" @click="page.act('取消', undefined, '')">取消</button
        ><button
          class="confirm-mission"
          type="button"
          @click="page.act('确认创建 Mission', undefined, 'confirm-mission')"
          :disabled="false || page.busy.value"
        >
          确认创建 Mission
        </button>
      </div>
    </dialog>
  </div>
</template>
<style scoped src="./ops-order-confirm.css"></style>
<style scoped>
.route-map > .map-route,
.route-map > .map-pin,
.route-map > .waypoint,
.route-map > .distance-label {
  pointer-events: none;
}
</style>
