<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Back, Refresh } from '@element-plus/icons-vue'
import WorkspaceHeader from '../../components/WorkspaceHeader.vue'
import MissionProgress from '../../components/MissionProgress.vue'
import { deliveryApi, type Schema } from '../../api/delivery'
import { useDeliveryQuery } from '../../composables/useDeliveryQuery'
import { missionLabels, time } from '../../types/delivery'
import '../../styles/live-delivery.css'
const route = useRoute()
const router = useRouter()
const id = computed(() => String(route.params.missionId || ''))
const pageNo = ref(1)
const status = ref<Schema['MissionStatus'] | ''>('')
const missions = useDeliveryQuery(
  () => (id.value ? '' : `${pageNo.value}:${status.value}`),
  (signal) => deliveryApi.missions({ page_no: pageNo.value, status: status.value || undefined }, signal),
)
</script>
<template>
  <div class="live-delivery" data-live="missions">
    <WorkspaceHeader role="OPERATOR" />
    <main class="live-main">
      <header class="live-heading">
        <div class="live-tools">
          <button
            v-if="id"
            class="live-button icon"
            title="返回任务列表"
            aria-label="返回任务列表"
            @click="router.push('/ops/missions')"
          >
            <Back />
          </button>
          <h1>任务监控</h1>
        </div>
        <button
          v-if="!id"
          class="live-button icon"
          aria-label="刷新任务列表"
          title="刷新任务列表"
          :disabled="missions.loading.value"
          @click="missions.refresh"
        >
          <Refresh />
        </button>
      </header>
      <MissionProgress v-if="id" :key="id" :mission-id="id" operator />
      <template v-else>
        <div class="live-filters">
          <label>任务状态</label
          ><el-select v-model="status" aria-label="任务状态" style="width: 190px" @change="pageNo = 1"
            ><el-option label="全部任务" value="" /><el-option
              v-for="(label, value) in missionLabels"
              :key="value"
              :label="label"
              :value="value" /></el-select
          ><label><input v-model="missions.automatic.value" type="checkbox" />自动刷新</label>
        </div>
        <p v-if="missions.error.value" class="live-notice error" role="alert">{{ missions.error.value }}</p>
        <p v-if="missions.loading.value && !missions.value.value" class="live-empty" role="status">
          任务加载中...
        </p>
        <div v-else-if="missions.value.value?.items.length === 0" class="live-empty">暂无配送任务</div>
        <div v-else-if="missions.value.value" class="live-table-scroll">
          <table class="live-table" aria-label="配送任务列表">
            <thead>
              <tr>
                <th>任务编号</th>
                <th>执行设备</th>
                <th>任务状态</th>
                <th>更新时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="mission in missions.value.value.items" :key="mission.mission_id">
                <td class="id">
                  {{ mission.mission_id }}<br /><RouterLink :to="`/ops/orders/${mission.order_id}`"
                    >查看关联订单</RouterLink
                  >
                </td>
                <td>
                  {{ mission.drone_id }}<br /><span class="live-muted">{{ mission.agent_id }}</span>
                </td>
                <td>
                  <span class="live-status" :data-status="mission.status">{{
                    missionLabels[mission.status]
                  }}</span>
                </td>
                <td>
                  <time>{{ time(mission.updated_at) }}</time>
                </td>
                <td>
                  <button class="live-button" @click="router.push(`/ops/missions/${mission.mission_id}`)">
                    查看任务
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="missions.value.value" class="live-pagination">
          <el-pagination
            v-model:current-page="pageNo"
            :page-size="10"
            :total="missions.value.value.total"
            layout="prev, pager, next, total"
            :pager-count="5"
          />
        </div>
      </template>
    </main>
  </div>
</template>
