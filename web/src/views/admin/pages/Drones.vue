<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('drones')
</script>
<template>
  <div class="prototype-page theme-371d0fafb1" data-page="drones">
    <div id="page-background" class="main-reference admin-page-frame">
      <div class="admin-body admin-page-frame">
        <main class="uav-main admin-page-main">
          <div class="page-heading">
            <div>
              <h1>无人机设备管理</h1>
              <p>统一维护无人机资产、所属配送站、Agent 绑定关系和设备健康状态。</p>
            </div>
            <div class="heading-actions">
              <button
                type="button"
                class=""
                @click="page.act('导出设备', undefined, '无人机设备管理')"
                :aria-disabled="!page.isAvailable('导出设备')"
                :title="page.actionTitle('导出设备')"
              >
                导出设备</button
              ><button
                type="button"
                class="primary"
                @click="page.act('新增无人机', undefined, '无人机设备管理')"
                :aria-disabled="!page.isAvailable('新增无人机')"
                :title="page.actionTitle('新增无人机')"
                :disabled="page.busy.value"
              >
                新增无人机</button
              ><button
                type="button"
                class="muted"
                @click="page.act('演示数据', undefined, '无人机设备管理')"
                :aria-disabled="!page.isAvailable('演示数据')"
                :title="page.actionTitle('演示数据')"
              >
                演示数据
              </button>
            </div>
          </div>
          <div class="stats">
            <article class="stat-card">
              <span class="stat-icon drone"
                ><img class="icon" src="/assets/b6b48fefc67849e9.svg" alt=""
              /></span>
              <div>
                <h2>全部无人机</h2>
                <strong>{{ page.stat(0) }}</strong>
                <p>实机 1 | 模拟设备 3</p>
              </div>
            </article>
            <article class="stat-card">
              <span class="stat-icon signal"
                ><img class="icon" src="/assets/a4572724a5b2b5c1.svg" alt=""
              /></span>
              <div>
                <h2>在线设备</h2>
                <strong>{{ page.stat(1) }}</strong>
                <p>当前正常连接</p>
              </div>
            </article>
            <article class="stat-card">
              <span class="stat-icon tasks"
                ><img class="icon" src="/assets/07d4cdc0ed8bae75.svg" alt=""
              /></span>
              <div>
                <h2>执行任务</h2>
                <strong>{{ page.stat(2) }}</strong>
                <p>当前 Mission 执行中</p>
              </div>
            </article>
            <article class="stat-card">
              <span class="stat-icon alert"
                ><img class="icon" src="/assets/f2c068201541c213.svg" alt=""
              /></span>
              <div>
                <h2>异常设备</h2>
                <strong>{{ page.stat(3) }}</strong>
                <p>存在待处理告警</p>
              </div>
            </article>
          </div>
          <section class="notice blue">
            <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" />
            <div>
              <p>当前 V0.1 实机范围为 UAV-01。其余设备用于展示平台的多设备扩展能力，并统一标记为模拟设备。</p>
            </div>
          </section>
          <div class="filter-bar panel">
            <label class="search-field"
              ><img class="icon" src="/assets/cb6488ed1b666cef.svg" alt="" /><PrototypeControl
                placeholder="搜索设备编号、型号或序列号"
                aria-label="搜索设备"
                v-model="page.form['f0']"
                mode="text"
                data-field="f0"
                :disabled="false || page.busy.value"
                class="prototype-input" /></label
            ><label class="field"
              ><span>设备来源</span
              ><PrototypeControl
                v-model="page.form['f1']"
                mode="select"
                data-field="f1"
                :disabled="false || page.busy.value"
                aria-label="设备来源全部设备实机模拟设备"
                class="prototype-select"
                :options="['全部设备', '实机', '模拟设备']" /></label
            ><label class="field"
              ><span>在线状态</span
              ><PrototypeControl
                v-model="page.form['f2']"
                mode="select"
                data-field="f2"
                :disabled="false || page.busy.value"
                aria-label="在线状态全部状态在线离线已停用"
                class="prototype-select"
                :options="['全部状态', '在线', '离线', '已停用']" /></label
            ><label class="field"
              ><span>任务状态</span
              ><PrototypeControl
                v-model="page.form['f3']"
                mode="select"
                data-field="f3"
                :disabled="false || page.busy.value"
                aria-label="任务状态全部任务状态执行中空闲维护中"
                class="prototype-select"
                :options="['全部任务状态', '执行中', '空闲', '维护中']" /></label
            ><label class="field"
              ><span>所属配送站</span
              ><PrototypeControl
                v-model="page.form['f4']"
                mode="select"
                data-field="f4"
                :disabled="false || page.busy.value"
                aria-label="所属配送站全部配送站学校配送服务站乡村综合服务站"
                class="prototype-select"
                :options="['全部配送站', '学校配送服务站', '乡村综合服务站']" /></label
            ><button
              type="button"
              class="primary"
              @click="page.act('查询', undefined, '无人机设备管理')"
              :aria-disabled="!page.isAvailable('查询')"
              :title="page.actionTitle('查询')"
              :disabled="page.busy.value"
            >
              查询</button
            ><button
              type="button"
              class=""
              data-reset-filters=""
              @click="page.act('重置', undefined, '无人机设备管理')"
              :aria-disabled="!page.isAvailable('重置')"
              :title="page.actionTitle('重置')"
            >
              重置</button
            ><span class="total-count">{{ page.countLabel('共 4 架无人机') }}</span>
          </div>
          <section class="panel device-table">
            <div class="section-heading">
              <h2>无人机设备列表</h2>
              <div>
                <span>最后同步： 2026-09-03 10:28:36</span
                ><button
                  type="button"
                  class=""
                  @click="page.act('刷新状态', undefined, '无人机设备列表')"
                  :aria-disabled="!page.isAvailable('刷新状态')"
                  :title="page.actionTitle('刷新状态')"
                >
                  <img class="icon" src="/assets/f76ff500b8331aa7.svg" alt="" />刷新状态
                </button>
              </div>
            </div>
            <div class="table-scroll" tabindex="0" aria-label="无人机设备列表，可横向滚动">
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
                        /></div></template></template></el-table-column
                ><el-table-column label="设备信息" min-width="180"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <div class="device-info">
                          <img class="icon" src="/assets/b6b48fefc67849e9.svg" alt="" />
                          <div>
                            <div class="device-name">
                              <b>{{ row.values[0] }}</b
                              ><span class="tag green">{{ row.values[1] }}</span>
                            </div>
                            <small>{{ row.values[2] }}</small>
                          </div>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <div class="device-info">
                          <img class="icon" src="/assets/b6b48fefc67849e9.svg" alt="" />
                          <div>
                            <div class="device-name">
                              <b>{{ row.values[0] }}</b
                              ><span class="tag gray">{{ row.values[1] }}</span>
                            </div>
                            <small>{{ row.values[2] }}</small>
                          </div>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <div class="device-info">
                          <img class="icon" src="/assets/b6b48fefc67849e9.svg" alt="" />
                          <div>
                            <div class="device-name">
                              <b>{{ row.values[0] }}</b
                              ><span class="tag gray">{{ row.values[1] }}</span>
                            </div>
                            <small>{{ row.values[2] }}</small>
                          </div>
                        </div>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <div class="device-info">
                          <img class="icon" src="/assets/b6b48fefc67849e9.svg" alt="" />
                          <div>
                            <div class="device-name">
                              <b>{{ row.values[0] }}</b
                              ><span class="tag gray">{{ row.values[1] }}</span>
                            </div>
                            <small>{{ row.values[2] }}</small>
                          </div>
                        </div>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="设备来源" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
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
                      ><div class="prototype-cell"></div></template></template></el-table-column
                ><el-table-column label="绑定 Agent" min-width="130"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="blue">{{ row.values[5] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="blue">{{ row.values[5] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="dot amber"></span>{{ row.values[5] }}
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="dot amber"></span>{{ row.values[4] }}
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="在线状态" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="dot green"></span>{{ row.values[6] }}
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="dot red"></span>{{ row.values[6] }}
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="tag gray">{{ row.values[6] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="dot red"></span>{{ row.values[5] }}
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="任务状态" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="tag blue">{{ row.values[7] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[7] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="tag amber">{{ row.values[7] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[6] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="当前电量" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <img class="icon" src="/assets/03bdec950621e3f1.svg" alt="" />{{ row.values[8] }}
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <img class="icon" src="/assets/03bdec950621e3f1.svg" alt="" />{{ row.values[8] }}
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[8] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[7] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="设备健康" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="tag green">{{ row.values[9] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="tag red">{{ row.values[9] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="tag amber">{{ row.values[9] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="tag gray">{{ row.values[8] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="最后心跳" min-width="140"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[10] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[10] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[10] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[9] }}</div></template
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
                          @click="page.act('维护记录', row.id, '')"
                          :aria-disabled="!page.isAvailable('维护记录')"
                          :title="page.actionTitle('维护记录')"
                        >
                          {{ row.values[13] }}</button
                        ><button
                          type="button"
                          class="more"
                          aria-label="更多设备操作"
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
                          @click="page.act('检查连接', row.id, '')"
                          :aria-disabled="!page.isAvailable('检查连接')"
                          :title="page.actionTitle('检查连接')"
                        >
                          {{ row.values[12] }}</button
                        ><button
                          type="button"
                          class="more"
                          aria-label="更多设备操作"
                          @click="page.act('⋮', row.id, '')"
                          :aria-disabled="!page.isAvailable('⋮')"
                          :title="page.actionTitle('⋮')"
                        >
                          {{ row.values[13] }}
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
                          class="link green"
                          @click="page.act('启用', row.id, '')"
                          :aria-disabled="!page.isAvailable('启用')"
                          :title="page.actionTitle('启用')"
                        >
                          {{ row.values[12] }}</button
                        ><button
                          type="button"
                          class="more"
                          aria-label="更多设备操作"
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
                          {{ row.values[10] }}</button
                        ><button
                          type="button"
                          class="link"
                          @click="page.act('检查连接', row.id, '')"
                          :aria-disabled="!page.isAvailable('检查连接')"
                          :title="page.actionTitle('检查连接')"
                        >
                          {{ row.values[11] }}</button
                        ><button
                          type="button"
                          class="more"
                          aria-label="更多设备操作"
                          @click="page.act('⋮', row.id, '')"
                          :aria-disabled="!page.isAvailable('⋮')"
                          :title="page.actionTitle('⋮')"
                        >
                          {{ row.values[12] }}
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
                  @click="page.act('批量分配站点', undefined, '无人机设备列表')"
                  :aria-disabled="!page.isAvailable('批量分配站点')"
                  :title="page.actionTitle('批量分配站点')"
                >
                  批量分配站点</button
                ><button
                  type="button"
                  class=""
                  @click="page.act('批量标记维护', undefined, '无人机设备列表')"
                  :aria-disabled="!page.isAvailable('批量标记维护')"
                  :title="page.actionTitle('批量标记维护')"
                >
                  批量标记维护
                </button>
              </div>
              <div>
                <span>{{ page.countLabel('共 4 条设备记录') }}</span
                ><PrototypeControl
                  v-model="page.form['f5']"
                  mode="select"
                  data-field="f5"
                  :disabled="false || page.busy.value"
                  aria-label="共 4 条设备记录10 条/页‹1›"
                  class="prototype-select"
                  :options="['10 条/页']"
                /><button
                  type="button"
                  class=""
                  aria-label="上一页"
                  @click="page.act('‹', undefined, '无人机设备列表')"
                  :aria-disabled="!page.isAvailable('‹')"
                  :title="page.actionTitle('‹')"
                >
                  ‹</button
                ><button
                  type="button"
                  class="current-page"
                  @click="page.act('1', undefined, '无人机设备列表')"
                  :aria-disabled="!page.isAvailable('1')"
                  :title="page.actionTitle('1')"
                >
                  1</button
                ><button
                  type="button"
                  class=""
                  aria-label="下一页"
                  @click="page.act('›', undefined, '无人机设备列表')"
                  :aria-disabled="!page.isAvailable('›')"
                  :title="page.actionTitle('›')"
                >
                  ›
                </button>
              </div>
            </div>
          </section>
          <div class="bottom-grid">
            <section class="panel health-panel">
              <h2>设备健康概览</h2>
              <div class="health-grid">
                <article>
                  <img class="icon" src="/assets/a4572724a5b2b5c1.svg" alt="" />
                  <div>
                    <h3>通信状态</h3>
                    <strong class="green">正常</strong>
                  </div>
                  <small>UAV-01 · 刚刚更新</small>
                </article>
                <article>
                  <img class="icon" src="/assets/70f97564bc348a9b.svg" alt="" />
                  <div>
                    <h3>电池状态</h3>
                    <strong class="orange">78%，正常</strong>
                  </div>
                  <small>UAV-01 · 3 秒前</small>
                </article>
                <article>
                  <img class="icon" src="/assets/b7ba7aa2e09398e0.svg" alt="" />
                  <div>
                    <h3>定位状态</h3>
                    <strong class="green">GPS 正常</strong>
                  </div>
                  <small>UAV-01 · 3 秒前</small>
                </article>
                <article>
                  <img class="icon" src="/assets/a5d13f477ca6b2b2.svg" alt="" />
                  <div>
                    <h3>机载摄像头</h3>
                    <strong class="green">在线</strong>
                  </div>
                  <small>UAV-01 · 3 秒前</small>
                </article>
              </div>
            </section>
            <section class="panel alerts-panel">
              <div class="section-heading">
                <h2>近期设备告警</h2>
                <button
                  type="button"
                  class="link"
                  @click="page.act('查看全部告警', undefined, '近期设备告警')"
                  :aria-disabled="!page.isAvailable('查看全部告警')"
                  :title="page.actionTitle('查看全部告警')"
                >
                  查看全部告警
                </button>
              </div>
              <div class="table-scroll">
                <el-table
                  class="prototype-table"
                  :data="page.tables.value[1] || []"
                  row-key="id"
                  empty-text="暂无符合条件的记录"
                  :row-class-name="page.rowClass"
                  ><el-table-column label="时间" min-width="140"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[0] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[0] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[0] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="告警内容" min-width="180"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="级别" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <span class="tag amber">{{ row.values[2] }}</span>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <span class="tag amber">{{ row.values[2] }}</span>
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <span class="tag blue">{{ row.values[2] }}</span>
                        </div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="状态" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <span class="tag blue">{{ row.values[3] }}</span>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <span class="tag amber">{{ row.values[3] }}</span>
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <span class="tag green">{{ row.values[3] }}</span>
                        </div></template
                      ></template
                    ></el-table-column
                  ></el-table
                >
              </div>
            </section>
          </div>
          <section class="notice blue">
            <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" />
            <div>
              <p>
                无人机设备管理用于维护资产、绑定关系和设备健康信息。配送任务的执行与异常处置由调度运营端按照安全流程完成。
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
