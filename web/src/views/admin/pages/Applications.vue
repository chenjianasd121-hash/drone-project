<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('applications')
</script>
<template>
  <div class="prototype-page theme-1cf18e077b applications-page" data-page="applications">
    <div class="app-shell admin-page-frame">
      <div class="work-area admin-page-frame">
        <main class="admin-page-main">
          <div class="page-heading">
            <div>
              <h1>调度运营管理</h1>
              <p>管理调度运营账号、所属配送站、授权范围与注册申请。</p>
            </div>
            <div class="page-actions">
              <button
                type="button"
                class="button"
                @click="page.act('导出申请', undefined, '调度运营管理')"
                :aria-disabled="!page.isAvailable('导出申请')"
                :title="page.actionTitle('导出申请')"
              >
                导出申请</button
              ><button
                type="button"
                class="button primary"
                @click="page.act('新建运营账号', undefined, '调度运营管理')"
                :aria-disabled="!page.isAvailable('新建运营账号')"
                :title="page.actionTitle('新建运营账号')"
                :disabled="page.busy.value"
              >
                新建运营账号</button
              ><button
                type="button"
                class="button demo"
                @click="page.act('演示数据', undefined, '调度运营管理')"
                :aria-disabled="!page.isAvailable('演示数据')"
                :title="page.actionTitle('演示数据')"
              >
                演示数据
              </button>
            </div>
          </div>
          <section class="statistics" aria-label="账号统计">
            <article class="stat-card">
              <img src="/assets/3217c143593b5781.svg" class="" alt="" />
              <div>
                <h2>全部运营账号</h2>
                <strong>{{ page.stat(0) }}</strong>
                <p>平台已创建的运营账号</p>
              </div>
            </article>
            <article class="stat-card">
              <img src="/assets/9563512e3a2d5039.svg" class="" alt="" />
              <div>
                <h2>正常账号</h2>
                <strong>{{ page.stat(1) }}</strong>
                <p>当前可进入运营端</p>
              </div>
            </article>
            <article class="stat-card">
              <img src="/assets/6fb35e3cad928e81.svg" class="" alt="" />
              <div>
                <h2>待审核申请</h2>
                <strong>{{ page.stat(2) }}</strong>
                <p>等待管理员处理</p>
              </div>
            </article>
            <article class="stat-card">
              <img src="/assets/0a1dc426b34ad567.svg" class="" alt="" />
              <div>
                <h2>已停用</h2>
                <strong>{{ page.stat(3) }}</strong>
                <p>当前无法登录</p>
              </div>
            </article>
          </section>
          <section class="list-panel applications-panel">
            <nav class="tabs" aria-label="调度运营管理分类">
              <button type="button" class="button" @click="page.go('operators')">运营账号</button
              ><button
                type="button"
                class="button active"
                aria-current="page"
                @click="page.go('applications')"
              >
                注册申请 <span class="tab-count">2</span>
              </button>
            </nav>
            <form class="filters" @submit.prevent="page.query()">
              <label class="search-field"
                ><img src="/assets/cb6488ed1b666cef.svg" class="" alt="" /><PrototypeControl
                  aria-label="搜索申请人姓名、手机号或邀请码"
                  placeholder="搜索申请人姓名、手机号或邀请码"
                  v-model="page.form['f0']"
                  mode="search"
                  data-field="f0"
                  :disabled="false || page.busy.value"
                  class="prototype-input" /></label
              ><PrototypeControl
                class="button dropdown filter-0 prototype-select"
                v-model="page.form['f1']"
                mode="select"
                data-field="f1"
                :disabled="false || page.busy.value"
                aria-label="全部状态全部配送站全部邀请码状态开始日期 — 结束日期查询重置共 8 条申请"
                :options="['全部状态', '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']"
              /><PrototypeControl
                class="button dropdown filter-1 prototype-select"
                v-model="page.form['f2']"
                mode="select"
                data-field="f2"
                :disabled="false || page.busy.value"
                aria-label="全部状态全部配送站全部邀请码状态开始日期 — 结束日期查询重置共 8 条申请"
                :options="['全部配送站', '学校配送服务站', '乡村综合服务站']"
              /><PrototypeControl
                class="button dropdown filter-2 prototype-select"
                v-model="page.form['f3']"
                mode="select"
                data-field="f3"
                :disabled="false || page.busy.value"
                aria-label="全部状态全部配送站全部邀请码状态开始日期 — 结束日期查询重置共 8 条申请"
                :options="['全部邀请码状态', '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']"
              /><button
                type="button"
                class="button date-field"
                @click="page.act('开始日期 — 结束日期', undefined, '运营注册申请列表')"
                :aria-disabled="!page.isAvailable('开始日期 — 结束日期')"
                :title="page.actionTitle('开始日期 — 结束日期')"
              >
                <span>开始日期 — 结束日期</span
                ><img src="/assets/08146984ae234e29.svg" class="" alt="" /></button
              ><button
                type="button"
                class="button primary"
                @click="page.act('查询', undefined, '运营注册申请列表')"
                :aria-disabled="!page.isAvailable('查询')"
                :title="page.actionTitle('查询')"
                :disabled="page.busy.value"
              >
                查询</button
              ><button
                class="button"
                type="button"
                @click="page.act('重置', undefined, '运营注册申请列表')"
                :aria-disabled="!page.isAvailable('重置')"
                :title="page.actionTitle('重置')"
              >
                重置</button
              ><span class="filter-total">{{ page.countLabel('共 8 条申请') }}</span>
            </form>
            <div class="pending-banner">
              <img src="/assets/7c5f23d4ca8bbd0d.svg" class="" alt="" />
              <p>当前有 2 条调度运营注册申请等待审核，请及时核实申请人身份、所属配送站和授权范围。</p>
              <strong>待审核 2</strong>
            </div>
            <div class="list-heading"><h2>运营注册申请列表</h2></div>
            <div class="table-box">
              <div class="table-scroll" role="region" aria-label="运营注册申请列表，可横向滚动" tabindex="0">
                <el-table
                  class="data-table applications-table prototype-table"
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
                  ><el-table-column label="申请人" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <div class="identity">
                            <img src="/assets/acd060e2ee5e0fa3.svg" class="person-avatar" alt="" />
                            <div>
                              <strong>{{ row.values[0] }}</strong
                              ><span>{{ row.values[1] }}</span>
                            </div>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <div class="identity">
                            <img src="/assets/f6e0ec1fcc2c3954.svg" class="person-avatar" alt="" />
                            <div>
                              <strong>{{ row.values[0] }}</strong
                              ><span>{{ row.values[1] }}</span>
                            </div>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <div class="identity">
                            <img src="/assets/9aed9ab262be10db.svg" class="person-avatar" alt="" />
                            <div>
                              <strong>{{ row.values[0] }}</strong
                              ><span>{{ row.values[1] }}</span>
                            </div>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">
                          <div class="identity">
                            <img src="/assets/8b7e72fb2f67564a.svg" class="person-avatar" alt="" />
                            <div>
                              <strong>{{ row.values[0] }}</strong
                              ><span>{{ row.values[1] }}</span>
                            </div>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">
                          <div class="identity">
                            <img src="/assets/38ca0488698d52e4.svg" class="person-avatar" alt="" />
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
                  ><el-table-column label="申请配送站" min-width="85"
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
                  ><el-table-column label="邀请码" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <span class="invite-code">{{ row.values[4] }}</span
                          ><span class="tag green">{{ row.values[5] }}</span>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <span class="invite-code">{{ row.values[4] }}</span
                          ><span class="tag green">{{ row.values[5] }}</span>
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <span class="invite-code">{{ row.values[4] }}</span
                          ><span class="tag green">{{ row.values[5] }}</span>
                        </div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">
                          <span class="invite-code">{{ row.values[4] }}</span
                          ><span class="tag gray">{{ row.values[5] }}</span>
                        </div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">
                          <span class="invite-code">{{ row.values[4] }}</span
                          ><span class="tag red">{{ row.values[5] }}</span>
                        </div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="申请说明" min-width="180"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell description">{{ row.values[6] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell description">{{ row.values[6] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell description">{{ row.values[6] }}</div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell description">{{ row.values[6] }}</div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell description">{{ row.values[6] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="申请时间" min-width="140"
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
                      ></template
                    ></el-table-column
                  ><el-table-column label="审核状态" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <span class="tag amber">{{ row.values[8] }}</span>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <span class="tag amber">{{ row.values[8] }}</span>
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <span class="tag green">{{ row.values[8] }}</span>
                        </div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">
                          <span class="tag red">{{ row.values[8] }}</span>
                        </div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">
                          <span class="tag red">{{ row.values[8] }}</span>
                        </div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="审核人" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[9] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[9] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[9] }}</div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">{{ row.values[9] }}</div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">{{ row.values[9] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="操作" min-width="135"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <div class="row-actions">
                            <button
                              type="button"
                              class="button outline-orange"
                              @click="page.act('审核', row.id, '')"
                              :aria-disabled="!page.isAvailable('审核')"
                              :title="page.actionTitle('审核')"
                            >
                              {{ row.values[10] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('查看', row.id, '')"
                              :aria-disabled="!page.isAvailable('查看')"
                              :title="page.actionTitle('查看')"
                            >
                              {{ row.values[11] }}
                            </button>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <div class="row-actions">
                            <button
                              type="button"
                              class="button outline-orange"
                              @click="page.act('审核', row.id, '')"
                              :aria-disabled="!page.isAvailable('审核')"
                              :title="page.actionTitle('审核')"
                            >
                              {{ row.values[10] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('查看', row.id, '')"
                              :aria-disabled="!page.isAvailable('查看')"
                              :title="page.actionTitle('查看')"
                            >
                              {{ row.values[11] }}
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
                              {{ row.values[10] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('查看账号', row.id, '')"
                              :aria-disabled="!page.isAvailable('查看账号')"
                              :title="page.actionTitle('查看账号')"
                            >
                              {{ row.values[11] }}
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
                              {{ row.values[10] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('审核记录', row.id, '')"
                              :aria-disabled="!page.isAvailable('审核记录')"
                              :title="page.actionTitle('审核记录')"
                            >
                              {{ row.values[11] }}
                            </button>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">
                          <div class="row-actions">
                            <button
                              type="button"
                              class="button text-button"
                              @click="page.act('查看', row.id, '')"
                              :aria-disabled="!page.isAvailable('查看')"
                              :title="page.actionTitle('查看')"
                            >
                              {{ row.values[10] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('审核记录', row.id, '')"
                              :aria-disabled="!page.isAvailable('审核记录')"
                              :title="page.actionTitle('审核记录')"
                            >
                              {{ row.values[11] }}
                            </button>
                          </div>
                        </div></template
                      ></template
                    ></el-table-column
                  ></el-table
                >
              </div>
              <div class="selection">
                <span
                  >已选择 <b class="selected-count">{{ page.selected.value.length }}</b> 项</span
                >
              </div>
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
          <aside class="note">
            <img src="/assets/d0541702a72b817f.svg" class="" alt="" />
            <p>
              运营注册申请必须核对申请人身份、所属配送站及邀请码。审核通过后，仍需由管理员配置具体运营权限，申请人不能自动获得系统管理权限。
            </p>
          </aside>
        </main>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
