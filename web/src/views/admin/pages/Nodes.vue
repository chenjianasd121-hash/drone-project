<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
import AdminGeographicMap from '@/components/AdminGeographicMap.vue'
import { useAdminMaps } from '@/composables/useAdminMaps'
const page = usePrototypePage('nodes')
const geography = useAdminMaps('nodes')
</script>
<template>
  <div class="prototype-page theme-15a4c80c2f" data-page="nodes">
    <div id="page-background" class="list-page admin-page-frame">
      <div class="admin-body admin-page-frame">
        <main class="node-list-main admin-page-main">
          <div class="page-heading">
            <div>
              <h1>收货节点管理</h1>
              <p>维护固定收货节点、地理坐标、AprilTag 标识与受控投放区域。</p>
            </div>
            <div class="heading-actions">
              <button
                type="button"
                class=""
                @click="page.act('导出节点', undefined, '收货节点管理')"
                :aria-disabled="!page.isAvailable('导出节点')"
                :title="page.actionTitle('导出节点')"
              >
                导出节点</button
              ><button
                type="button"
                class="primary"
                @click="page.act('新增收货节点', undefined, '收货节点管理')"
                :aria-disabled="!page.isAvailable('新增收货节点')"
                :title="page.actionTitle('新增收货节点')"
                :disabled="page.busy.value"
              >
                新增收货节点</button
              ><button
                type="button"
                class="muted"
                @click="page.act('演示数据', undefined, '收货节点管理')"
                :aria-disabled="!page.isAvailable('演示数据')"
                :title="page.actionTitle('演示数据')"
              >
                演示数据
              </button>
            </div>
          </div>
          <div class="stats">
            <article class="stat-card">
              <span class="stat-icon pin-blue"
                ><img class="icon" src="/assets/3cfba09c402a07cf.svg" alt=""
              /></span>
              <div>
                <h2>全部节点</h2>
                <strong>{{ page.stat(0) }}</strong>
                <p>实地节点 3 | 演示节点 3</p>
              </div>
            </article>
            <article class="stat-card">
              <span class="stat-icon power"
                ><img class="icon" src="/assets/5772d744be8e5c9d.svg" alt=""
              /></span>
              <div>
                <h2>已启用</h2>
                <strong>{{ page.stat(1) }}</strong>
                <p>当前可用于创建订单</p>
              </div>
            </article>
            <article class="stat-card">
              <span class="stat-icon wrench"
                ><img class="icon" src="/assets/4d0e0271363d50f4.svg" alt=""
              /></span>
              <div>
                <h2>维护中</h2>
                <strong>{{ page.stat(2) }}</strong>
                <p>暂时停止配送服务</p>
              </div>
            </article>
            <article class="stat-card">
              <span class="stat-icon tag-scan"
                ><img class="icon" src="/assets/376c7971101ca5f4.svg" alt=""
              /></span>
              <div>
                <h2>AprilTag 已配置</h2>
                <strong>{{ page.stat(3) }}</strong>
                <p>标识信息完整</p>
              </div>
            </article>
          </div>
          <div class="note blue">
            <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" /><span
              >NODE-001、NODE-002、NODE-003
              为学校配送服务站的实地演示节点，其余节点用于展示多站点扩展能力。</span
            >
          </div>
          <div class="filter-bar panel">
            <label class="search-field"
              ><img class="icon" src="/assets/cb6488ed1b666cef.svg" alt="" /><PrototypeControl
                placeholder="搜索节点名称、节点编号或 AprilTag ID"
                aria-label="搜索收货节点"
                v-model="page.form['f0']"
                mode="text"
                data-field="f0"
                :disabled="false || page.busy.value"
                class="prototype-input" /></label
            ><label class="field"
              ><span>所属配送站</span
              ><PrototypeControl
                v-model="page.form['f1']"
                mode="select"
                data-field="f1"
                :disabled="false || page.busy.value"
                aria-label="所属配送站全部配送站学校配送服务站乡村综合服务站"
                class="prototype-select"
                :options="['全部配送站', '学校配送服务站', '乡村综合服务站']" /></label
            ><label class="field"
              ><span>节点类型</span
              ><PrototypeControl
                v-model="page.form['f2']"
                mode="select"
                data-field="f2"
                :disabled="false || page.busy.value"
                aria-label="节点类型全部类型实地演示"
                class="prototype-select"
                :options="['全部类型', '实地', '演示']" /></label
            ><label class="field"
              ><span>节点状态</span
              ><PrototypeControl
                v-model="page.form['f3']"
                mode="select"
                data-field="f3"
                :disabled="false || page.busy.value"
                aria-label="节点状态全部状态已启用维护中待检查"
                class="prototype-select"
                :options="['全部状态', '已启用', '维护中', '待检查']" /></label
            ><label class="field"
              ><span>配置状态</span
              ><PrototypeControl
                v-model="page.form['f4']"
                mode="select"
                data-field="f4"
                :disabled="false || page.busy.value"
                aria-label="配置状态全部配置状态配置完整坐标待核验"
                class="prototype-select"
                :options="['全部配置状态', '配置完整', '坐标待核验']" /></label
            ><button
              type="button"
              class="primary"
              @click="page.act('查询', undefined, '收货节点管理')"
              :aria-disabled="!page.isAvailable('查询')"
              :title="page.actionTitle('查询')"
              :disabled="page.busy.value"
            >
              查询</button
            ><button
              type="button"
              class=""
              data-reset-filters=""
              @click="page.act('重置', undefined, '收货节点管理')"
              :aria-disabled="!page.isAvailable('重置')"
              :title="page.actionTitle('重置')"
            >
              重置</button
            ><span class="node-count">{{ page.countLabel('共 6 个收货节点') }}</span>
          </div>
          <section class="panel node-table">
            <div class="section-heading">
              <h2>收货节点列表</h2>
              <div>
                <span>最后更新： 2026-09-03 10:28:36</span
                ><button
                  type="button"
                  class=""
                  @click="page.act('刷新状态', undefined, '收货节点列表')"
                  :aria-disabled="!page.isAvailable('刷新状态')"
                  :title="page.actionTitle('刷新状态')"
                >
                  <img class="icon" src="/assets/53f6a6196c2cfebf.svg" alt="" />刷新状态
                </button>
              </div>
            </div>
            <div class="table-scroll">
              <el-table
                class="prototype-table"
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
                        /></div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <el-checkbox
                          :model-value="page.selected.value.includes(row.id)"
                          @change="page.select(row.id)"
                          aria-label="选择当前记录"
                        /></div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <el-checkbox
                          :model-value="page.selected.value.includes(row.id)"
                          @change="page.select(row.id)"
                          aria-label="选择当前记录"
                        /></div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">
                        <el-checkbox
                          :model-value="page.selected.value.includes(row.id)"
                          @change="page.select(row.id)"
                          aria-label="选择当前记录"
                        /></div></template></template></el-table-column
                ><el-table-column label="节点信息" min-width="180"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell node-info">
                        <img class="icon" src="/assets/3cfba09c402a07cf.svg" alt="" />
                        <div>
                          <b>{{ row.values[0] }}</b
                          ><span>{{ row.values[1] }}</span
                          ><small>{{ row.values[2] }}</small>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell node-info">
                        <img class="icon" src="/assets/3cfba09c402a07cf.svg" alt="" />
                        <div>
                          <b>{{ row.values[0] }}</b
                          ><span>{{ row.values[1] }}</span
                          ><small>{{ row.values[2] }}</small>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell node-info">
                        <img class="icon" src="/assets/3cfba09c402a07cf.svg" alt="" />
                        <div>
                          <b>{{ row.values[0] }}</b
                          ><span>{{ row.values[1] }}</span
                          ><small>{{ row.values[2] }}</small>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell node-info">
                        <img class="icon" src="/assets/52589d7774743427.svg" alt="" />
                        <div>
                          <b>{{ row.values[0] }}</b
                          ><span>{{ row.values[1] }}</span
                          ><small>{{ row.values[2] }}</small>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell node-info">
                        <img class="icon" src="/assets/52589d7774743427.svg" alt="" />
                        <div>
                          <b>{{ row.values[0] }}</b
                          ><span>{{ row.values[1] }}</span
                          ><small>{{ row.values[2] }}</small>
                        </div>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="节点类型" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="tag blue">{{ row.values[3] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="tag blue">{{ row.values[3] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="tag blue">{{ row.values[3] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="tag gray">{{ row.values[3] }}</span>
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">
                        <span class="tag gray">{{ row.values[3] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="所属配送站" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[4] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[4] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[4] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[4] }}</div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">{{ row.values[4] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="坐标" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[5] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[5] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[5] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[5] }}</div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">{{ row.values[5] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="AprilTag ID" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="green-dot"></span><span class="tag blue">{{ row.values[6] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="green-dot"></span><span class="tag blue">{{ row.values[6] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="green-dot"></span><span class="tag blue">{{ row.values[6] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="green-dot"></span><span class="tag blue">{{ row.values[6] }}</span>
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">
                        <span class="green-dot"></span><span class="tag blue">{{ row.values[6] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="投放区域" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        {{ row.values[7] }}<br />{{ row.values[8] }}
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        {{ row.values[7] }}<br />{{ row.values[8] }}
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        {{ row.values[7] }}<br />{{ row.values[8] }}
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        {{ row.values[7] }}<br />{{ row.values[8] }}
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">
                        {{ row.values[7] }}<br />{{ row.values[8] }}
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="节点状态" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[9] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[9] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="tag amber">{{ row.values[9] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[9] }}</span>
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[9] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="配置状态" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[10] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[10] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="tag amber">{{ row.values[10] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[10] }}</span>
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[10] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="操作" min-width="135"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell row-actions">
                        <button
                          type="button"
                          class="link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[11] }}</button
                        ><button
                          type="button"
                          class="link"
                          @click="page.act('编辑', row.id, '')"
                          :aria-disabled="!page.isAvailable('编辑')"
                          :title="page.actionTitle('编辑')"
                        >
                          {{ row.values[12] }}</button
                        ><button
                          type="button"
                          class="link"
                          @click="page.act('配置核验', row.id, '')"
                          :aria-disabled="!page.isAvailable('配置核验')"
                          :title="page.actionTitle('配置核验')"
                        >
                          {{ row.values[13] }}</button
                        ><button
                          type="button"
                          class="more"
                          aria-label="更多节点操作"
                          @click="page.act('⋮', row.id, '')"
                          :aria-disabled="!page.isAvailable('⋮')"
                          :title="page.actionTitle('⋮')"
                        >
                          {{ row.values[14] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell row-actions">
                        <button
                          type="button"
                          class="link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[11] }}</button
                        ><button
                          type="button"
                          class="link"
                          @click="page.act('编辑', row.id, '')"
                          :aria-disabled="!page.isAvailable('编辑')"
                          :title="page.actionTitle('编辑')"
                        >
                          {{ row.values[12] }}</button
                        ><button
                          type="button"
                          class="link"
                          @click="page.act('配置核验', row.id, '')"
                          :aria-disabled="!page.isAvailable('配置核验')"
                          :title="page.actionTitle('配置核验')"
                        >
                          {{ row.values[13] }}</button
                        ><button
                          type="button"
                          class="more"
                          aria-label="更多节点操作"
                          @click="page.act('⋮', row.id, '')"
                          :aria-disabled="!page.isAvailable('⋮')"
                          :title="page.actionTitle('⋮')"
                        >
                          {{ row.values[14] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell row-actions">
                        <button
                          type="button"
                          class="link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[11] }}</button
                        ><button
                          type="button"
                          class="link"
                          @click="page.act('完成维护', row.id, '')"
                          :aria-disabled="!page.isAvailable('完成维护')"
                          :title="page.actionTitle('完成维护')"
                        >
                          {{ row.values[12] }}</button
                        ><button
                          type="button"
                          class="more"
                          aria-label="更多节点操作"
                          @click="page.act('⋮', row.id, '')"
                          :aria-disabled="!page.isAvailable('⋮')"
                          :title="page.actionTitle('⋮')"
                        >
                          {{ row.values[13] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell row-actions">
                        <button
                          type="button"
                          class="link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[11] }}</button
                        ><button
                          type="button"
                          class="link"
                          @click="page.act('编辑', row.id, '')"
                          :aria-disabled="!page.isAvailable('编辑')"
                          :title="page.actionTitle('编辑')"
                        >
                          {{ row.values[12] }}</button
                        ><button
                          type="button"
                          class="link"
                          @click="page.act('配置核验', row.id, '')"
                          :aria-disabled="!page.isAvailable('配置核验')"
                          :title="page.actionTitle('配置核验')"
                        >
                          {{ row.values[13] }}</button
                        ><button
                          type="button"
                          class="more"
                          aria-label="更多节点操作"
                          @click="page.act('⋮', row.id, '')"
                          :aria-disabled="!page.isAvailable('⋮')"
                          :title="page.actionTitle('⋮')"
                        >
                          {{ row.values[14] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell row-actions">
                        <button
                          type="button"
                          class="link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[11] }}</button
                        ><button
                          type="button"
                          class="link"
                          @click="page.act('编辑', row.id, '')"
                          :aria-disabled="!page.isAvailable('编辑')"
                          :title="page.actionTitle('编辑')"
                        >
                          {{ row.values[12] }}</button
                        ><button
                          type="button"
                          class="link"
                          @click="page.act('配置核验', row.id, '')"
                          :aria-disabled="!page.isAvailable('配置核验')"
                          :title="page.actionTitle('配置核验')"
                        >
                          {{ row.values[13] }}</button
                        ><button
                          type="button"
                          class="more"
                          aria-label="更多节点操作"
                          @click="page.act('⋮', row.id, '')"
                          :aria-disabled="!page.isAvailable('⋮')"
                          :title="page.actionTitle('⋮')"
                        >
                          {{ row.values[14] }}
                        </button>
                      </div></template
                    ></template
                  ></el-table-column
                ></el-table
              >
            </div>
            <div class="table-footer">
              <div>
                <el-checkbox
                  :model-value="page.allSelected.value"
                  :indeterminate="page.someSelected.value"
                  @change="page.selectAll()"
                  aria-label="选择当前页全部记录"
                /><span
                  >已选择 <b data-selection-count="">{{ page.selected.value.length }}</b> 项</span
                ><button
                  type="button"
                  class=""
                  @click="page.act('批量启用', undefined, '收货节点列表')"
                  :aria-disabled="!page.isAvailable('批量启用')"
                  :title="page.actionTitle('批量启用')"
                >
                  批量启用</button
                ><button
                  type="button"
                  class=""
                  @click="page.act('批量停用', undefined, '收货节点列表')"
                  :aria-disabled="!page.isAvailable('批量停用')"
                  :title="page.actionTitle('批量停用')"
                >
                  批量停用
                </button>
              </div>
              <div>
                <span>{{ page.countLabel('共 6 条记录') }}</span
                ><PrototypeControl
                  v-model="page.form['f5']"
                  mode="select"
                  data-field="f5"
                  :disabled="false || page.busy.value"
                  aria-label="共 6 条记录10 条/页‹1›"
                  class="prototype-select"
                  :options="['10 条/页']"
                /><button
                  type="button"
                  class=""
                  aria-label="上一页"
                  @click="page.act('‹', undefined, '收货节点列表')"
                  :aria-disabled="!page.isAvailable('‹')"
                  :title="page.actionTitle('‹')"
                >
                  ‹</button
                ><button
                  type="button"
                  class="current-page"
                  @click="page.act('1', undefined, '收货节点列表')"
                  :aria-disabled="!page.isAvailable('1')"
                  :title="page.actionTitle('1')"
                >
                  1</button
                ><button
                  type="button"
                  class=""
                  aria-label="下一页"
                  @click="page.act('›', undefined, '收货节点列表')"
                  :aria-disabled="!page.isAvailable('›')"
                  :title="page.actionTitle('›')"
                >
                  ›
                </button>
              </div>
            </div>
          </section>
          <div class="list-bottom">
            <div class="list-map-column">
              <section class="panel distribution-panel">
                <div class="section-heading">
                  <h2>收货节点分布</h2>
                  <span>{{ geography.inventory.value.value?.nodes.length ?? 0 }} 个节点</span>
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
                    <dt>收货节点</dt>
                    <dd>{{ geography.node.value?.node_name || '暂无收货节点' }}</dd>
                  </div>
                  <div>
                    <dt>节点编号</dt>
                    <dd>{{ geography.node.value?.node_id || '--' }}</dd>
                  </div>
                  <div>
                    <dt>所属配送站</dt>
                    <dd>
                      {{
                        geography.inventory.value.value?.stations.find(
                          (s) => s.station_id === geography.node.value?.station_id,
                        )?.station_name ||
                        geography.node.value?.station_id ||
                        '待关联'
                      }}
                    </dd>
                  </div>
                  <div>
                    <dt>AprilTag ID</dt>
                    <dd>{{ geography.node.value?.april_tag_id ?? '--' }}</dd>
                  </div>
                </dl>
              </section>
            </div>
            <div class="list-status-column">
              <section class="panel admin-map-resource">
                <h2>{{ geography.node.value?.node_name || '收货节点' }}配置</h2>
                <dl class="admin-map-summary">
                  <div>
                    <dt>经纬度（WGS84）</dt>
                    <dd>
                      {{
                        geography.node.value
                          ? geography.node.value.latitude_deg + ', ' + geography.node.value.longitude_deg
                          : '--'
                      }}
                    </dd>
                  </div>
                  <div>
                    <dt>节点状态</dt>
                    <dd>
                      {{
                        geography.node.value
                          ? geography.node.value.status === 'ENABLED'
                            ? '已启用'
                            : '已停用'
                          : '--'
                      }}
                    </dd>
                  </div>
                  <div>
                    <dt>投放区域</dt>
                    <dd>
                      {{
                        geography.node.value?.area_length_mm && geography.node.value?.area_width_mm
                          ? geography.node.value.area_length_mm +
                            ' × ' +
                            geography.node.value.area_width_mm +
                            ' mm'
                          : '未配置'
                      }}
                    </dd>
                  </div>
                  <div>
                    <dt>载重上限</dt>
                    <dd>
                      {{
                        geography.node.value?.max_payload_kg != null
                          ? geography.node.value.max_payload_kg + ' kg'
                          : '未配置'
                      }}
                    </dd>
                  </div>
                  <div>
                    <dt>安全半径</dt>
                    <dd>
                      {{
                        geography.node.value?.safety_radius_m != null
                          ? geography.node.value.safety_radius_m + ' m'
                          : '未配置'
                      }}
                    </dd>
                  </div>
                </dl>
              </section>
              <section class="panel safety-notice">
                <img class="icon" src="/assets/ae54a73b20dbf0ce.svg" alt="" />
                <div>
                  <h3>安全配置要求</h3>
                  <p>收货节点必须位于经核验的固定区域，并配置唯一 AprilTag ID。</p>
                  <p>节点坐标、视觉标识或投放区域发生变化后，必须重新进行现场核验。</p>
                </div>
              </section>
            </div>
          </div>
          <div class="note blue">
            <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" /><span
              >收货节点管理用于维护固定节点、地理坐标与视觉标识。配送任务的执行与异常处置由调度运营端按照安全流程完成。</span
            >
          </div>
        </main>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
