<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
import AdminGeographicMap from '@/components/AdminGeographicMap.vue'
import { useAdminMaps } from '@/composables/useAdminMaps'
const page = usePrototypePage('stations')
const geography = useAdminMaps('stations')
</script>
<template>
  <div class="prototype-page theme-893bd834db main-page" data-page="stations">
    <div class="app-shell admin-page-frame">
      <div class="main-shell admin-page-frame">
        <main class="workspace admin-page-main">
          <div class="page-heading">
            <div>
              <h1>配送站管理</h1>
              <p>维护配送站基础信息、地理位置、服务范围及关联设备资源。</p>
            </div>
            <div class="page-actions">
              <button
                type="button"
                class="button appearance-only"
                @click="page.act('导出站点', undefined, '配送站管理')"
                :aria-disabled="!page.isAvailable('导出站点')"
                :title="page.actionTitle('导出站点')"
              >
                导出站点</button
              ><button
                type="button"
                class="button appearance-only primary"
                @click="page.act('新增配送站', undefined, '配送站管理')"
                :aria-disabled="!page.isAvailable('新增配送站')"
                :title="page.actionTitle('新增配送站')"
                :disabled="page.busy.value"
              >
                新增配送站</button
              ><button
                type="button"
                class="button appearance-only demo"
                @click="page.act('演示数据', undefined, '配送站管理')"
                :aria-disabled="!page.isAvailable('演示数据')"
                :title="page.actionTitle('演示数据')"
              >
                演示数据
              </button>
            </div>
          </div>
          <section class="statistics" aria-label="配送站统计">
            <article class="stat-card">
              <span class="stat-icon orange"><img src="/assets/1f3203bb03ae2b82.svg" class="" alt="" /></span>
              <div>
                <h2>全部配送站</h2>
                <strong>{{ page.stat(0) }}</strong>
                <p>实地站点 1 丨 演示站点 1</p>
              </div>
            </article>
            <article class="stat-card">
              <span class="stat-icon green"><img src="/assets/ee5c2161765c86c6.svg" class="" alt="" /></span>
              <div>
                <h2>已启用</h2>
                <strong>{{ page.stat(1) }}</strong>
                <p>当前可提供配送服务</p>
              </div>
            </article>
            <article class="stat-card">
              <span class="stat-icon blue"><img src="/assets/aa9f5563865eabe2.svg" class="" alt="" /></span>
              <div>
                <h2>关联收货节点</h2>
                <strong>{{ page.stat(2) }}</strong>
                <p>已配置固定收货节点</p>
              </div>
            </article>
            <article class="stat-card">
              <span class="stat-icon amber"><img src="/assets/137aa53a4367ee60.svg" class="" alt="" /></span>
              <div>
                <h2>关联设备</h2>
                <strong>{{ page.stat(3) }}</strong>
                <p>无人机 1 丨 Agent 1</p>
              </div>
            </article>
          </section>
          <p class="note intro-note">
            <img src="/assets/b0b197d7d6dda2be.svg" class="" alt="" /><span
              >当前 V0.1 实际演示站点为学校配送服务站，乡村综合服务站用于展示平台的多站点扩展能力。</span
            >
          </p>
          <section class="panel filters" aria-label="配送站查询">
            <label class="search-field"
              ><img src="/assets/cb6488ed1b666cef.svg" class="" alt="" /><PrototypeControl
                aria-label="搜索配送站名称、站点编号或负责人"
                placeholder="搜索配送站名称、站点编号或负责人"
                v-model="page.form['f0']"
                mode="search"
                data-field="f0"
                :disabled="false || page.busy.value"
                class="prototype-input"
            /></label>
            <div class="filter-field">
              <span>站点类型</span
              ><PrototypeControl
                class="button appearance-only dropdown prototype-select"
                v-model="page.form['f1']"
                mode="select"
                data-field="f1"
                :disabled="false || page.busy.value"
                aria-label="站点类型全部类型"
                :options="['全部类型', '实机', '模拟']"
              />
            </div>
            <div class="filter-field">
              <span>运营状态</span
              ><PrototypeControl
                class="button appearance-only dropdown prototype-select"
                v-model="page.form['f2']"
                mode="select"
                data-field="f2"
                :disabled="false || page.busy.value"
                aria-label="运营状态全部状态"
                :options="['全部状态', '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']"
              />
            </div>
            <div class="filter-field">
              <span>所属区域</span
              ><PrototypeControl
                class="button appearance-only dropdown prototype-select"
                v-model="page.form['f3']"
                mode="select"
                data-field="f3"
                :disabled="false || page.busy.value"
                aria-label="所属区域全部区域"
                :options="['全部区域', '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']"
              />
            </div>
            <div class="filter-field">
              <span>资源状态</span
              ><PrototypeControl
                class="button appearance-only dropdown prototype-select"
                v-model="page.form['f4']"
                mode="select"
                data-field="f4"
                :disabled="false || page.busy.value"
                aria-label="资源状态全部资源状态"
                :options="['全部资源状态', '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']"
              />
            </div>
            <div class="filter-buttons">
              <button
                type="button"
                class="button appearance-only primary"
                @click="page.act('查询', undefined, '配送站管理')"
                :aria-disabled="!page.isAvailable('查询')"
                :title="page.actionTitle('查询')"
                :disabled="page.busy.value"
              >
                查询</button
              ><button
                type="button"
                class="button appearance-only"
                @click="page.act('重置', undefined, '配送站管理')"
                :aria-disabled="!page.isAvailable('重置')"
                :title="page.actionTitle('重置')"
              >
                重置
              </button>
            </div>
            <span class="total-count">{{ page.countLabel('共 2 个配送站') }}</span>
          </section>
          <section class="panel station-list">
            <div class="section-heading">
              <h2>配送站列表</h2>
              <div>
                <span>最后更新：2026-09-03 10:28:36</span
                ><button
                  type="button"
                  class="button appearance-only refresh"
                  @click="page.act('刷新状态', undefined, '配送站列表')"
                  :aria-disabled="!page.isAvailable('刷新状态')"
                  :title="page.actionTitle('刷新状态')"
                >
                  <img src="/assets/f76ff500b8331aa7.svg" class="" alt="" />刷新状态
                </button>
              </div>
            </div>
            <div class="table-scroll" tabindex="0" aria-label="配送站列表，可横向滚动">
              <el-table
                class="station-table prototype-table"
                :data="page.tables.value[0] || []"
                row-key="id"
                empty-text="暂无符合条件的记录"
                :row-class-name="page.rowClass"
                ><el-table-column label="" min-width="36"
                  ><template #header
                    ><el-checkbox
                      :model-value="page.allSelected.value"
                      :indeterminate="page.someSelected.value"
                      @change="page.selectAll()"
                      aria-label="选择当前页全部记录" /></template
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <el-checkbox
                          :model-value="page.selected.value.includes(row.id)"
                          @change="page.select(row.id)"
                          aria-label="选择当前记录"
                        /></div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <el-checkbox
                          :model-value="page.selected.value.includes(row.id)"
                          @change="page.select(row.id)"
                          aria-label="选择当前记录"
                        /></div></template></template></el-table-column
                ><el-table-column label="配送站信息" min-width="180"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <div class="station-identity">
                          <span class="station-avatar"
                            ><img src="/assets/1f3203bb03ae2b82.svg" class="" alt=""
                          /></span>
                          <div>
                            <strong>{{ row.values[0] }}</strong
                            ><span>{{ row.values[1] }}</span
                            ><span>{{ row.values[2] }}</span>
                          </div>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <div class="station-identity">
                          <span class="station-avatar amber"
                            ><img src="/assets/4f22977a17809bb7.svg" class="" alt=""
                          /></span>
                          <div>
                            <strong>{{ row.values[0] }}</strong
                            ><span>{{ row.values[1] }}</span
                            ><span>{{ row.values[2] }}</span>
                          </div>
                        </div>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="站点类型" min-width="130"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        {{ row.values[3] }}<br /><span class="tag real">{{ row.values[4] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        {{ row.values[3] }}<br /><span class="tag gray">{{ row.values[4] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="所属区域" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[5] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[5] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="负责人" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        {{ row.values[6] }}<br /><span>{{ row.values[7] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        {{ row.values[6] }}<br /><span>{{ row.values[7] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="收货节点" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="button appearance-only text-button"
                          @click="page.act('3 个节点', row.id, '')"
                          :aria-disabled="!page.isAvailable('3 个节点')"
                          :title="page.actionTitle('3 个节点')"
                        >
                          {{ row.values[8] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="button appearance-only text-button"
                          @click="page.act('3 个节点', row.id, '')"
                          :aria-disabled="!page.isAvailable('3 个节点')"
                          :title="page.actionTitle('3 个节点')"
                        >
                          {{ row.values[8] }}
                        </button>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="关联设备" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <div class="equipment-links">
                          <button
                            type="button"
                            class="button appearance-only text-button"
                            @click="page.act('UAV-01AGENT-01', row.id, '')"
                            :aria-disabled="!page.isAvailable('UAV-01AGENT-01')"
                            :title="page.actionTitle('UAV-01AGENT-01')"
                          >
                            {{ row.values[9] }}<br />{{ row.values[10] }}
                          </button>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <div class="equipment-links">
                          <button
                            type="button"
                            class="button appearance-only text-button"
                            @click="page.act('模拟设备 1 组', row.id, '')"
                            :aria-disabled="!page.isAvailable('模拟设备 1 组')"
                            :title="page.actionTitle('模拟设备 1 组')"
                          >
                            {{ row.values[9] }}</button
                          ><span class="tag gray">{{ row.values[10] }}</span>
                        </div>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="运营状态" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[11] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[11] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="更新时间" min-width="140"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <time>{{ row.values[12] }}</time>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <time>{{ row.values[12] }}</time>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="操作" min-width="135"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <div class="row-actions">
                          <button
                            type="button"
                            class="button appearance-only text-button"
                            @click="page.act('查看', row.id, '')"
                            :aria-disabled="!page.isAvailable('查看')"
                            :title="page.actionTitle('查看')"
                          >
                            {{ row.values[13] }}</button
                          ><button
                            type="button"
                            class="button appearance-only text-button"
                            @click="page.act('编辑', row.id, '')"
                            :aria-disabled="!page.isAvailable('编辑')"
                            :title="page.actionTitle('编辑')"
                          >
                            {{ row.values[14] }}</button
                          ><button
                            type="button"
                            class="button appearance-only text-button"
                            @click="page.act('资源配置', row.id, '')"
                            :aria-disabled="!page.isAvailable('资源配置')"
                            :title="page.actionTitle('资源配置')"
                          >
                            {{ row.values[15] }}</button
                          ><button
                            type="button"
                            class="button appearance-only more"
                            aria-label="更多操作"
                            @click="page.act('⋮', row.id, '')"
                            :aria-disabled="!page.isAvailable('⋮')"
                            :title="page.actionTitle('⋮')"
                          >
                            {{ row.values[16] }}
                          </button>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <div class="row-actions">
                          <button
                            type="button"
                            class="button appearance-only text-button"
                            @click="page.act('查看', row.id, '')"
                            :aria-disabled="!page.isAvailable('查看')"
                            :title="page.actionTitle('查看')"
                          >
                            {{ row.values[13] }}</button
                          ><button
                            type="button"
                            class="button appearance-only text-button"
                            @click="page.act('编辑', row.id, '')"
                            :aria-disabled="!page.isAvailable('编辑')"
                            :title="page.actionTitle('编辑')"
                          >
                            {{ row.values[14] }}</button
                          ><button
                            type="button"
                            class="button appearance-only text-button"
                            @click="page.act('资源配置', row.id, '')"
                            :aria-disabled="!page.isAvailable('资源配置')"
                            :title="page.actionTitle('资源配置')"
                          >
                            {{ row.values[15] }}</button
                          ><button
                            type="button"
                            class="button appearance-only more"
                            aria-label="更多操作"
                            @click="page.act('⋮', row.id, '')"
                            :aria-disabled="!page.isAvailable('⋮')"
                            :title="page.actionTitle('⋮')"
                          >
                            {{ row.values[16] }}
                          </button>
                        </div>
                      </div></template
                    ></template
                  ></el-table-column
                ></el-table
              >
            </div>
            <div class="table-footer">
              <div class="selection">
                <PrototypeControl
                  class=""
                  aria-label="选择所有配送站"
                  v-model="page.form['f5']"
                  mode="checkbox"
                  data-field="f5"
                  type="checkbox"
                  :disabled="false || page.busy.value"
                /><span>已选择 0 项</span
                ><button
                  type="button"
                  class="button appearance-only muted-button"
                  @click="page.act('批量启用', undefined, '配送站列表')"
                  :aria-disabled="!page.isAvailable('批量启用')"
                  :title="page.actionTitle('批量启用')"
                >
                  批量启用</button
                ><button
                  type="button"
                  class="button appearance-only muted-button"
                  @click="page.act('批量暂停服务', undefined, '配送站列表')"
                  :aria-disabled="!page.isAvailable('批量暂停服务')"
                  :title="page.actionTitle('批量暂停服务')"
                >
                  批量暂停服务
                </button>
              </div>
              <el-pagination
                class="prototype-pagination"
                background
                layout="total, sizes, prev, pager, next"
                :total="page.total.value"
                :page-size="page.pageSize.value"
                :current-page="page.pageNo.value"
                :page-sizes="[5, 10, 20]"
                @update:current-page="page.setPage"
                @update:page-size="page.setPageSize"
              />
            </div>
          </section>
          <div class="bottom-layout">
            <section class="panel distribution-panel">
              <div class="section-heading">
                <h2>配送站分布</h2>
                <span>{{ geography.inventory.value.value?.stations.length ?? 0 }} 个配送站</span>
              </div>
              <AdminGeographicMap
                :scene="geography.scene.value"
                :status="geography.status.value"
                :options="geography.options.value"
                :selection="geography.selection.value"
                :loading="geography.inventory.loading.value"
                @select="geography.select"
                @refresh="geography.refresh"
              />
              <dl class="admin-map-summary">
                <div>
                  <dt>站点</dt>
                  <dd>{{ geography.station.value?.station_name || '暂无配送站' }}</dd>
                </div>
                <div>
                  <dt>站点编号</dt>
                  <dd>{{ geography.station.value?.station_id || '--' }}</dd>
                </div>
                <div>
                  <dt>状态</dt>
                  <dd>
                    {{
                      geography.station.value
                        ? geography.station.value.status === 'ENABLED'
                          ? '已启用'
                          : '已停用'
                        : '--'
                    }}
                  </dd>
                </div>
                <div>
                  <dt>收货节点</dt>
                  <dd>{{ geography.relatedNodes.value.length }}</dd>
                </div>
              </dl>
            </section>
            <section class="panel admin-map-resource">
              <h2>{{ geography.station.value?.station_name || '配送站' }}资源概览</h2>
              <dl class="admin-map-summary">
                <div>
                  <dt>关联无人机</dt>
                  <dd>{{ geography.relatedDrones.value.length }}</dd>
                </div>
                <div>
                  <dt>关联 Agent</dt>
                  <dd>{{ geography.relatedAgents.value.length }}</dd>
                </div>
              </dl>
              <ul class="admin-resource-list">
                <li v-for="drone in geography.relatedDrones.value" :key="drone.drone_id">
                  <strong>{{ drone.drone_name }}</strong
                  ><span>{{ drone.is_online ? '在线' : '离线' }}</span>
                </li>
                <li v-for="node in geography.relatedNodes.value" :key="node.node_id">
                  <button type="button" @click="geography.select('node:' + node.node_id)">
                    {{ node.node_name }}
                  </button>
                  <span
                    >Tag {{ node.april_tag_id }} · {{ node.status === 'ENABLED' ? '已启用' : '已停用' }}</span
                  >
                </li>
              </ul>
              <p
                v-if="!geography.relatedNodes.value.length && !geography.relatedDrones.value.length"
                class="admin-map-empty"
              >
                暂无关联资源
              </p>
            </section>
          </div>
          <p class="note footer-note">
            <img src="/assets/b0b197d7d6dda2be.svg" class="" alt="" /><span
              >配送站仅能向管理员配置并启用的固定收货节点提供服务。站点坐标、服务范围或资源绑定发生变化后，必须重新核验相关配置。</span
            >
          </p>
        </main>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
