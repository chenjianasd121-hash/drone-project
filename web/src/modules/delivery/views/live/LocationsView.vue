<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Refresh } from '@element-plus/icons-vue'
import WorkspaceHeader from '../../components/WorkspaceHeader.vue'
import { deliveryApi } from '../../api/delivery'
import { useDeliveryQuery } from '../../composables/useDeliveryQuery'
import '../../styles/live-delivery.css'
const route = useRoute()
const router = useRouter()
const keyword = ref('')
const stationPage = ref(1)
const nodePage = ref(1)
watch(keyword, () => {
  stationPage.value = 1
  nodePage.value = 1
})
const locations = useDeliveryQuery(
  () => 'locations',
  (signal) => deliveryApi.locations(signal),
  30000,
)
const stations = computed(
  () =>
    locations.value.value?.stations.filter((s) =>
      `${s.station_name} ${s.station_id}`.toLowerCase().includes(keyword.value.toLowerCase()),
    ) || [],
)
const nodes = computed(
  () =>
    locations.value.value?.nodes.filter((n) =>
      `${n.node_name} ${n.node_id}`.toLowerCase().includes(keyword.value.toLowerCase()),
    ) || [],
)
const selected = computed(() => locations.value.value?.nodes.find((n) => n.node_id === route.query.node))
function close() {
  void router.replace('/user/stations')
}
</script>
<template>
  <div class="live-delivery" data-live="locations">
    <WorkspaceHeader />
    <main class="live-main">
      <header class="live-heading">
        <h1>服务站点与收货节点</h1>
        <div class="live-tools">
          <input
            v-model="keyword"
            class="live-input"
            type="search"
            placeholder="名称或编号"
            aria-label="搜索站点或节点"
          />
          <button
            class="live-button icon"
            title="刷新站点"
            aria-label="刷新站点"
            :disabled="locations.loading.value"
            @click="locations.refresh"
          >
            <Refresh />
          </button>
        </div>
      </header>
      <p v-if="locations.error.value" class="live-notice error" role="alert">{{ locations.error.value }}</p>
      <p v-if="locations.loading.value && !locations.value.value" class="live-empty" role="status">
        站点加载中...
      </p>
      <div v-if="locations.value.value" class="live-stations">
        <section class="live-section">
          <h2>
            配送站 <span class="live-muted">{{ stations.length }}</span>
          </h2>
          <div v-if="!stations.length" class="live-empty">暂无可用配送站</div>
          <article
            v-for="station in stations.slice((stationPage - 1) * 6, stationPage * 6)"
            :key="station.station_id"
            class="live-location"
          >
            <img src="/delivery-assets/user-stations/filter-building.png" alt="" />
            <div>
              <h3>{{ station.station_name }}</h3>
              <p class="live-muted">{{ station.station_id }}</p>
              <p class="live-muted">{{ station.longitude_deg }}, {{ station.latitude_deg }}</p>
            </div>
            <button
              class="live-button"
              :disabled="!!locations.error.value"
              @click="router.push({ path: '/user/send', query: { station: station.station_id } })"
            >
              从此站寄件
            </button>
          </article>
          <div class="live-pagination">
            <el-pagination
              v-model:current-page="stationPage"
              :page-size="6"
              :total="stations.length"
              layout="prev, pager, next"
              :pager-count="5"
            />
          </div>
        </section>
        <section class="live-section">
          <h2>
            收货节点 <span class="live-muted">{{ nodes.length }}</span>
          </h2>
          <div v-if="!nodes.length" class="live-empty">暂无可用收货节点</div>
          <article
            v-for="node in nodes.slice((nodePage - 1) * 6, nodePage * 6)"
            :key="node.node_id"
            class="live-location"
          >
            <img src="/delivery-assets/user-stations/node-pad-photo.png" alt="收货垫示意图" />
            <div>
              <h3>{{ node.node_name }}</h3>
              <p class="live-muted">{{ node.node_id }}</p>
              <p class="live-muted">
                AprilTag {{ node.april_tag_id }} · {{ node.longitude_deg }}, {{ node.latitude_deg }}
              </p>
            </div>
            <button
              class="live-button"
              @click="router.push({ path: '/user/stations', query: { node: node.node_id } })"
            >
              节点详情
            </button>
            <button
              class="live-button primary"
              :disabled="!!locations.error.value"
              @click="router.push({ path: '/user/send', query: { node: node.node_id } })"
            >
              寄到此节点
            </button>
          </article>
          <div class="live-pagination">
            <el-pagination
              v-model:current-page="nodePage"
              :page-size="6"
              :total="nodes.length"
              layout="prev, pager, next"
              :pager-count="5"
            />
          </div>
        </section>
      </div>
      <el-dialog
        :model-value="!!route.query.node"
        title="收货节点详情"
        width="min(560px, 92vw)"
        @close="close"
      >
        <dl v-if="selected" class="live-facts">
          <div>
            <dt>节点名称</dt>
            <dd>{{ selected.node_name }}</dd>
          </div>
          <div>
            <dt>节点编号</dt>
            <dd>{{ selected.node_id }}</dd>
          </div>
          <div>
            <dt>经纬度</dt>
            <dd>{{ selected.longitude_deg }}, {{ selected.latitude_deg }}</dd>
          </div>
          <div>
            <dt>AprilTag</dt>
            <dd>{{ selected.april_tag_id }}</dd>
          </div>
          <div>
            <dt>状态</dt>
            <dd>已启用</dd>
          </div>
        </dl>
        <p v-else>节点不存在、已停用或尚未加载。</p>
        <template #footer
          ><el-button @click="close">关闭</el-button
          ><el-button
            v-if="selected"
            type="primary"
            :disabled="!!locations.error.value"
            @click="router.push({ path: '/user/send', query: { node: selected.node_id } })"
            >寄到此节点</el-button
          ></template
        >
      </el-dialog>
    </main>
  </div>
</template>
