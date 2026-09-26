<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Aim, Close, Minus, Plus, Refresh, FullScreen } from '@element-plus/icons-vue'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useComputerLocation } from '../composables/useComputerLocation'
import type { AmapMap, AmapCircleMarker, AmapCircle, AmapApi } from '../maps/amap'
import { routeIcons, type DeliveryMapRoute, type RouteIcons } from '../maps/route'
import { routeScene, sceneViewportKey, type DeliveryMapScene, type MapMarker } from '../maps/scene'
import { arrangeMapLabels } from '../maps/labels'
import { amapRouteLayer, leafletRouteLayer, type RouteLayer, type RoutePadding } from '../maps/route-layer'

const props = withDefaults(
  defineProps<{
    externalZoom?: boolean
    compact?: boolean
    toolbarTop?: boolean
    route?: DeliveryMapRoute
    scene?: DeliveryMapScene
    selectable?: boolean
    statusText?: string
    icons?: RouteIcons
    routePadding?: RoutePadding
  }>(),
  {
    externalZoom: false,
    compact: false,
    toolbarTop: false,
  },
)
const emit = defineEmits<{ markerSelect: [marker: MapMarker] }>()
const host = ref<HTMLDivElement>()
const location = useComputerLocation()
const following = ref(false)
const loading = ref(true)
const tileError = ref(false)
const zoom = ref(4)
const provider = ref<'loading' | 'osm' | 'amap'>('loading')
const mapError = ref('')
const routeError = ref('')
let satelliteMap: AmapMap | undefined
let satellitePoint: AmapCircleMarker | undefined
let satelliteAccuracy: AmapCircle | undefined
let amapApi: AmapApi | undefined
let convertPosition: (typeof import('../maps/amap'))['convertComputerPosition'] | undefined
let positionRevision = 0
let generation = 0
let disposed = false
let readyTimer: ReturnType<typeof setTimeout> | undefined
let map: L.Map | undefined
let tiles: L.TileLayer | undefined
let point: L.CircleMarker | undefined
let accuracy: L.Circle | undefined
let resize: ResizeObserver | undefined
let loaded = 0
let failed = 0
let locatedOnce = false
let recenterNextPosition = false
let initialLocationView = true
let routeLayer: RouteLayer | undefined
const scene = computed(() => props.scene || (props.route ? routeScene(props.route) : undefined))
const hasRoutePoints = computed(() => !!scene.value?.markers.length)
let viewportKey = ''
let labelsFrame = 0
function arrangeLabels() {
  cancelAnimationFrame(labelsFrame)
  if (!disposed)
    labelsFrame = requestAnimationFrame(() => {
      if (host.value && !disposed) arrangeMapLabels(host.value)
    })
}

const status = computed(() => {
  if (mapError.value) return mapError.value
  if (routeError.value) return routeError.value
  if (tileError.value) return '底图加载失败'
  if (loading.value) return '底图加载中'
  if (scene.value && !following.value)
    return (
      props.statusText ||
      (hasRoutePoints.value
        ? scene.value.paths.length
          ? '配送路线'
          : '服务点位'
        : scene.value.emptyLabel || '请选择配送站和节点')
    )
  if (location.state.value === 'requesting') return '电脑定位中'
  if (location.state.value === 'unavailable') return location.position.value ? '上次位置 · 更新失败' : '定位暂不可用'
  if (location.state.value === 'stopped') return '定位已停止'
  if (location.stale.value) return '上次电脑位置'
  if (location.state.value === 'cached') return '电脑位置（缓存）'
  if (location.state.value === 'tracking') return following.value ? '电脑位置' : '手动浏览'
  if (location.state.value === 'denied') return '定位权限未允许'
  if (location.state.value === 'unsupported') return '浏览器不支持定位'
  return '默认视图 · 待定位'
})

function browseMap() {
  initialLocationView = false
  following.value = false
  recenterNextPosition = false
}
function zoomIn() {
  browseMap()
  if (satelliteMap) satelliteMap.zoomIn()
  else map?.zoomIn()
}
function zoomOut() {
  browseMap()
  if (satelliteMap) satelliteMap.zoomOut()
  else map?.zoomOut()
}
function fitRoute(all = false) {
  browseMap()
  routeLayer?.fit(props.routePadding, all)
  arrangeLabels()
}
function renderRoute() {
  if (!routeLayer) return
  routeError.value = ''
  if (!scene.value) {
    routeLayer.clear()
    viewportKey = ''
    return
  }
  try {
    routeLayer.render(
      scene.value,
      props.icons || routeIcons,
      props.selectable ? (marker) => emit('markerSelect', marker) : undefined,
    )
    const next = sceneViewportKey(scene.value)
    // Late station/task responses must not replace the opening computer-position view.
    if (next !== viewportKey && !following.value) fitRoute()
    viewportKey = next
    arrangeLabels()
  } catch (error) {
    routeLayer.clear()
    routeError.value = error instanceof Error ? error.message : '配送路线加载失败'
  }
}
watch(() => JSON.stringify([scene.value, props.icons, props.routePadding]), renderRoute)
function locate() {
  initialLocationView = true
  following.value = true
  locatedOnce = false
  if (location.position.value) void updatePosition(location.position.value, true)
  recenterNextPosition = true
  location.start()
}
function stop() {
  positionRevision++
  browseMap()
  location.stop()
}
function retry() {
  if (provider.value === 'amap' || mapError.value) {
    void initialize()
    return
  }
  tileError.value = false
  loading.value = true
  tiles?.redraw()
}

async function updatePosition(value: NonNullable<typeof location.position.value>, recenter = false) {
  if (satelliteMap && amapApi && convertPosition) {
    const current = ++positionRevision
    try {
      const center = await convertPosition(amapApi, value)
      if (disposed || current !== positionRevision || !satelliteMap) return
      if (!satellitePoint) {
        satelliteAccuracy = new amapApi.Circle({
          center,
          radius: value.accuracy,
          strokeColor: '#267df3',
          strokeWeight: 1,
          fillColor: '#267df3',
          fillOpacity: 0.07,
          bubble: true,
        })
        satellitePoint = new amapApi.CircleMarker({
          center,
          radius: 7,
          strokeColor: '#ffffff',
          strokeWeight: 3,
          fillColor: '#267df3',
          fillOpacity: 1,
          bubble: true,
        })
        satelliteMap.add([satelliteAccuracy, satellitePoint])
      } else {
        satellitePoint.setCenter(center)
        satelliteAccuracy?.setCenter(center)
        satelliteAccuracy?.setRadius(value.accuracy)
      }
      mapError.value = ''
      if (recenter && following.value)
        satelliteMap.setZoomAndCenter(locatedOnce ? satelliteMap.getZoom() : 16, center, true)
      locatedOnce = true
    } catch (error) {
      if (!disposed && current === positionRevision)
        mapError.value = error instanceof Error ? error.message : '定位坐标转换失败'
    }
    return
  }
  if (!map) return
  const latlng: L.LatLngExpression = [value.latitude, value.longitude]
  if (!point) {
    accuracy = L.circle(latlng, {
      radius: value.accuracy,
      color: '#267df3',
      weight: 1,
      fillOpacity: 0.07,
      interactive: false,
    }).addTo(map)
    point = L.circleMarker(latlng, {
      radius: 7,
      color: '#fff',
      weight: 3,
      fillColor: '#267df3',
      fillOpacity: 1,
    }).addTo(map)
    point.bindTooltip('电脑位置', { direction: 'top' })
  } else {
    point.setLatLng(latlng)
    accuracy?.setLatLng(latlng).setRadius(value.accuracy)
  }
  if (recenter && following.value) map.setView(latlng, locatedOnce ? map.getZoom() : 15, { animate: false })
  locatedOnce = true
}
watch(location.position, (value) => {
  const recenter = recenterNextPosition
  recenterNextPosition = false
  if (value) void updatePosition(value, recenter)
  else {
    positionRevision++
    if (point) map?.removeLayer(point)
    if (accuracy) map?.removeLayer(accuracy)
    if (satellitePoint) satelliteMap?.remove(satellitePoint)
    if (satelliteAccuracy) satelliteMap?.remove(satelliteAccuracy)
    point = undefined
    accuracy = undefined
    satellitePoint = undefined
    satelliteAccuracy = undefined
  }
})
watch(location.state, (value) => {
  if (['denied', 'unavailable', 'unsupported', 'stopped'].includes(value)) recenterNextPosition = false
})

function destroyMap() {
  cancelAnimationFrame(labelsFrame)
  positionRevision++
  clearTimeout(readyTimer)
  resize?.disconnect()
  routeLayer?.clear()
  routeLayer = undefined
  viewportKey = ''
  map?.remove()
  satelliteMap?.destroy()
  map = undefined
  satelliteMap = undefined
  point = undefined
  accuracy = undefined
  satellitePoint = undefined
  satelliteAccuracy = undefined
}

async function initialize() {
  if (!host.value) return
  const current = ++generation
  destroyMap()
  loading.value = true
  tileError.value = false
  mapError.value = ''
  provider.value = 'loading'
  try {
    const response = await fetch('/_map/config', {
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) throw new Error('地图配置不可用，请检查前端服务')
    const config: { provider: string; key?: string; serviceHost?: string } = await response.json()
    if (disposed || current !== generation) return
    if (config.provider === 'amap' && config.key && config.serviceHost) {
      provider.value = 'amap'
      const adapter = await import('../maps/amap')
      amapApi = await Promise.race([
        adapter.loadAmap(config.key, config.serviceHost),
        new Promise<never>((_, reject) => {
          readyTimer = setTimeout(() => reject(new Error('高德地图加载超时，请检查网络或 Key')), 20000)
        }),
      ])
      clearTimeout(readyTimer)
      if (disposed || current !== generation) return
      convertPosition = adapter.convertComputerPosition
      satelliteMap = new amapApi.Map(host.value, {
        viewMode: '2D',
        center: [104.2, 35.86],
        zoom: 4,
        zooms: [3, 19],
        animateEnable: false,
        zoomEnable: true,
        dragEnable: true,
        scrollWheel: true,
        rotateEnable: false,
        pitchEnable: false,
        showIndoorMap: false,
        layers: [new amapApi.TileLayer.Satellite(), new amapApi.TileLayer.RoadNet()],
      })
      routeLayer = amapRouteLayer(amapApi, satelliteMap)
      resize = new ResizeObserver(() => {
        if (scene.value && hasRoutePoints.value && !following.value) fitRoute()
      })
      resize.observe(host.value)
      const ready = () => {
        if (!disposed && current === generation) {
          loading.value = false
          tileError.value = false
          clearTimeout(readyTimer)
        }
      }
      satelliteMap.on('complete', ready)
      satelliteMap.on('dragstart', browseMap)
      satelliteMap.on('zoomend', () => {
        zoom.value = satelliteMap?.getZoom() ?? 4
        arrangeLabels()
      })
      satelliteMap.on('moveend', arrangeLabels)
      satelliteMap.on('mapmove', arrangeLabels)
      readyTimer = setTimeout(() => {
        if (!disposed && current === generation && loading.value) {
          tileError.value = true
          loading.value = false
        }
      }, 25000)
      // AMap observes its own container size. Its attribution/logo remain untouched.
    } else if (config.provider === 'osm') {
      provider.value = 'osm'
      initializeOsm()
    } else throw new Error('高德 Key 或安全密钥配置不完整')
    following.value = initialLocationView
    locatedOnce = false
    renderRoute()
    recenterNextPosition = following.value && !location.position.value
    if (location.position.value) void updatePosition(location.position.value, following.value)
    await location.resumeIfAllowed()
    if (disposed || current !== generation) return
    if (following.value && !location.position.value && location.state.value !== 'requesting') fitRoute()
  } catch (error) {
    if (disposed || current !== generation) return
    loading.value = false
    mapError.value = error instanceof Error ? error.message : '地图加载失败'
  }
}

function initializeOsm() {
  if (!host.value) return
  map = L.map(host.value, {
    zoomControl: false,
    attributionControl: true,
    scrollWheelZoom: true,
    minZoom: 3,
    maxZoom: 19,
    zoomSnap: 0,
  }).setView([35.86, 104.2], 4)
  map.attributionControl.setPrefix(false)
  tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    crossOrigin: 'anonymous',
    referrerPolicy: 'strict-origin-when-cross-origin',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
  })
  tiles.on('loading', () => {
    loaded = 0
    failed = 0
    loading.value = true
  })
  tiles.on('tileload', () => {
    loaded++
    tileError.value = false
  })
  tiles.on('tileerror', () => {
    failed++
  })
  tiles.on('load', () => {
    loading.value = false
    tileError.value = loaded === 0 && failed > 0
  })
  tiles.addTo(map)
  map.on('dragstart', browseMap)
  map.on('zoomend', () => {
    zoom.value = map?.getZoom() ?? 4
    arrangeLabels()
  })
  map.on('moveend', arrangeLabels)
  resize = new ResizeObserver(() => {
    map?.invalidateSize({ pan: false })
    if (scene.value && hasRoutePoints.value && !following.value) fitRoute()
  })
  resize.observe(host.value)
  routeLayer = leafletRouteLayer(L, map)
}
onMounted(() => {
  void initialize()
  void document.fonts.ready.then(arrangeLabels)
})

onBeforeUnmount(() => {
  disposed = true
  generation++
  destroyMap()
})
defineExpose({ zoomIn, zoomOut, locate, fitRoute })
</script>

<template>
  <div
    class="computer-map"
    :class="{ 'computer-map-compact': props.compact }"
    :data-location-state="location.state.value"
    :data-location-captured-at="location.position.value?.capturedAt"
    :data-location-latitude="location.position.value?.latitude"
    :data-location-longitude="location.position.value?.longitude"
    :data-location-stale="location.stale.value"
    :data-map-state="tileError || mapError || routeError ? 'error' : loading ? 'loading' : 'ready'"
    :data-map-provider="provider"
    :data-map-zoom="zoom"
    :data-route-station="scene?.markers.find((m) => m.kind === 'station')?.id"
    :data-route-node="scene?.markers.find((m) => m.kind === 'node')?.id"
    :data-track-count="scene?.paths.filter((p) => p.kind === 'track').length || 0"
    :data-preview-count="scene?.paths.filter((p) => p.kind === 'preview').length || 0"
    role="region"
    aria-label="真实地图与电脑定位"
  >
    <div ref="host" class="computer-map-canvas" @wheel.passive="browseMap" @dblclick="browseMap" />
    <span v-if="props.compact && scene && !hasRoutePoints" class="computer-map-empty">{{
      scene.emptyLabel
    }}</span>
    <div
      class="computer-map-tools"
      :class="{ 'computer-map-tools-top': props.toolbarTop }"
      @pointerdown.stop
      @dblclick.stop
    >
      <button
        v-if="!props.externalZoom && !props.compact"
        type="button"
        title="缩小地图"
        aria-label="缩小地图"
        :disabled="zoom <= 3"
        @click="zoomOut"
      >
        <Minus />
      </button>
      <button
        v-if="!props.externalZoom && !props.compact"
        type="button"
        title="放大地图"
        aria-label="放大地图"
        :disabled="zoom >= 19"
        @click="zoomIn"
      >
        <Plus />
      </button>
      <button
        v-if="scene"
        type="button"
        title="查看完整配送路线"
        aria-label="查看完整配送路线"
        :disabled="!hasRoutePoints"
        @click="fitRoute(!scene?.paths.length)"
      >
        <FullScreen />
      </button>
      <button
        type="button"
        :title="location.message.value"
        aria-label="定位电脑位置"
        :disabled="location.state.value === 'requesting'"
        :class="{ active: following && !!location.position.value }"
        @click="locate"
      >
        <Aim />
      </button>
      <button
        v-if="location.watching.value"
        type="button"
        title="停止电脑定位"
        aria-label="停止电脑定位"
        @click="stop"
      >
        <Close />
      </button>
      <span class="computer-map-status" role="status" :title="location.message.value">{{ status }}</span>
      <button
        v-if="tileError || mapError"
        type="button"
        title="重新加载底图"
        aria-label="重新加载底图"
        @click="retry"
      >
        <Refresh />
      </button>
    </div>
  </div>
</template>

<style scoped>
.computer-map {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  isolation: isolate;
  background: #e9eef0;
  font:
    12px/1.5 'Microsoft YaHei',
    sans-serif;
}
.computer-map-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.computer-map-tools {
  position: absolute;
  z-index: 1000;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  height: 34px;
  padding: 2px 4px;
  gap: 2px;
  border: 1px solid #d8e1e9;
  border-radius: 4px;
  background: #fffffff5;
  box-shadow: 0 1px 5px #29415b20;
  white-space: nowrap;
}
.computer-map-tools button {
  flex: 0 0 28px;
  width: 28px;
  height: 28px;
  padding: 5px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 3px;
  color: #526478;
  background: transparent;
  cursor: pointer;
}
.computer-map-tools-top {
  top: 12px;
  bottom: auto;
}
.computer-map-tools button:hover,
.computer-map-tools button.active {
  color: #ec4b17;
  background: #fff1eb;
}
.computer-map-tools button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}
.computer-map-tools button:focus-visible {
  outline: 2px solid #ec4b17;
  outline-offset: 1px;
}
.computer-map-tools svg {
  width: 18px;
  height: 18px;
}
.computer-map-status {
  display: block;
  font-size: 11px;
  padding: 0 5px;
  color: #5c6d7c;
  max-width: 190px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.computer-map :deep(.leaflet-control-attribution) {
  font:
    10px/14px Arial,
    sans-serif;
  background: #ffffffdf;
  padding: 1px 4px;
}
.computer-map :deep(.leaflet-tile) {
  max-width: none !important;
  max-height: none !important;
}
.computer-map-compact .computer-map-tools {
  top: 4px;
  right: 4px;
  left: auto;
  bottom: auto;
  transform: none;
  height: 26px;
  padding: 1px 2px;
}
.computer-map-compact .computer-map-tools button {
  flex-basis: 22px;
  width: 22px;
  height: 22px;
  padding: 3px;
}
.computer-map-compact .computer-map-status {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
}
.computer-map :deep(.geo-route-marker) {
  position: relative;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
}
.computer-map :deep(.geo-route-marker img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  max-width: none;
}
.computer-map :deep(.geo-route-label) {
  position: absolute;
  top: calc(100% + 3px);
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  max-width: 150px;
  padding: 3px 7px;
  font:
    12px/17px 'Microsoft YaHei',
    sans-serif;
  white-space: normal;
  overflow-wrap: anywhere;
  text-align: center;
  color: #1f2b38;
  background: #fffffff2;
  border: 1px solid #dde4eb;
  border-radius: 4px;
  box-shadow: 0 1px 4px #29415b20;
}
.computer-map :deep(.geo-route-pin) {
  background: transparent;
  border: 0;
}
.computer-map :deep(.geo-route-marker:hover .geo-route-label),
.computer-map :deep(.geo-route-marker:focus-visible .geo-route-label) {
  visibility: visible !important;
  z-index: 3;
}
.computer-map-empty {
  position: absolute;
  left: 0;
  right: 0;
  top: 45%;
  text-align: center;
  font-size: 11px;
  color: #47586b;
  background: #fffffff0;
  padding: 4px;
  pointer-events: none;
}
.computer-map :deep(button.geo-route-marker) {
  cursor: pointer;
  overflow: visible;
}
.computer-map :deep(button.geo-route-marker:focus-visible) {
  outline: 2px solid #1679ff;
  outline-offset: 5px;
}
.computer-map :deep(.geo-route-selected > img) {
  filter: drop-shadow(0 0 4px #ff4b14);
}
.computer-map :deep(.geo-route-stale > img) {
  filter: grayscale(1);
}
.computer-map :deep(.geo-route-label small) {
  display: block;
  font-size: 10px;
  line-height: 14px;
  color: #617082;
}
.computer-map :deep(.geo-route-drone .geo-route-label) {
  top: auto;
  bottom: calc(100% + 6px);
}
.computer-map :deep(.geo-route-station-frame) {
  padding: 5px;
  box-sizing: border-box;
  border: 2px solid #ff9a4a;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 3px #ffffffe0;
}
</style>
