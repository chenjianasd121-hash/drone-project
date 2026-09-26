<script setup lang="ts">
import UserStations from './UserStations.vue'
import { useUserLocations } from '@/modules/delivery/composables/useUserPages'
const live = useUserLocations()
</script>
<template>
  <div class="fidelity-page fidelity-user-node drawer-open" data-fidelity="user-node">
    <UserStations />
    <aside
      class="node-drawer"
      id="node-drawer"
      role="dialog"
      aria-modal="false"
      aria-labelledby="drawer-title"
      aria-describedby="drawer-description"
    >
      <button
        class="close-drawer"
        id="close-drawer"
        type="button"
        aria-label="关闭节点详情"
        @click="
          live.router.replace({
            path: '/user/stations',
            query: { station: live.stationId.value || undefined },
          })
        "
      >
        <img src="/delivery-assets/user-node-detail/close.svg" alt="" width="24" height="24" />
      </button>
      <header class="drawer-heading">
        <img src="/delivery-assets/user-node-detail/drawer-pin.svg" alt="" width="23" height="29" />
        <h2 id="drawer-title" tabindex="-1">
          {{ live.node.value ? live.node.value.node_id + ' ' + live.node.value.node_name : '节点暂不可用' }}
        </h2>
        <span class="enabled-badge">{{ live.node.value ? '已启用' : '--' }}</span>
      </header>
      <dl class="node-properties">
        <div>
          <dt>节点类型</dt>
          <dd>智能收货节点（固定）</dd>
        </div>
        <div>
          <dt>可选起点</dt>
          <dd>{{ live.station.value?.station_name || '--' }}</dd>
        </div>
        <div>
          <dt>投放方式</dt>
          <dd><span class="small-zone-badge">受控投放区域</span></dd>
        </div>
        <div>
          <dt>着陆垫尺寸</dt>
          <dd>--</dd>
        </div>
      </dl>
      <div class="recognition-row">
        <figure class="tag-photo">
          <figcaption>AprilTag 视觉识别标识</figcaption>
          <img
            src="/delivery-assets/user-node-detail/apriltag-reference.png"
            alt="草地上的黑白 AprilTag 识别垫"
            width="132"
            height="99"
          />
        </figure>
        <div class="zone-badge">
          <img src="/delivery-assets/user-node-detail/zone-star.svg" alt="" width="25" height="25" /><span
            >受控投放区域</span
          >
        </div>
      </div>
      <dl class="service-properties">
        <div>
          <dt>服务时间</dt>
          <dd>--</dd>
        </div>
        <div>
          <dt>AprilTag ID</dt>
          <dd>{{ live.node.value?.april_tag_id ?? '--' }}</dd>
        </div>
      </dl>
      <p class="drawer-description" id="drawer-description">
        无人机通过 AprilTag 精准识别后在固定区域安全投放。
      </p>
      <div class="drawer-actions">
        <button
          type="button"
          class="send-button"
          :disabled="!live.node.value || !!live.locations.error.value"
          @click="live.send"
        >
          寄到此节点</button
        ><button
          type="button"
          class="route-button"
          :disabled="!live.station.value || !live.node.value"
          @click="
            live.router.replace({
              path: '/user/stations',
              query: {
                station: live.station.value?.station_id,
                target: live.node.value?.node_id,
                preview: '1',
              },
            })
          "
        >
          查看配送路线
        </button>
      </div>
    </aside>
  </div>
</template>
<style scoped src="./user-node.css"></style>
<style scoped>
.drawer-heading h2,
.node-properties dd {
  overflow-wrap: anywhere;
}
.send-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
