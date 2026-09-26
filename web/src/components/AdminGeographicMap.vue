<script setup lang="ts">
import { Refresh } from '@element-plus/icons-vue'
import { ref, nextTick } from 'vue'
import ComputerMap from '@/modules/delivery/components/ComputerMap.vue'
import type { DeliveryMapScene, MapMarker } from '@/modules/delivery/maps/scene'
defineProps<{
  scene: DeliveryMapScene
  status: string
  selection: string
  options: { value: string; label: string }[]
  loading?: boolean
  overview?: boolean
}>()
const emit = defineEmits<{ select: [value: string | MapMarker]; refresh: [] }>()
const map = ref<InstanceType<typeof ComputerMap>>()
function select(value: string | MapMarker) {
  emit('select', value)
  void nextTick(() => map.value?.fitRoute())
}
const icons = {
  station: '/delivery-assets/user-order-detail/map-origin.svg',
  node: '/delivery-assets/ops-missions/map-node.svg',
  drone: '/delivery-assets/ops-missions/mission-drone.svg',
  stationSize: [38, 38] as [number, number],
  nodeSize: [30, 38] as [number, number],
  droneSize: [40, 40] as [number, number],
}
</script>
<template>
  <div class="admin-geographic-map" :class="{ 'admin-geographic-overview': overview }">
    <div class="admin-map-tools">
      <div class="admin-map-legend" aria-label="地图图例">
        <span><img :src="icons.station" alt="" />配送站</span>
        <span><img :src="icons.node" alt="" />收货节点</span>
        <span><i class="admin-map-line"></i>{{ overview ? '直线预览' : '站点关联' }}</span>
        <template v-if="overview">
          <span><i class="admin-map-line track"></i>回传轨迹</span>
          <span><img :src="icons.drone" alt="" />无人机回传位置</span>
        </template>
      </div>
      <el-select
        class="admin-map-picker"
        :model-value="selection || undefined"
        aria-label="定位地图点位"
        placeholder="选择地图点位"
        clearable
        filterable
        :loading="loading"
        @update:model-value="select($event || '')"
      >
        <el-option
          v-for="option in options"
          :key="option.value"
          :value="option.value"
          :label="option.label"
        />
      </el-select>
      <button
        class="admin-map-refresh"
        type="button"
        title="刷新地图数据"
        aria-label="刷新地图数据"
        :disabled="loading"
        @click="emit('refresh')"
      >
        <Refresh />
      </button>
    </div>
    <div class="admin-map-viewport">
      <ComputerMap
        ref="map"
        :scene="scene"
        :icons="icons"
        :status-text="status"
        :route-padding="[70, 100, 95, 100]"
        selectable
        @marker-select="select"
      />
    </div>
    <p v-if="status === '地图数据加载失败'" class="admin-map-error" role="alert">地图数据加载失败</p>
  </div>
</template>
<style scoped>
.admin-geographic-map {
  min-width: 0;
  width: 100%;
}
.admin-map-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  padding: 8px 0;
}
.admin-map-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  flex: 1 1 280px;
  gap: 8px 12px;
  color: #617082;
  font-size: 12px;
  line-height: 20px;
}
.admin-map-legend > span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}
.admin-map-legend img {
  width: 19px;
  height: 19px;
  object-fit: contain;
}
.admin-map-line {
  width: 23px;
  border-top: 2px dashed #ff5014;
}
.admin-map-line.track {
  border-color: #1679ff;
  border-top-style: solid;
}
.admin-map-picker {
  flex: 1 1 210px;
  width: 210px;
  max-width: 340px;
  min-width: 0;
}
.admin-map-refresh {
  flex: 0 0 32px;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  padding: 6px;
  border: 1px solid #d9e1ee;
  border-radius: 4px;
  background: #fff;
  color: #627084;
  cursor: pointer;
}
.admin-map-refresh svg {
  width: 18px;
  height: 18px;
}
.admin-map-refresh:hover {
  color: #ff5014;
  border-color: #ff5014;
}
.admin-map-refresh:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.admin-map-viewport {
  position: relative;
  width: 100%;
  height: 360px;
  min-width: 0;
  overflow: hidden;
  border: 1px solid #dfe7ef;
  border-radius: 6px;
  isolation: isolate;
}
.admin-map-error {
  margin: 6px 0;
  color: #b52d2d;
  font-size: 12px;
}
.admin-geographic-overview .admin-map-viewport {
  height: 390px;
}
@media (max-width: 760px) {
  .admin-map-viewport,
  .admin-geographic-overview .admin-map-viewport {
    height: 320px;
  }
}
</style>
