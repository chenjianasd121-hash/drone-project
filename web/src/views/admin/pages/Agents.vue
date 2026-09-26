<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('agents')
</script>
<template>
  <div class="prototype-page theme-15a7671f56 list-page" data-page="agents">
    <div class="app-shell admin-page-frame">
      <div class="work-area admin-page-frame">
        <main class="admin-page-main">
          <div class="page-heading">
            <div>
              <h1>Agent 管理</h1>
              <p>管理机载 Agent、无人机绑定关系、软件版本与服务运行状态。</p>
            </div>
            <div class="page-actions">
              <button
                type="button"
                class="button"
                @click="page.act('导出 Agent', undefined, 'Agent 管理')"
                :aria-disabled="!page.isAvailable('导出 Agent')"
                :title="page.actionTitle('导出 Agent')"
              >
                导出 Agent</button
              ><button
                type="button"
                class="button primary"
                @click="page.act('注册 Agent', undefined, 'Agent 管理')"
                :aria-disabled="!page.isAvailable('注册 Agent')"
                :title="page.actionTitle('注册 Agent')"
                :disabled="page.busy.value"
              >
                注册 Agent</button
              ><button
                type="button"
                class="button muted-button"
                @click="page.act('演示数据', undefined, 'Agent 管理')"
                :aria-disabled="!page.isAvailable('演示数据')"
                :title="page.actionTitle('演示数据')"
              >
                演示数据
              </button>
            </div>
          </div>
          <section class="statistics">
            <article class="stat-card">
              <img src="/assets/58503bc752258ce1.svg" alt="" />
              <div>
                <h2>全部 Agent</h2>
                <strong>{{ page.stat(0) }}</strong>
                <p>真实 Agent 1 丨 模拟 Agent 3</p>
              </div>
            </article>
            <article class="stat-card">
              <img src="/assets/4f3c67f2ce3f6ce0.svg" alt="" />
              <div>
                <h2>当前在线</h2>
                <strong>{{ page.stat(1) }}</strong>
                <p>心跳与通信正常</p>
              </div>
            </article>
            <article class="stat-card">
              <img src="/assets/98a0003accdfeef5.svg" alt="" />
              <div>
                <h2>版本待更新</h2>
                <strong>{{ page.stat(2) }}</strong>
                <p>存在可用稳定版本</p>
              </div>
            </article>
            <article class="stat-card">
              <img src="/assets/589468db17edf6d7.svg" alt="" />
              <div>
                <h2>异常 Agent</h2>
                <strong>{{ page.stat(3) }}</strong>
                <p>存在心跳或服务告警</p>
              </div>
            </article>
          </section>
          <div class="note blue list-note">
            <img src="/assets/d0541702a72b817f.svg" alt="" /><span
              >当前 V0.1 实机使用 AGENT-01，并与 UAV-01 绑定。其他 Agent 为多设备扩展演示数据。</span
            >
          </div>
          <form class="panel list-filters" @submit.prevent="page.query()">
            <label class="search-field"
              ><img src="/assets/cb6488ed1b666cef.svg" alt="" /><PrototypeControl
                aria-label="搜索 Agent"
                placeholder="搜索 Agent 编号、设备名称或绑定无人机"
                v-model="page.form['f0']"
                mode="text"
                data-field="f0"
                :disabled="false || page.busy.value"
                class="prototype-input"
            /></label>
            <div class="filter-field">
              <span>Agent 类型</span
              ><PrototypeControl
                class="button dropdown prototype-select"
                v-model="page.form['f1']"
                mode="select"
                data-field="f1"
                :disabled="false || page.busy.value"
                aria-label="Agent 类型全部类型"
                :options="['全部类型', '实机', '模拟']"
              />
            </div>
            <div class="filter-field">
              <span>在线状态</span
              ><PrototypeControl
                class="button dropdown prototype-select"
                v-model="page.form['f2']"
                mode="select"
                data-field="f2"
                :disabled="false || page.busy.value"
                aria-label="在线状态全部状态"
                :options="['全部状态', '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']"
              />
            </div>
            <div class="filter-field">
              <span>服务状态</span
              ><PrototypeControl
                class="button dropdown prototype-select"
                v-model="page.form['f3']"
                mode="select"
                data-field="f3"
                :disabled="false || page.busy.value"
                aria-label="服务状态全部服务状态"
                :options="['全部服务状态', '正常', '部分异常', '未配置']"
              />
            </div>
            <div class="filter-field">
              <span>版本状态</span
              ><PrototypeControl
                class="button dropdown prototype-select"
                v-model="page.form['f4']"
                mode="select"
                data-field="f4"
                :disabled="false || page.busy.value"
                aria-label="版本状态全部版本"
                :options="['全部版本', 'v0.1.6', 'v0.1.5']"
              />
            </div>
            <div class="filter-field">
              <span>所属配送站</span
              ><PrototypeControl
                class="button dropdown prototype-select"
                v-model="page.form['f5']"
                mode="select"
                data-field="f5"
                :disabled="false || page.busy.value"
                aria-label="所属配送站全部配送站"
                :options="['全部配送站', '学校配送服务站', '乡村综合服务站']"
              />
            </div>
            <div class="filter-buttons">
              <button
                type="button"
                class="button primary"
                @click="page.act('查询', undefined, 'Agent 管理')"
                :aria-disabled="!page.isAvailable('查询')"
                :title="page.actionTitle('查询')"
                :disabled="page.busy.value"
              >
                查询</button
              ><button
                type="button"
                class="button"
                @click="page.act('重置', undefined, 'Agent 管理')"
                :aria-disabled="!page.isAvailable('重置')"
                :title="page.actionTitle('重置')"
              >
                重置
              </button>
            </div>
            <span class="filter-total">{{ page.countLabel('共 4 个 Agent') }}</span>
          </form>
          <section class="panel agent-list">
            <div class="section-heading">
              <h2>Agent 列表</h2>
              <div>
                <span>最后同步：2026-09-03 10:28:36</span
                ><button
                  type="button"
                  class="button refresh"
                  @click="page.act('刷新状态', undefined, 'Agent 列表')"
                  :aria-disabled="!page.isAvailable('刷新状态')"
                  :title="page.actionTitle('刷新状态')"
                >
                  <img src="/assets/f76ff500b8331aa7.svg" alt="" />刷新状态
                </button>
              </div>
            </div>
            <div class="table-scroll" tabindex="0" role="region" aria-label="Agent 列表，可横向滚动">
              <el-table
                class="agent-table prototype-table"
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
                        /></div></template></template></el-table-column
                ><el-table-column label="Agent 信息" min-width="180"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <div class="agent-identity">
                          <span class="chip-circle"><img src="/assets/c62c1edb27844228.svg" alt="" /></span>
                          <div>
                            <strong>{{ row.values[0] }}</strong
                            ><span>{{ row.values[1] }}</span
                            ><span>{{ row.values[2] }}</span>
                          </div>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <div class="agent-identity">
                          <span class="chip-circle"><img src="/assets/4dc4cd236332ad94.svg" alt="" /></span>
                          <div>
                            <strong>{{ row.values[0] }}</strong
                            ><span>{{ row.values[1] }}</span
                            ><span>{{ row.values[2] }}</span>
                          </div>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <div class="agent-identity">
                          <span class="chip-circle"><img src="/assets/4dc4cd236332ad94.svg" alt="" /></span>
                          <div>
                            <strong>{{ row.values[0] }}</strong
                            ><span>{{ row.values[1] }}</span
                            ><span>{{ row.values[2] }}</span>
                          </div>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <div class="agent-identity">
                          <span class="chip-circle"><img src="/assets/4dc4cd236332ad94.svg" alt="" /></span>
                          <div>
                            <strong>{{ row.values[0] }}</strong
                            ><span>{{ row.values[1] }}</span
                            ><span>{{ row.values[2] }}</span>
                          </div>
                        </div>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="类型" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="green">{{ row.values[3] }}</span
                        ><br /><span class="tag green">{{ row.values[4] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="muted">{{ row.values[3] }}</span
                        ><br /><span class="tag gray">{{ row.values[4] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="muted">{{ row.values[3] }}</span
                        ><br /><span class="tag gray">{{ row.values[4] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="muted">{{ row.values[3] }}</span
                        ><br /><span class="tag gray">{{ row.values[4] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="绑定无人机" min-width="130"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="button text-button"
                          @click="page.act('UAV-01', row.id, '')"
                          :aria-disabled="!page.isAvailable('UAV-01')"
                          :title="page.actionTitle('UAV-01')"
                        >
                          {{ row.values[5] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="button text-button"
                          @click="page.act('UAV-SIM-02', row.id, '')"
                          :aria-disabled="!page.isAvailable('UAV-SIM-02')"
                          :title="page.actionTitle('UAV-SIM-02')"
                        >
                          {{ row.values[5] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="with-dot amber-ring"><i></i>{{ row.values[5] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="with-dot amber-ring"><i></i>{{ row.values[5] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="所属配送站" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="软件版本" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        {{ row.values[7] }}<span class="tag green">{{ row.values[8] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        {{ row.values[7] }}<span class="tag amber">{{ row.values[8] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        {{ row.values[7] }}<span class="tag green">{{ row.values[8] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        {{ row.values[7] }}<span class="tag red">{{ row.values[8] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="在线状态" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="with-dot green"><i></i>{{ row.values[9] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="with-dot red"><i></i>{{ row.values[9] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="tag gray">{{ row.values[9] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="tag amber">{{ row.values[9] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="服务状态" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[10] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="tag red">{{ row.values[10] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="tag gray">{{ row.values[10] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="tag gray">{{ row.values[10] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="最后心跳" min-width="140"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[11] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[11] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[11] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[11] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="操作" min-width="135"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <div class="row-actions">
                          <button
                            type="button"
                            class="button text-button"
                            @click="page.act('查看', row.id, '')"
                            :aria-disabled="!page.isAvailable('查看')"
                            :title="page.actionTitle('查看')"
                          >
                            {{ row.values[12] }}</button
                          ><button
                            type="button"
                            class="button text-button"
                            @click="page.act('编辑', row.id, '')"
                            :aria-disabled="!page.isAvailable('编辑')"
                            :title="page.actionTitle('编辑')"
                          >
                            {{ row.values[13] }}</button
                          ><button
                            type="button"
                            class="button text-button"
                            @click="page.act('服务状态', row.id, '')"
                            :aria-disabled="!page.isAvailable('服务状态')"
                            :title="page.actionTitle('服务状态')"
                          >
                            {{ row.values[14] }}</button
                          ><button
                            type="button"
                            class="button more"
                            @click="page.act('⋮', row.id, '')"
                            :aria-disabled="!page.isAvailable('⋮')"
                            :title="page.actionTitle('⋮')"
                          >
                            {{ row.values[15] }}
                          </button>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <div class="row-actions">
                          <button
                            type="button"
                            class="button text-button"
                            @click="page.act('查看', row.id, '')"
                            :aria-disabled="!page.isAvailable('查看')"
                            :title="page.actionTitle('查看')"
                          >
                            {{ row.values[12] }}</button
                          ><button
                            type="button"
                            class="button text-button"
                            @click="page.act('版本管理', row.id, '')"
                            :aria-disabled="!page.isAvailable('版本管理')"
                            :title="page.actionTitle('版本管理')"
                          >
                            {{ row.values[13] }}</button
                          ><button
                            type="button"
                            class="button more"
                            @click="page.act('⋮', row.id, '')"
                            :aria-disabled="!page.isAvailable('⋮')"
                            :title="page.actionTitle('⋮')"
                          >
                            {{ row.values[14] }}
                          </button>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <div class="row-actions">
                          <button
                            type="button"
                            class="button text-button"
                            @click="page.act('查看', row.id, '')"
                            :aria-disabled="!page.isAvailable('查看')"
                            :title="page.actionTitle('查看')"
                          >
                            {{ row.values[12] }}</button
                          ><button
                            type="button"
                            class="button text-button green"
                            @click="page.act('启用', row.id, '')"
                            :aria-disabled="!page.isAvailable('启用')"
                            :title="page.actionTitle('启用')"
                          >
                            {{ row.values[13] }}</button
                          ><button
                            type="button"
                            class="button more"
                            @click="page.act('⋮', row.id, '')"
                            :aria-disabled="!page.isAvailable('⋮')"
                            :title="page.actionTitle('⋮')"
                          >
                            {{ row.values[14] }}
                          </button>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <div class="row-actions">
                          <button
                            type="button"
                            class="button text-button"
                            @click="page.act('查看', row.id, '')"
                            :aria-disabled="!page.isAvailable('查看')"
                            :title="page.actionTitle('查看')"
                          >
                            {{ row.values[12] }}</button
                          ><button
                            type="button"
                            class="button text-button"
                            @click="page.act('绑定设备', row.id, '')"
                            :aria-disabled="!page.isAvailable('绑定设备')"
                            :title="page.actionTitle('绑定设备')"
                          >
                            {{ row.values[13] }}</button
                          ><button
                            type="button"
                            class="button more"
                            @click="page.act('⋮', row.id, '')"
                            :aria-disabled="!page.isAvailable('⋮')"
                            :title="page.actionTitle('⋮')"
                          >
                            {{ row.values[14] }}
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
                  aria-label="选择全部 Agent"
                  v-model="page.form['f6']"
                  mode="checkbox"
                  data-field="f6"
                  type="checkbox"
                  :disabled="false || page.busy.value"
                  class=""
                /><span>已选择 0 项</span
                ><button
                  type="button"
                  class="button"
                  @click="page.act('批量分配站点', undefined, 'Agent 列表')"
                  :aria-disabled="!page.isAvailable('批量分配站点')"
                  :title="page.actionTitle('批量分配站点')"
                >
                  批量分配站点</button
                ><button
                  type="button"
                  class="button"
                  @click="page.act('批量标记维护', undefined, 'Agent 列表')"
                  :aria-disabled="!page.isAvailable('批量标记维护')"
                  :title="page.actionTitle('批量标记维护')"
                >
                  批量标记维护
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
          <div class="list-bottom">
            <section class="panel services">
              <div class="section-heading">
                <h2>AGENT-01 服务健康</h2>
                <div>
                  <span class="with-dot green"><i></i>当前在线</span><span>最近心跳：3 秒前</span>
                </div>
              </div>
              <div class="service-rows">
                <div>
                  <img src="/assets/3d23d42c5aae7012.svg" alt="" /><span>任务执行服务</span
                  ><span class="with-dot green"><i></i>正常</span><span class="muted">最近更新时间</span>
                </div>
                <div>
                  <img src="/assets/ff9ef3a553acd8f9.svg" alt="" /><span>MAVLink 通信服务</span
                  ><span class="with-dot green"><i></i>正常</span><span class="muted">10:28:30</span>
                </div>
                <div>
                  <img src="/assets/11d91cc595554e44.svg" alt="" /><span>遥测上报服务</span
                  ><span class="with-dot green"><i></i>正常</span><span class="muted">10:28:31</span>
                </div>
                <div>
                  <img src="/assets/ff9ef3a553acd8f9.svg" alt="" /><span>视觉识别服务</span
                  ><span class="with-dot green"><i></i>正常</span><span class="muted">10:28:29</span>
                </div>
                <div>
                  <img src="/assets/057f0072f79352d3.svg" alt="" /><span>机载视频服务</span
                  ><span class="with-dot green"><i></i>正常</span><span class="muted">10:28:20</span>
                </div>
                <div>
                  <img src="/assets/0cd2a48f6be29972.svg" alt="" /><span>日志同步服务</span
                  ><span class="with-dot green"><i></i>正常</span><span class="muted">10:28:27</span>
                </div>
              </div>
              <div class="metrics">
                <div>
                  <span>CPU 使用率</span>
                  <div class="meter-row">
                    <i class="meter"><i class="green" style="width: 36%"></i></i><span>36%</span>
                  </div>
                </div>
                <div>
                  <span>内存使用率</span>
                  <div class="meter-row">
                    <i class="meter"><i class="blue" style="width: 48%"></i></i><span>48%</span>
                  </div>
                </div>
                <div>
                  <span>设备温度</span>
                  <div class="meter-row">
                    <i class="meter"><i class="amber" style="width: 42%"></i></i><span>42°C</span>
                  </div>
                </div>
                <div>
                  <span>网络延迟</span>
                  <div class="meter-row">
                    <i class="meter"><i class="green" style="width: 36%"></i></i><span>36ms</span>
                  </div>
                </div>
                <div>
                  <span>可用存储</span>
                  <div class="meter-row">
                    <i class="meter"><i class="blue" style="width: 64%"></i></i><span>18.6GB</span>
                  </div>
                </div>
              </div>
            </section>
            <section class="panel recent-events">
              <div class="section-heading">
                <h2>近期 Agent 事件</h2>
                <button
                  type="button"
                  class="button text-button"
                  @click="page.act('查看全部事件', undefined, '近期 Agent 事件')"
                  :aria-disabled="!page.isAvailable('查看全部事件')"
                  :title="page.actionTitle('查看全部事件')"
                >
                  查看全部事件
                </button>
              </div>
              <div class="event-rows">
                <div>
                  <time>10:28:33</time><img src="/assets/d0541702a72b817f.svg" alt="" /><span
                    >AGENT-01 心跳上报正常</span
                  ><span class="tag blue">信息</span>
                </div>
                <div>
                  <time>10:27:58</time><img src="/assets/d0541702a72b817f.svg" alt="" /><span
                    >AGENT-01 遥测数据同步成功</span
                  ><span class="tag blue">信息</span>
                </div>
                <div>
                  <time>10:24:18</time><img src="/assets/0f2368c5b224110c.svg" alt="" /><span
                    >AGENT-01 上报 UAV-01 低电量预警</span
                  ><span class="tag amber">警告</span>
                </div>
                <div>
                  <time>10:10:06</time><img src="/assets/3e1810b80801f77f.svg" alt="" /><span
                    >AGENT-SIM-02 心跳超时</span
                  ><span class="tag red">异常</span><span class="tag gray">模拟设备</span>
                </div>
              </div>
            </section>
          </div>
          <div class="note blue footer-note">
            <img src="/assets/d0541702a72b817f.svg" alt="" /><span
              >Agent 管理用于维护设备注册、绑定关系、版本和服务健康状态。Mission
              执行及异常处置由调度运营端按照权限和安全流程完成。</span
            >
          </div>
        </main>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
