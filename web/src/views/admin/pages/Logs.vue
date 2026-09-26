<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('logs')
</script>
<template>
  <div class="prototype-page theme-bb273944de" data-page="logs">
    <div class="admin-shell admin-page-frame">
      <div class="main-area admin-page-frame">
        <main class="admin-page-main">
          <div class="page-heading">
            <div>
              <h1>系统日志</h1>
              <p>集中查询平台操作、登录审计、权限变更、Mission 与设备事件。</p>
            </div>
            <div class="page-actions">
              <button
                type="button"
                class="button neutral"
                @click="page.act('刷新日志', undefined, '系统日志')"
                :aria-disabled="!page.isAvailable('刷新日志')"
                :title="page.actionTitle('刷新日志')"
              >
                刷新日志</button
              ><button
                type="button"
                class="button primary"
                @click="page.act('导出日志', undefined, '系统日志')"
                :aria-disabled="!page.isAvailable('导出日志')"
                :title="page.actionTitle('导出日志')"
                :disabled="page.busy.value"
              >
                导出日志</button
              ><button
                type="button"
                class="button readonly"
                @click="page.act('审计只读', undefined, '系统日志')"
                :aria-disabled="!page.isAvailable('审计只读')"
                :title="page.actionTitle('审计只读')"
              >
                审计只读
              </button>
            </div>
          </div>
          <section class="statistics" aria-label="日志概况">
            <article class="stat-card">
              <img src="/assets/8292d6899d4c7f02.svg" alt="" />
              <div>
                <h2>今日日志</h2>
                <strong>{{ page.stat(0) }}</strong>
                <p>平台今日产生的全部记录</p>
              </div>
            </article>
            <article class="stat-card">
              <img src="/assets/0abf785b7495438f.svg" alt="" />
              <div>
                <h2>登录审计</h2>
                <strong>{{ page.stat(1) }}</strong>
                <p>成功 30 丨 失败 2</p>
              </div>
            </article>
            <article class="stat-card">
              <img src="/assets/3ed8d21c9e3971d0.svg" alt="" />
              <div>
                <h2>权限变更</h2>
                <strong>{{ page.stat(2) }}</strong>
                <p>今日账号与权限操作</p>
              </div>
            </article>
            <article class="stat-card">
              <img src="/assets/589468db17edf6d7.svg" alt="" />
              <div>
                <h2>异常告警</h2>
                <strong>{{ page.stat(3) }}</strong>
                <p>高优先级 1 丨 中优先级 4</p>
              </div>
            </article>
            <article class="stat-card">
              <img src="/assets/58b81cae9a875eae.svg" alt="" />
              <div>
                <h2>设备事件</h2>
                <strong>{{ page.stat(4) }}</strong>
                <p>无人机与 Agent 事件</p>
              </div>
            </article>
          </section>
          <section class="filter-card card" aria-label="日志分类与筛选">
            <nav class="log-tabs" aria-label="日志分类">
              <button
                type="button"
                class="current"
                aria-current="page"
                @click="page.act('全部日志', undefined, '系统日志')"
                :aria-disabled="!page.isAvailable('全部日志')"
                :title="page.actionTitle('全部日志')"
              >
                全部日志</button
              ><button
                type="button"
                @click="page.act('登录审计', undefined, '系统日志')"
                :aria-disabled="!page.isAvailable('登录审计')"
                :title="page.actionTitle('登录审计')"
              >
                登录审计</button
              ><button
                type="button"
                @click="page.act('操作日志', undefined, '系统日志')"
                :aria-disabled="!page.isAvailable('操作日志')"
                :title="page.actionTitle('操作日志')"
              >
                操作日志</button
              ><button
                type="button"
                @click="page.act('权限变更', undefined, '系统日志')"
                :aria-disabled="!page.isAvailable('权限变更')"
                :title="page.actionTitle('权限变更')"
              >
                权限变更</button
              ><button
                type="button"
                @click="page.act('Mission 事件', undefined, '系统日志')"
                :aria-disabled="!page.isAvailable('Mission 事件')"
                :title="page.actionTitle('Mission 事件')"
              >
                Mission 事件</button
              ><button
                type="button"
                @click="page.act('设备与 Agent', undefined, '系统日志')"
                :aria-disabled="!page.isAvailable('设备与 Agent')"
                :title="page.actionTitle('设备与 Agent')"
              >
                设备与 Agent</button
              ><button
                type="button"
                @click="page.act('异常告警', undefined, '系统日志')"
                :aria-disabled="!page.isAvailable('异常告警')"
                :title="page.actionTitle('异常告警')"
              >
                异常告警
              </button>
            </nav>
            <form class="filter-form" aria-label="日志筛选条件" @submit.prevent="page.query()">
              <div class="filter-row filter-row-one">
                <label class="search-field"
                  ><img src="/assets/cb6488ed1b666cef.svg" alt="" /><PrototypeControl
                    aria-label="搜索操作内容、对象编号或操作人"
                    placeholder="搜索操作内容、对象编号或操作人"
                    autocomplete="off"
                    v-model="page.form['f0']"
                    mode="text"
                    data-field="f0"
                    :disabled="false || page.busy.value"
                    class="prototype-input"
                /></label>
                <div class="filter-field">
                  <span>日志类型</span
                  ><PrototypeControl
                    class="filter-select prototype-select"
                    aria-label="日志类型：全部类型"
                    v-model="page.form['f1']"
                    mode="select"
                    data-field="f1"
                    :disabled="false || page.busy.value"
                    :options="['全部类型', '实机', '模拟']"
                  />
                </div>
                <div class="filter-field">
                  <span>日志级别</span
                  ><PrototypeControl
                    class="filter-select prototype-select"
                    aria-label="日志级别：全部级别"
                    v-model="page.form['f2']"
                    mode="select"
                    data-field="f2"
                    :disabled="false || page.busy.value"
                    :options="['全部级别', '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']"
                  />
                </div>
                <div class="filter-field">
                  <span>业务模块</span
                  ><PrototypeControl
                    class="filter-select prototype-select"
                    aria-label="业务模块：全部模块"
                    v-model="page.form['f3']"
                    mode="select"
                    data-field="f3"
                    :disabled="false || page.busy.value"
                    :options="['全部模块', '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']"
                  />
                </div>
              </div>
              <div class="filter-row filter-row-two">
                <div class="filter-field operator-filter">
                  <span>操作人</span
                  ><PrototypeControl
                    class="filter-select prototype-select"
                    aria-label="操作人：全部操作人"
                    v-model="page.form['f4']"
                    mode="select"
                    data-field="f4"
                    :disabled="false || page.busy.value"
                    :options="['全部操作人', '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']"
                  />
                </div>
                <div class="filter-field result-filter">
                  <span>结果</span
                  ><PrototypeControl
                    class="filter-select prototype-select"
                    aria-label="结果：全部结果"
                    v-model="page.form['f5']"
                    mode="select"
                    data-field="f5"
                    :disabled="false || page.busy.value"
                    :options="['全部结果', '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']"
                  />
                </div>
                <label class="filter-field ip-filter"
                  ><span>来源 IP</span
                  ><PrototypeControl
                    placeholder="输入来源 IP"
                    autocomplete="off"
                    v-model="page.form['f6']"
                    mode="text"
                    data-field="f6"
                    :disabled="false || page.busy.value"
                    aria-label="输入来源 IP"
                    class="prototype-input"
                /></label>
                <div class="filter-field date-filter">
                  <span>时间范围</span>
                  <div class="date-range">
                    <PrototypeControl
                      aria-label="开始时间"
                      placeholder="开始时间"
                      autocomplete="off"
                      v-model="page.form['f7']"
                      mode="text"
                      data-field="f7"
                      :disabled="false || page.busy.value"
                      class="prototype-input"
                    /><span aria-hidden="true">—</span
                    ><PrototypeControl
                      aria-label="结束时间"
                      placeholder="结束时间"
                      autocomplete="off"
                      v-model="page.form['f8']"
                      mode="text"
                      data-field="f8"
                      :disabled="false || page.busy.value"
                      class="prototype-input"
                    /><button
                      type="button"
                      aria-label="选择时间范围"
                      @click="page.act('选择时间范围', undefined, '')"
                      :aria-disabled="!page.isAvailable('选择时间范围')"
                      :title="page.actionTitle('选择时间范围')"
                    >
                      <img src="/assets/08146984ae234e29.svg" alt="" />
                    </button>
                  </div>
                </div>
                <div class="filter-actions">
                  <button
                    type="button"
                    class="button primary"
                    @click="page.act('查询', undefined, '')"
                    :aria-disabled="!page.isAvailable('查询')"
                    :title="page.actionTitle('查询')"
                    :disabled="page.busy.value"
                  >
                    查询</button
                  ><button
                    class="button reset"
                    type="button"
                    @click="page.act('重置', undefined, '')"
                    :aria-disabled="!page.isAvailable('重置')"
                    :title="page.actionTitle('重置')"
                  >
                    重置
                  </button>
                </div>
                <span class="filter-count">{{ page.countLabel('共 568 条日志') }}</span>
              </div>
            </form>
          </section>
          <section class="logs-card card" aria-labelledby="records-title">
            <div class="section-heading">
              <h2 id="records-title">日志记录</h2>
              <div class="sync-status">
                <span class="service-status"><i class="status-dot" aria-hidden="true"></i>日志服务正常</span
                ><span>最后同步：2026-09-03 10:28:36</span>
              </div>
            </div>
            <div class="table-scroll" tabindex="0" role="region" aria-label="日志记录表，可横向滚动">
              <el-table
                class="logs-table prototype-table"
                :data="page.tables.value[0] || []"
                row-key="id"
                empty-text="暂无符合条件的记录"
                :row-class-name="page.rowClass"
                ><el-table-column label="时间" min-width="140"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <time datetime="2026-09-03T10:25:36">{{ row.values[0] }}</time>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <time datetime="2026-09-03T10:24:18">{{ row.values[0] }}</time>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <time datetime="2026-09-03T10:18:33">{{ row.values[0] }}</time>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <time datetime="2026-09-03T10:12:05">{{ row.values[0] }}</time>
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">
                        <time datetime="2026-09-03T10:05:47">{{ row.values[0] }}</time>
                      </div></template
                    ><template v-if="row.variant === 5"
                      ><div class="prototype-cell">
                        <time datetime="2026-09-03T09:58:21">{{ row.values[0] }}</time>
                      </div></template
                    ><template v-if="row.variant === 6"
                      ><div class="prototype-cell">
                        <time datetime="2026-09-03T09:45:03">{{ row.values[0] }}</time>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="级别" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell level-cell">
                        <span class="level-badge info">{{ row.values[1] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell level-cell">
                        <span class="level-badge warning">{{ row.values[1] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell level-cell">
                        <span class="level-badge info">{{ row.values[1] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell level-cell">
                        <span class="level-badge risk"
                          ><img src="/assets/17758a0bd87197ab.svg" alt="" />{{ row.values[1] }}</span
                        >
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell level-cell">
                        <span class="level-badge error">{{ row.values[1] }}</span>
                      </div></template
                    ><template v-if="row.variant === 5"
                      ><div class="prototype-cell level-cell">
                        <span class="level-badge info">{{ row.values[1] }}</span>
                      </div></template
                    ><template v-if="row.variant === 6"
                      ><div class="prototype-cell level-cell">
                        <span class="level-badge info">{{ row.values[1] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="日志类型" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="type-badge mission">{{ row.values[2] }}</span>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="type-badge device">{{ row.values[2] }}</span>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="type-badge operation">{{ row.values[2] }}</span>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="type-badge permission">{{ row.values[2] }}</span>
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">
                        <span class="type-badge login">{{ row.values[2] }}</span>
                      </div></template
                    ><template v-if="row.variant === 5"
                      ><div class="prototype-cell">
                        <span class="type-badge mission">{{ row.values[2] }}</span>
                      </div></template
                    ><template v-if="row.variant === 6"
                      ><div class="prototype-cell">
                        <span class="type-badge account">{{ row.values[2] }}</span>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="业务模块" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ><template v-if="row.variant === 5"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ><template v-if="row.variant === 6"
                      ><div class="prototype-cell">{{ row.values[3] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="操作内容" min-width="135"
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
                    ><template v-if="row.variant === 5"
                      ><div class="prototype-cell">{{ row.values[4] }}</div></template
                    ><template v-if="row.variant === 6"
                      ><div class="prototype-cell">{{ row.values[4] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="关联对象" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('MIS-20260903-008', row.id, '')"
                          :aria-disabled="!page.isAvailable('MIS-20260903-008')"
                          :title="page.actionTitle('MIS-20260903-008')"
                        >
                          {{ row.values[5] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('UAV-01', row.id, '')"
                          :aria-disabled="!page.isAvailable('UAV-01')"
                          :title="page.actionTitle('UAV-01')"
                        >
                          {{ row.values[5] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('MIS-20260903-008', row.id, '')"
                          :aria-disabled="!page.isAvailable('MIS-20260903-008')"
                          :title="page.actionTitle('MIS-20260903-008')"
                        >
                          {{ row.values[5] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('APP-20260903-001', row.id, '')"
                          :aria-disabled="!page.isAvailable('APP-20260903-001')"
                          :title="page.actionTitle('APP-20260903-001')"
                        >
                          {{ row.values[5] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('OP-0003', row.id, '')"
                          :aria-disabled="!page.isAvailable('OP-0003')"
                          :title="page.actionTitle('OP-0003')"
                        >
                          {{ row.values[5] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 5"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('MIS-20260903-007', row.id, '')"
                          :aria-disabled="!page.isAvailable('MIS-20260903-007')"
                          :title="page.actionTitle('MIS-20260903-007')"
                        >
                          {{ row.values[5] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 6"
                      ><div class="prototype-cell">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('OP-0001', row.id, '')"
                          :aria-disabled="!page.isAvailable('OP-0001')"
                          :title="page.actionTitle('OP-0001')"
                        >
                          {{ row.values[5] }}
                        </button>
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="操作人" min-width="135"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ><template v-if="row.variant === 5"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ><template v-if="row.variant === 6"
                      ><div class="prototype-cell">{{ row.values[6] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="来源 IP" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">{{ row.values[7] }}</div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">{{ row.values[7] }}</div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">{{ row.values[7] }}</div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">{{ row.values[7] }}</div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">{{ row.values[7] }}</div></template
                    ><template v-if="row.variant === 5"
                      ><div class="prototype-cell">{{ row.values[7] }}</div></template
                    ><template v-if="row.variant === 6"
                      ><div class="prototype-cell">{{ row.values[7] }}</div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="执行结果" min-width="85"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell">
                        <span class="result success"
                          ><i class="status-dot" aria-hidden="true"></i>{{ row.values[8] }}</span
                        >
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell">
                        <span class="result automatic"
                          ><img src="/assets/37ea715ff6b2eed9.svg" alt="" />{{ row.values[8] }}</span
                        >
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell">
                        <span class="result success"
                          ><i class="status-dot" aria-hidden="true"></i>{{ row.values[8] }}</span
                        >
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell">
                        <span class="result success"
                          ><i class="status-dot" aria-hidden="true"></i>{{ row.values[8] }}</span
                        >
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell">
                        <span class="result failed"
                          ><i class="status-dot" aria-hidden="true"></i>{{ row.values[8] }}</span
                        >
                      </div></template
                    ><template v-if="row.variant === 5"
                      ><div class="prototype-cell">
                        <span class="result success"
                          ><i class="status-dot" aria-hidden="true"></i>{{ row.values[8] }}</span
                        >
                      </div></template
                    ><template v-if="row.variant === 6"
                      ><div class="prototype-cell">
                        <span class="result success"
                          ><i class="status-dot" aria-hidden="true"></i>{{ row.values[8] }}</span
                        >
                      </div></template
                    ></template
                  ></el-table-column
                ><el-table-column label="操作" min-width="135"
                  ><template #default="{ row }"
                    ><template v-if="row.variant === 0"
                      ><div class="prototype-cell row-actions">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('详情', row.id, '')"
                          :aria-disabled="!page.isAvailable('详情')"
                          :title="page.actionTitle('详情')"
                        >
                          {{ row.values[9] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 1"
                      ><div class="prototype-cell row-actions">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('详情', row.id, '')"
                          :aria-disabled="!page.isAvailable('详情')"
                          :title="page.actionTitle('详情')"
                        >
                          {{ row.values[9] }}</button
                        ><button
                          type="button"
                          class="text-link"
                          @click="page.act('关联记录', row.id, '')"
                          :aria-disabled="!page.isAvailable('关联记录')"
                          :title="page.actionTitle('关联记录')"
                        >
                          {{ row.values[10] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 2"
                      ><div class="prototype-cell row-actions">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('详情', row.id, '')"
                          :aria-disabled="!page.isAvailable('详情')"
                          :title="page.actionTitle('详情')"
                        >
                          {{ row.values[9] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 3"
                      ><div class="prototype-cell row-actions">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('详情', row.id, '')"
                          :aria-disabled="!page.isAvailable('详情')"
                          :title="page.actionTitle('详情')"
                        >
                          {{ row.values[9] }}</button
                        ><button
                          type="button"
                          class="text-link"
                          @click="page.act('关联记录', row.id, '')"
                          :aria-disabled="!page.isAvailable('关联记录')"
                          :title="page.actionTitle('关联记录')"
                        >
                          {{ row.values[10] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 4"
                      ><div class="prototype-cell row-actions">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('详情', row.id, '')"
                          :aria-disabled="!page.isAvailable('详情')"
                          :title="page.actionTitle('详情')"
                        >
                          {{ row.values[9] }}</button
                        ><button
                          type="button"
                          class="text-link"
                          @click="page.act('关联记录', row.id, '')"
                          :aria-disabled="!page.isAvailable('关联记录')"
                          :title="page.actionTitle('关联记录')"
                        >
                          {{ row.values[10] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 5"
                      ><div class="prototype-cell row-actions">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('详情', row.id, '')"
                          :aria-disabled="!page.isAvailable('详情')"
                          :title="page.actionTitle('详情')"
                        >
                          {{ row.values[9] }}
                        </button>
                      </div></template
                    ><template v-if="row.variant === 6"
                      ><div class="prototype-cell row-actions">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('详情', row.id, '')"
                          :aria-disabled="!page.isAvailable('详情')"
                          :title="page.actionTitle('详情')"
                        >
                          {{ row.values[9] }}
                        </button>
                      </div></template
                    ></template
                  ></el-table-column
                ></el-table
              >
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
          </section>
          <div class="bottom-grid">
            <section class="trend-card card" aria-labelledby="trend-title">
              <div class="section-heading">
                <h2 id="trend-title">近 7 日日志趋势</h2>
                <div class="chart-legend">
                  <span><i class="legend-line login" aria-hidden="true"></i>登录审计</span
                  ><span><i class="legend-line operation" aria-hidden="true"></i>操作日志</span
                  ><span><i class="legend-line device" aria-hidden="true"></i>设备事件</span
                  ><span><i class="legend-line warning" aria-hidden="true"></i>异常告警</span>
                </div>
              </div>
              <div
                class="chart"
                aria-label="08-28 至 09-03 的登录审计、操作日志、设备事件和异常告警趋势，按参考图可见线条复现"
              >
                <span class="axis-title">日志数量</span>
                <div class="y-axis"><span>120</span><span>80</span><span>40</span><span>0</span></div>
                <div class="chart-plot">
                  <div class="grid-lines" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                  <svg
                    class="trend-lines"
                    preserveAspectRatio="none"
                    xmlns="http://www.w3.org/2000/svg"
                    width="835"
                    height="146"
                    viewBox="0 0 835 146"
                  >
                    <title>近 7 日日志趋势（按参考图点位）</title>
                    <g stroke="#169444" fill="#169444" stroke-width="2.2">
                      <polyline
                        points="32,89 158,74 286,80 413,91 544,87 670,100 797,102"
                        fill="none"
                        stroke-linejoin="round"
                      ></polyline>
                    </g>
                    <g stroke="#137bee" fill="#137bee" stroke-width="2.2">
                      <polyline
                        points="32,56 158,42 286,52 413,60 544,60 670,68 797,81"
                        fill="none"
                        stroke-linejoin="round"
                      ></polyline>
                    </g>
                    <g stroke="#f7ad17" fill="#f7ad17" stroke-width="2.2">
                      <polyline
                        points="32,115 158,110 286,116 413,117 544,112 670,122 797,121"
                        fill="none"
                        stroke-linejoin="round"
                      ></polyline>
                    </g>
                    <g stroke="#f65840" fill="#f65840" stroke-width="2.2">
                      <polyline
                        points="32,132 158,128 286,131 413,132 544,129 670,133 797,134"
                        fill="none"
                        stroke-linejoin="round"
                      ></polyline>
                    </g>
                  </svg>
                  <div class="chart-points" aria-hidden="true">
                    <i
                      class="chart-point"
                      style="left: 3.8323353293413174%; top: 60.95890410958904%; color: #169444"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 18.922155688622755%; top: 50.68493150684932%; color: #169444"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 34.25149700598802%; top: 54.794520547945204%; color: #169444"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 49.46107784431138%; top: 62.328767123287676%; color: #169444"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 65.1497005988024%; top: 59.589041095890416%; color: #169444"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 80.23952095808383%; top: 68.4931506849315%; color: #169444"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 95.44910179640719%; top: 69.86301369863014%; color: #169444"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 3.8323353293413174%; top: 38.35616438356164%; color: #137bee"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 18.922155688622755%; top: 28.767123287671232%; color: #137bee"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 34.25149700598802%; top: 35.61643835616438%; color: #137bee"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 49.46107784431138%; top: 41.0958904109589%; color: #137bee"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 65.1497005988024%; top: 41.0958904109589%; color: #137bee"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 80.23952095808383%; top: 46.57534246575342%; color: #137bee"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 95.44910179640719%; top: 55.47945205479452%; color: #137bee"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 3.8323353293413174%; top: 78.76712328767124%; color: #f7ad17"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 18.922155688622755%; top: 75.34246575342466%; color: #f7ad17"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 34.25149700598802%; top: 79.45205479452055%; color: #f7ad17"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 49.46107784431138%; top: 80.13698630136986%; color: #f7ad17"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 65.1497005988024%; top: 76.71232876712328%; color: #f7ad17"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 80.23952095808383%; top: 83.56164383561644%; color: #f7ad17"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 95.44910179640719%; top: 82.87671232876713%; color: #f7ad17"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 3.8323353293413174%; top: 90.41095890410958%; color: #f65840"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 18.922155688622755%; top: 87.67123287671232%; color: #f65840"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 34.25149700598802%; top: 89.72602739726028%; color: #f65840"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 49.46107784431138%; top: 90.41095890410958%; color: #f65840"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 65.1497005988024%; top: 88.35616438356165%; color: #f65840"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 80.23952095808383%; top: 91.0958904109589%; color: #f65840"
                    ></i
                    ><i
                      class="chart-point"
                      style="left: 95.44910179640719%; top: 91.78082191780823%; color: #f65840"
                    ></i>
                  </div>
                  <div class="x-axis">
                    <span style="left: 3.8323353293413174%">08-28</span
                    ><span style="left: 18.922155688622755%">08-29</span
                    ><span style="left: 34.25149700598802%">08-30</span
                    ><span style="left: 49.46107784431138%">08-31</span
                    ><span style="left: 65.1497005988024%">09-01</span
                    ><span style="left: 80.23952095808383%">09-02</span
                    ><span style="left: 95.44910179640719%">09-03</span>
                  </div>
                </div>
              </div>
            </section>
            <section class="risk-card card" aria-labelledby="risk-title">
              <div class="section-heading">
                <h2 id="risk-title">近期高风险操作</h2>
                <button
                  type="button"
                  class="text-link"
                  @click="page.act('查看全部', undefined, '近期高风险操作')"
                  :aria-disabled="!page.isAvailable('查看全部')"
                  :title="page.actionTitle('查看全部')"
                >
                  查看全部
                </button>
              </div>
              <div class="risk-scroll" tabindex="0" role="region" aria-label="近期高风险操作，可横向滚动">
                <table class="risk-table">
                  <colgroup>
                    <col style="width: 14%" />
                    <col style="width: 43%" />
                    <col style="width: 25%" />
                    <col style="width: 18%" />
                  </colgroup>
                  <tbody>
                    <tr>
                      <td>10:12</td>
                      <td>审核调度运营申请</td>
                      <td>系统管理员</td>
                      <td>
                        <span class="result success"><i class="status-dot" aria-hidden="true"></i>成功</span>
                      </td>
                    </tr>
                    <tr>
                      <td>昨日 16:28</td>
                      <td>修改 OP-0001 权限范围</td>
                      <td>系统管理员</td>
                      <td>
                        <span class="result success"><i class="status-dot" aria-hidden="true"></i>成功</span>
                      </td>
                    </tr>
                    <tr>
                      <td>昨日 15:42</td>
                      <td>人工中止 MIS-20260902-003</td>
                      <td>李运营</td>
                      <td>
                        <span class="result recorded"
                          ><i class="status-dot" aria-hidden="true"></i>已记录</span
                        >
                      </td>
                    </tr>
                    <tr>
                      <td>09-01 14:30</td>
                      <td>停用模拟设备 UAV-SIM-03</td>
                      <td>系统管理员</td>
                      <td>
                        <span class="result success"><i class="status-dot" aria-hidden="true"></i>成功</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>
          <section class="audit-notice" aria-labelledby="audit-title">
            <div class="audit-copy">
              <h2 id="audit-title">审计与留痕说明</h2>
              <p>
                系统日志用于记录账号登录、角色权限、设备状态、Mission
                执行、异常处置及系统配置变更。日志内容只读保存，普通管理员不能修改或永久删除。
              </p>
            </div>
            <ul>
              <li>
                <img src="/assets/74772136baf7c7ee.svg" alt="" /><span>关键操作记录操作人和来源 IP</span>
              </li>
              <li><img src="/assets/74772136baf7c7ee.svg" alt="" /><span>敏感权限变更标记为高风险</span></li>
              <li>
                <img src="/assets/74772136baf7c7ee.svg" alt="" /><span
                  >Mission 与 Agent 事件保留关联对象</span
                >
              </li>
            </ul>
          </section>
        </main>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
