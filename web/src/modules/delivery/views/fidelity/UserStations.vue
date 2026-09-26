<script setup lang="ts">
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import ComputerMap from '@/modules/delivery/components/ComputerMap.vue'
import { ref } from 'vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
import { useUserLocations } from '@/modules/delivery/composables/useUserPages'
const page = useFidelityPage('user-stations')
const live = useUserLocations()
const computerMap = ref<InstanceType<typeof ComputerMap>>()
</script>
<template>
  <div class="fidelity-page fidelity-user-stations" data-fidelity="user-stations">
    <WorkspaceHeader role="USER" />

    <main class="page-content">
      <div class="banner-scene" aria-hidden="true">
        <img
          src="/delivery-assets/user-stations/banner-right.png"
          alt=""
          width="2079"
          height="756"
          fetchpriority="high"
        />
      </div>
      <section class="page-intro" aria-labelledby="page-title">
        <h1 id="page-title">服务站点与收货节点</h1>
        <div class="title-rule" aria-hidden="true"></div>
        <p>云翼乡递采用预配置的固定配送站与智能收货节点，保障配送安全、稳定、可追踪。</p>
      </section>

      <p v-if="live.locations.error.value" class="restore-feedback" role="alert">
        {{ live.locations.error.value }}
      </p>
      <div class="station-workspace">
        <aside class="filter-panel" aria-labelledby="filter-heading">
          <h2 id="filter-heading">
            <img
              src="/delivery-assets/user-stations/filter-building.svg"
              alt=""
              width="22"
              height="22"
            />站点筛选
          </h2>
          <div class="search-field">
            <input
              type="search"
              id="station-search"
              placeholder="搜索站点名称"
              aria-label="搜索站点名称"
              autocomplete="off"
              v-model="live.keyword.value"
              @input="computerMap?.fitRoute()"
              data-field="station-search"
            /><button
              class="search-button appearance-only"
              type="button"
              aria-label="搜索"
              @click="live.locations.refresh"
            >
              <img src="/delivery-assets/user-stations/search.svg" alt="" width="20" height="20" />
            </button>
          </div>
          <div class="filter-group">
            <h3>站点类型</h3>
            <div class="type-options" aria-label="站点类型" @click="computerMap?.fitRoute()">
              <button
                class="type-option appearance-only"
                type="button"
                :aria-pressed="live.mode.value === '配送站'"
                :class="{ selected: live.mode.value === '配送站' }"
                @click="live.mode.value = '配送站'"
              >
                配送站</button
              ><button
                class="type-option appearance-only"
                type="button"
                :aria-pressed="live.mode.value === '收货节点'"
                :class="{ selected: live.mode.value === '收货节点' }"
                @click="live.mode.value = '收货节点'"
              >
                收货节点</button
              ><button
                class="type-option appearance-only"
                type="button"
                :aria-pressed="live.mode.value === '全部'"
                :class="{ selected: live.mode.value === '全部' }"
                @click="live.mode.value = '全部'"
              >
                全部
              </button>
            </div>
          </div>
          <div class="filter-group status-group">
            <h3>状态筛选</h3>
            <button
              class="status-select appearance-only"
              type="button"
              aria-label="状态筛选，已启用"
              @click="page.act('已启用', undefined, 'status-select appearance-only')"
            >
              <span>已启用</span
              ><img src="/delivery-assets/user-stations/chevron-down.svg" alt="" width="20" height="20" />
            </button>
          </div>
          <p class="filter-summary">
            <img src="/delivery-assets/user-stations/filter-summary.svg" alt="" width="23" height="23" /><span
              >共 <em>{{ live.locations.value.value?.stations.length ?? '--' }}</em> 配送站，<em>{{
                live.locations.value.value?.nodes.length ?? '--'
              }}</em>
              收货节点</span
            >
          </p>
        </aside>

        <section class="map-panel" aria-label="配送站与收货节点地图">
          <div class="map-viewport">
            <ComputerMap
              ref="computerMap"
              external-zoom
              selectable
              :scene="live.mapScene.value"
              :icons="{
                station: '/delivery-assets/user-stations/station-drone.svg',
                node: '/delivery-assets/user-stations/node-pin.svg',
                stationSize: [58, 58],
                nodeSize: [29, 37],
                stationFrame: true,
              }"
              @marker-select="live.selectMarker"
            />
            <div class="map-legend">
              <div>
                <img
                  src="/delivery-assets/user-stations/station-drone.svg"
                  alt=""
                  width="23"
                  height="23"
                /><span>配送站<small>（无人机起降点）</small></span>
              </div>
              <div>
                <img src="/delivery-assets/user-stations/node-pin.svg" alt="" width="23" height="23" /><span
                  >智能收货节点<small>（收货垫）</small></span
                >
              </div>
            </div>
            <div class="map-zoom" aria-label="地图缩放">
              <button type="button" id="zoom-in" aria-label="放大地图" @click="computerMap?.zoomIn()">
                +</button
              ><button type="button" id="zoom-out" aria-label="缩小地图" @click="computerMap?.zoomOut()">
                −
              </button>
            </div>
          </div>
        </section>

        <aside class="station-details" aria-label="当前配送站与收货节点信息">
          <section class="station-card" aria-labelledby="station-name">
            <div class="station-overview">
              <div class="station-heading">
                <img src="/delivery-assets/user-stations/station-drone.svg" alt="" width="37" height="37" />
                <h2 id="station-name">{{ live.station.value?.station_name || '暂无配送站' }}</h2>
                <span class="status-badge">{{ live.station.value ? '已启用' : '--' }}</span>
              </div>
              <h3>配送站编号</h3>
              <p class="service-description">{{ live.station.value?.station_id || '--' }}</p>
            </div>
            <div class="served-nodes">
              <h3>
                可选收货节点 <span>{{ live.nodes.value.length }}</span>
              </h3>
              <ul>
                <li v-for="node in live.nodes.value.slice(0, 3)" :key="node.node_id">
                  <img
                    src="/delivery-assets/user-stations/node-pin-small.svg"
                    alt=""
                    width="16"
                    height="18"
                  /><button class="node-id" :title="node.node_id" @click="live.openNode(node.node_id)">
                    {{ node.node_id }}</button
                  ><span class="node-name">{{ node.node_name }}</span
                  ><span class="status-badge">已启用</span>
                </li>
                <li v-if="!live.nodes.value.length">暂无可用收货节点</li>
              </ul>
            </div>
          </section>
          <section class="node-card" aria-labelledby="node-title">
            <div class="node-heading">
              <h2 id="node-title">
                <button
                  :disabled="!live.node.value"
                  @click="live.node.value && live.openNode(live.node.value.node_id)"
                >
                  <span>{{ live.node.value?.node_id || '--' }}</span>
                  {{ live.node.value?.node_name || '暂无收货节点' }}
                </button>
              </h2>
              <span class="status-badge">{{ live.node.value ? '已启用' : '--' }}</span>
            </div>
            <div class="node-photo-row">
              <img
                class="node-photo"
                src="/delivery-assets/user-stations/node-pad-photo.png"
                alt="收货垫示意图"
                width="1404"
                height="1120"
              />
              <div class="node-tags">
                <span class="field-label">目标标记</span
                ><span class="tag-apriltag">AprilTag {{ live.node.value?.april_tag_id ?? '--' }}</span
                ><span class="tag-safe"
                  ><img
                    src="/delivery-assets/user-stations/safe-region.svg"
                    alt=""
                    width="12"
                    height="14"
                  />固定节点</span
                >
              </div>
            </div>
            <dl class="node-specs">
              <div>
                <dt>经度</dt>
                <dd>{{ live.node.value?.longitude_deg ?? '--' }}</dd>
              </div>
              <div>
                <dt>纬度</dt>
                <dd>{{ live.node.value?.latitude_deg ?? '--' }}</dd>
              </div>
            </dl>
            <p class="node-address">
              <img
                src="/delivery-assets/user-stations/location-dark.svg"
                alt=""
                width="13"
                height="15"
              /><span>{{ live.node.value?.node_name || '--' }}</span>
            </p>
          </section>
        </aside>
      </div>

      <section class="features" aria-label="服务站点说明">
        <article class="feature-card route-feature">
          <img
            class="feature-symbol"
            src="/delivery-assets/user-stations/feature-drone-parcel.svg"
            alt=""
            width="80"
            height="92"
          />
          <div class="feature-copy">
            <h2>固定配送路线</h2>
            <p>无人机沿预设航线飞行，配送站为<br class="desktop-break" />固定起降点，路线可控、可追踪。</p>
          </div>
          <img
            class="feature-scene"
            src="/delivery-assets/user-stations/feature-route.svg"
            alt=""
            width="122"
            height="110"
          />
        </article>
        <article class="feature-card safe-feature">
          <img
            class="feature-symbol"
            src="/delivery-assets/user-stations/feature-shield.svg"
            alt=""
            width="70"
            height="80"
          />
          <div class="feature-copy">
            <h2>安全投放区域</h2>
            <p>
              智能收货节点通过 AprilTag 精确识别，<br class="desktop-break" />受控区域投放，保障包裹安全。
            </p>
          </div>
          <img
            class="feature-scene"
            src="/delivery-assets/user-stations/feature-pad-parcel.svg"
            alt=""
            width="136"
            height="112"
          />
        </article>
        <article class="feature-card operator-feature">
          <img
            class="feature-symbol"
            src="/delivery-assets/user-stations/feature-operator.svg"
            alt=""
            width="62"
            height="80"
          />
          <div class="feature-copy">
            <h2>运营人工确认</h2>
            <p>
              配送任务由平台运营人员配置与监控，<br
                class="desktop-break"
              />异常情况人工介入处理，确保配送安全。
            </p>
          </div>
          <img
            class="feature-scene"
            src="/delivery-assets/user-stations/feature-monitor.svg"
            alt=""
            width="140"
            height="108"
          />
        </article>
      </section>
      <p class="platform-note">
        <img src="/delivery-assets/user-stations/info.svg" alt="" width="19" height="19" /><span
          >本平台为受控环境下的无人机配送系统，所有飞行与投放任务均在预设范围内执行，持续优化以提升安全与体验。</span
        >
      </p>
    </main>
  </div>
</template>
<style scoped src="./user-stations.css"></style>
<style scoped>
.restore-feedback {
  color: #b52d2d;
  padding: 8px 0;
}
.restore-map-label {
  position: absolute;
  right: 12px;
  top: 12px;
  color: #728091;
  background: #ffffffdf;
  padding: 3px 8px;
  font-size: 12px;
  border-radius: 3px;
}
.node-marker span {
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.station-heading h2,
.node-heading h2,
.node-name,
.node-id {
  min-width: 0;
  white-space: normal;
  overflow-wrap: anywhere;
}
.station-heading,
.node-heading {
  align-items: flex-start;
}
.station-heading .status-badge,
.node-heading .status-badge {
  flex-shrink: 0;
}
.node-heading h2 {
  flex: 1;
}
.node-heading button {
  max-width: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
}
.served-nodes li {
  grid-template-columns: 16px minmax(60px, 75px) minmax(0, 1fr) auto;
  align-items: start;
  gap: 5px;
}
.served-nodes .node-name {
  overflow: visible;
}
button.appearance-only,
.node-id,
.node-heading button {
  cursor: pointer;
}
.node-id,
.node-heading button {
  border: 0;
  background: transparent;
  padding: 0;
  color: inherit;
  font: inherit;
  text-align: left;
}
button:disabled {
  cursor: not-allowed;
}
.map-layer,
.map-legend,
.restore-map-label {
  pointer-events: none;
}
.map-layer .station-marker,
.map-layer .node-marker {
  pointer-events: auto;
}
</style>
