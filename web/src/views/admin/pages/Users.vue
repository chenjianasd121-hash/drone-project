<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('users')
</script>
<template>
  <div class="prototype-page theme-a73a3f90e6 base" data-page="users">
    <div class="workspace admin-page-frame">
      <main class="admin-page-main">
        <section class="page-heading">
          <div>
            <h1>普通用户管理</h1>
            <p>查看和管理平台注册用户、账号状态及其配送服务使用情况。</p>
          </div>
          <div class="heading-actions">
            <button
              type="button"
              class="button"
              @click="page.act('导出用户', undefined, '普通用户管理')"
              :aria-disabled="!page.isAvailable('导出用户')"
              :title="page.actionTitle('导出用户')"
            >
              导出用户</button
            ><button
              type="button"
              class="button primary"
              @click="page.act('新建用户', undefined, '普通用户管理')"
              :aria-disabled="!page.isAvailable('新建用户')"
              :title="page.actionTitle('新建用户')"
              :disabled="page.busy.value"
            >
              新建用户</button
            ><button
              type="button"
              class="button demo"
              @click="page.act('演示数据', undefined, '普通用户管理')"
              :aria-disabled="!page.isAvailable('演示数据')"
              :title="page.actionTitle('演示数据')"
            >
              演示数据
            </button>
          </div>
        </section>
        <section class="stats" aria-label="普通用户统计">
          <article class="stat-card">
            <span class="stat-symbol blue"
              ><img src="/assets/f40e6c75dd832ddf.svg" alt="" aria-hidden="true" class="icon"
            /></span>
            <div>
              <h2>全部用户</h2>
              <strong>{{ page.stat(0) }}</strong>
              <p>平台已注册普通用户</p>
            </div>
          </article>
          <article class="stat-card">
            <span class="stat-symbol green"
              ><img src="/assets/755dc29fe066e8ba.svg" alt="" aria-hidden="true" class="icon"
            /></span>
            <div>
              <h2>正常账号</h2>
              <strong>{{ page.stat(1) }}</strong>
              <p>当前可正常登录</p>
            </div>
          </article>
          <article class="stat-card">
            <span class="stat-symbol orange"
              ><img src="/assets/a72ddbc98287783c.svg" alt="" aria-hidden="true" class="icon"
            /></span>
            <div>
              <h2>今日新增</h2>
              <strong>{{ page.stat(2) }}</strong>
              <p>较昨日增加 1</p>
            </div>
          </article>
          <article class="stat-card">
            <span class="stat-symbol red"
              ><img src="/assets/559900bc0bed7662.svg" alt="" aria-hidden="true" class="icon"
            /></span>
            <div>
              <h2>已停用</h2>
              <strong>{{ page.stat(3) }}</strong>
              <p>当前无法登录</p>
            </div>
          </article>
        </section>
        <form class="filters" id="filter-form" @submit.prevent="page.query()">
          <div class="search-field">
            <img src="/assets/cb6488ed1b666cef.svg" alt="" aria-hidden="true" class="icon" /><PrototypeControl
              aria-label="搜索姓名、手机号或用户编号"
              placeholder="搜索姓名、手机号或用户编号"
              v-model="page.form['f0']"
              mode="text"
              data-field="f0"
              :disabled="false || page.busy.value"
              class="prototype-input"
            />
          </div>
          <div class="select-field">
            <PrototypeControl
              aria-label="账号状态"
              v-model="page.form['f1']"
              mode="select"
              data-field="f1"
              :disabled="true || page.busy.value"
              class="prototype-select"
              :options="['全部状态', '正常', '密码已锁定', '已停用']"
            /><img src="/assets/3e3dd2583ae9113e.svg" alt="" aria-hidden="true" class="icon" />
          </div>
          <div class="date-field">
            <PrototypeControl
              aria-label="日期范围"
              placeholder="开始日期 — 结束日期"
              v-model="page.form['f2']"
              mode="text"
              data-field="f2"
              :disabled="false || page.busy.value"
              class="prototype-input"
            /><img src="/assets/4aabc4a722473cf2.svg" alt="" aria-hidden="true" class="icon" />
          </div>
          <div class="select-field">
            <PrototypeControl
              aria-label="收货节点"
              v-model="page.form['f3']"
              mode="select"
              data-field="f3"
              :disabled="false || page.busy.value"
              class="prototype-select"
              :options="['全部收货节点', 'NODE-001', 'NODE-002', 'NODE-003']"
            /><img src="/assets/3e3dd2583ae9113e.svg" alt="" aria-hidden="true" class="icon" />
          </div>
          <button
            type="button"
            class="button primary"
            @click="page.act('查询', undefined, '普通用户管理')"
            :aria-disabled="!page.isAvailable('查询')"
            :title="page.actionTitle('查询')"
            :disabled="page.busy.value"
          >
            查询</button
          ><button
            type="button"
            class="button"
            data-reset-filters=""
            @click="page.act('重置', undefined, '普通用户管理')"
            :aria-disabled="!page.isAvailable('重置')"
            :title="page.actionTitle('重置')"
          >
            重置</button
          ><span class="total-users">{{ page.countLabel('共 30 名普通用户') }}</span>
        </form>
        <section class="user-list panel" aria-labelledby="list-heading">
          <div class="list-heading">
            <h2 id="list-heading">用户列表</h2>
            <span>最近更新：<time>2026-09-03 10:28:36</time></span>
          </div>
          <div class="table-scroll" tabindex="0" role="region" aria-label="普通用户列表，窄屏可横向滚动">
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
                    ><div class="prototype-cell check-cell">
                      <el-checkbox
                        :model-value="page.selected.value.includes(row.id)"
                        @change="page.select(row.id)"
                        aria-label="选择当前记录"
                      /></div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell check-cell">
                      <el-checkbox
                        :model-value="page.selected.value.includes(row.id)"
                        @change="page.select(row.id)"
                        aria-label="选择当前记录"
                      /></div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell check-cell">
                      <el-checkbox
                        :model-value="page.selected.value.includes(row.id)"
                        @change="page.select(row.id)"
                        aria-label="选择当前记录"
                      /></div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell check-cell">
                      <el-checkbox
                        :model-value="page.selected.value.includes(row.id)"
                        @change="page.select(row.id)"
                        aria-label="选择当前记录"
                      /></div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell check-cell">
                      <el-checkbox
                        :model-value="page.selected.value.includes(row.id)"
                        @change="page.select(row.id)"
                        aria-label="选择当前记录"
                      /></div></template></template></el-table-column
              ><el-table-column label="用户信息" min-width="180"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <div class="user-identity">
                        <img src="/assets/3e27dd135d364779.svg" alt="" class="user-avatar" />
                        <div>
                          <strong>{{ row.values[0] }}</strong
                          ><span>{{ row.values[1] }}</span>
                        </div>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <div class="user-identity">
                        <img src="/assets/73228386db96756c.svg" alt="" class="user-avatar" />
                        <div>
                          <strong>{{ row.values[0] }}</strong
                          ><span>{{ row.values[1] }}</span>
                        </div>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <div class="user-identity">
                        <img src="/assets/091448958b579062.svg" alt="" class="user-avatar" />
                        <div>
                          <strong>{{ row.values[0] }}</strong
                          ><span>{{ row.values[1] }}</span>
                        </div>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <div class="user-identity">
                        <img src="/assets/1856778f4c3ce665.svg" alt="" class="user-avatar" />
                        <div>
                          <strong>{{ row.values[0] }}</strong
                          ><span>{{ row.values[1] }}</span>
                        </div>
                      </div>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <div class="user-identity">
                        <img src="/assets/037a4e8c16347ece.svg" alt="" class="user-avatar" />
                        <div>
                          <strong>{{ row.values[0] }}</strong
                          ><span>{{ row.values[1] }}</span>
                        </div>
                      </div>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="手机号" min-width="125"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">{{ row.values[2] }}</div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">{{ row.values[2] }}</div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">{{ row.values[2] }}</div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">{{ row.values[2] }}</div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">{{ row.values[2] }}</div></template
                  ></template
                ></el-table-column
              ><el-table-column label="常用收货节点" min-width="85"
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
                  ></template
                ></el-table-column
              ><el-table-column label="订单数量" min-width="85"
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
              ><el-table-column label="进行中订单" min-width="85"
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
              ><el-table-column label="账号状态" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <span class="tag normal">{{ row.values[6] }}</span>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <span class="tag normal">{{ row.values[6] }}</span>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <span class="tag locked">{{ row.values[6] }}</span>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <span class="tag disabled">{{ row.values[6] }}</span>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <span class="tag normal">{{ row.values[6] }}</span>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="最近登录" min-width="140"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <time>{{ row.values[7] }}</time>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <time>{{ row.values[7] }}</time>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <time>{{ row.values[7] }}</time>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <time>{{ row.values[7] }}</time>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <time>{{ row.values[7] }}</time>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="注册时间" min-width="140"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <time>{{ row.values[8] }}</time>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <time>{{ row.values[8] }}</time>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <time>{{ row.values[8] }}</time>
                    </div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <time>{{ row.values[8] }}</time>
                    </div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <time>{{ row.values[8] }}</time>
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
                          class="text-link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[9] }}</button
                        ><button
                          type="button"
                          class="text-link"
                          @click="page.act('编辑', row.id, '')"
                          :aria-disabled="!page.isAvailable('编辑')"
                          :title="page.actionTitle('编辑')"
                        >
                          {{ row.values[10] }}</button
                        ><button
                          type="button"
                          class="more-button"
                          @click="page.act('更多', row.id, '')"
                          :aria-disabled="!page.isAvailable('更多')"
                          :title="page.actionTitle('更多')"
                        >
                          <img src="/assets/7c4399381dc18c63.svg" alt="" aria-hidden="true" class="icon" />
                        </button>
                      </div></div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <div class="row-actions">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[9] }}</button
                        ><button
                          type="button"
                          class="text-link"
                          @click="page.act('编辑', row.id, '')"
                          :aria-disabled="!page.isAvailable('编辑')"
                          :title="page.actionTitle('编辑')"
                        >
                          {{ row.values[10] }}</button
                        ><button
                          type="button"
                          class="more-button"
                          @click="page.act('更多', row.id, '')"
                          :aria-disabled="!page.isAvailable('更多')"
                          :title="page.actionTitle('更多')"
                        >
                          <img src="/assets/7c4399381dc18c63.svg" alt="" aria-hidden="true" class="icon" />
                        </button>
                      </div></div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <div class="row-actions">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[9] }}</button
                        ><button
                          type="button"
                          class="text-link"
                          @click="page.act('编辑', row.id, '')"
                          :aria-disabled="!page.isAvailable('编辑')"
                          :title="page.actionTitle('编辑')"
                        >
                          {{ row.values[10] }}</button
                        ><button
                          type="button"
                          class="more-button"
                          @click="page.act('更多', row.id, '')"
                          :aria-disabled="!page.isAvailable('更多')"
                          :title="page.actionTitle('更多')"
                        >
                          <img src="/assets/7c4399381dc18c63.svg" alt="" aria-hidden="true" class="icon" />
                        </button>
                      </div></div></template
                  ><template v-if="row.variant === 3"
                    ><div class="prototype-cell">
                      <div class="row-actions">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[9] }}</button
                        ><button
                          type="button"
                          class="text-link"
                          @click="page.act('编辑', row.id, '')"
                          :aria-disabled="!page.isAvailable('编辑')"
                          :title="page.actionTitle('编辑')"
                        >
                          {{ row.values[10] }}</button
                        ><button
                          type="button"
                          class="more-button"
                          @click="page.act('更多', row.id, '')"
                          :aria-disabled="!page.isAvailable('更多')"
                          :title="page.actionTitle('更多')"
                        >
                          <img src="/assets/7c4399381dc18c63.svg" alt="" aria-hidden="true" class="icon" />
                        </button>
                      </div></div></template
                  ><template v-if="row.variant === 4"
                    ><div class="prototype-cell">
                      <div class="row-actions">
                        <button
                          type="button"
                          class="text-link"
                          @click="page.act('查看', row.id, '')"
                          :aria-disabled="!page.isAvailable('查看')"
                          :title="page.actionTitle('查看')"
                        >
                          {{ row.values[9] }}</button
                        ><button
                          type="button"
                          class="text-link"
                          @click="page.act('编辑', row.id, '')"
                          :aria-disabled="!page.isAvailable('编辑')"
                          :title="page.actionTitle('编辑')"
                        >
                          {{ row.values[10] }}</button
                        ><button
                          type="button"
                          class="more-button"
                          @click="page.act('更多', row.id, '')"
                          :aria-disabled="!page.isAvailable('更多')"
                          :title="page.actionTitle('更多')"
                        >
                          <img src="/assets/7c4399381dc18c63.svg" alt="" aria-hidden="true" class="icon" />
                        </button>
                      </div></div></template></template></el-table-column
            ></el-table>
            <div class="bulk-actions">
              <el-checkbox
                :model-value="page.allSelected.value"
                :indeterminate="page.someSelected.value"
                @change="page.selectAll()"
                aria-label="选择当前页全部记录"
              /><span
                >已选择 <b id="selected-count">{{ page.selected.value.length }}</b> 项</span
              ><button
                type="button"
                class="button"
                @click="page.act('批量启用', undefined, '用户列表')"
                :aria-disabled="!page.isAvailable('批量启用')"
                :title="page.actionTitle('批量启用')"
              >
                批量启用</button
              ><button
                type="button"
                class="button"
                @click="page.act('批量停用', undefined, '用户列表')"
                :aria-disabled="!page.isAvailable('批量停用')"
                :title="page.actionTitle('批量停用')"
              >
                批量停用
              </button>
            </div>
          </div>
          <footer class="table-footer">
            <span>{{ page.countLabel('共 30 条记录') }}</span
            ><el-pagination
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
          </footer>
        </section>
        <aside class="page-notice">
          <img src="/assets/7d000ef9e7ff1be5.svg" alt="" aria-hidden="true" class="icon" />
          <p>普通用户账号停用后将无法登录或创建新订单，但历史订单、配送事件和审计记录仍会保留。</p>
        </aside>
      </main>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
