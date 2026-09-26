<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('operators')
</script>
<template>
  <div class="prototype-page theme-1cf18e077b management-page" data-page="operators">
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
                @click="page.act('导出账号', undefined, '调度运营管理')"
                :aria-disabled="!page.isAvailable('导出账号')"
                :title="page.actionTitle('导出账号')"
              >
                导出账号</button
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
          <section class="list-panel accounts-panel">
            <nav class="tabs" aria-label="调度运营管理分类">
              <button type="button" class="button active" aria-current="page" @click="page.go('operators')">
                运营账号</button
              ><button type="button" class="button" @click="page.go('applications')">
                注册申请 <span class="tab-count">2</span>
              </button>
            </nav>
            <form class="filters" @submit.prevent="page.query()">
              <label class="search-field"
                ><img src="/assets/cb6488ed1b666cef.svg" class="" alt="" /><PrototypeControl
                  aria-label="搜索姓名、运营账号或手机号"
                  placeholder="搜索姓名、运营账号或手机号"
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
                aria-label="全部配送站全部状态全部权限查询重置共 6 个运营账号"
                :options="['全部配送站', '学校配送服务站', '乡村综合服务站']"
              /><PrototypeControl
                class="button dropdown filter-1 prototype-select"
                v-model="page.form['f2']"
                mode="select"
                data-field="f2"
                :disabled="false || page.busy.value"
                aria-label="全部配送站全部状态全部权限查询重置共 6 个运营账号"
                :options="['全部状态', '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']"
              /><PrototypeControl
                class="button dropdown filter-2 prototype-select"
                v-model="page.form['f3']"
                mode="select"
                data-field="f3"
                :disabled="false || page.busy.value"
                aria-label="全部配送站全部状态全部权限查询重置共 6 个运营账号"
                :options="['全部权限', '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']"
              /><button
                type="button"
                class="button primary"
                @click="page.act('查询', undefined, '运营账号列表')"
                :aria-disabled="!page.isAvailable('查询')"
                :title="page.actionTitle('查询')"
                :disabled="page.busy.value"
              >
                查询</button
              ><button
                class="button"
                type="button"
                @click="page.act('重置', undefined, '运营账号列表')"
                :aria-disabled="!page.isAvailable('重置')"
                :title="page.actionTitle('重置')"
              >
                重置</button
              ><span class="filter-total">{{ page.countLabel('共 6 个运营账号') }}</span>
            </form>
            <div class="list-heading">
              <h2>运营账号列表</h2>
              <div class="pending-inline">
                <span>当前有 2 条调度运营注册申请等待审核。</span
                ><button
                  type="button"
                  class="button text-button"
                  @click="page.act('前往审核', undefined, '运营账号列表')"
                  :aria-disabled="!page.isAvailable('前往审核')"
                  :title="page.actionTitle('前往审核')"
                >
                  前往审核
                </button>
              </div>
            </div>
            <div class="table-box">
              <div class="table-scroll" role="region" aria-label="运营账号列表，可横向滚动" tabindex="0">
                <el-table
                  class="data-table accounts-table prototype-table"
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
                  ><el-table-column label="运营人员" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <div class="identity">
                            <img src="/assets/c6ff161ff8c778af.svg" class="person-avatar" alt="" />
                            <div>
                              <strong>{{ row.values[0] }}</strong
                              ><span>{{ row.values[1] }}</span>
                            </div>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <div class="identity">
                            <img src="/assets/8d92c051b800a994.svg" class="person-avatar" alt="" />
                            <div>
                              <strong>{{ row.values[0] }}</strong
                              ><span>{{ row.values[1] }}</span>
                            </div>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <div class="identity">
                            <img src="/assets/a4a7d5d1736fe126.svg" class="person-avatar" alt="" />
                            <div>
                              <strong>{{ row.values[0] }}</strong
                              ><span>{{ row.values[1] }}</span>
                            </div>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">
                          <div class="identity">
                            <img src="/assets/89a0125fe7ca4390.svg" class="person-avatar" alt="" />
                            <div>
                              <strong>{{ row.values[0] }}</strong
                              ><span>{{ row.values[1] }}</span>
                            </div>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">
                          <div class="identity">
                            <img src="/assets/563786411c7f1841.svg" class="person-avatar" alt="" />
                            <div>
                              <strong>{{ row.values[0] }}</strong
                              ><span>{{ row.values[1] }}</span>
                            </div>
                          </div>
                        </div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="运营账号" min-width="85"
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
                  ><el-table-column label="手机号" min-width="125"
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
                  ><el-table-column label="权限范围" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <div class="permission-tags">
                            <span class="tag blue">{{ row.values[5] }}</span
                            ><span class="tag green">{{ row.values[6] }}</span
                            ><span class="tag amber">{{ row.values[7] }}</span>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <div class="permission-tags">
                            <span class="tag blue">{{ row.values[5] }}</span
                            ><span class="tag green">{{ row.values[6] }}</span>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <div class="permission-tags">
                            <span class="tag green">{{ row.values[5] }}</span
                            ><span class="tag amber">{{ row.values[6] }}</span>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">
                          <div class="permission-tags">
                            <span class="tag blue">{{ row.values[5] }}</span>
                          </div>
                        </div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">
                          <div class="permission-tags">
                            <span class="tag blue">{{ row.values[5] }}</span
                            ><span class="tag green">{{ row.values[6] }}</span>
                          </div>
                        </div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="账号状态" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <span class="tag green">{{ row.values[8] }}</span>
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
                          <span class="tag red">{{ row.values[6] }}</span>
                        </div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">
                          <span class="tag green">{{ row.values[7] }}</span>
                        </div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="最近登录" min-width="140"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[9] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[8] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[8] }}</div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">{{ row.values[7] }}</div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">{{ row.values[8] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="创建时间" min-width="140"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[10] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[9] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[9] }}</div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">{{ row.values[8] }}</div></template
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
                              class="button text-button"
                              @click="page.act('查看', row.id, '')"
                              :aria-disabled="!page.isAvailable('查看')"
                              :title="page.actionTitle('查看')"
                            >
                              {{ row.values[11] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('编辑', row.id, '')"
                              :aria-disabled="!page.isAvailable('编辑')"
                              :title="page.actionTitle('编辑')"
                            >
                              {{ row.values[12] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('权限设置', row.id, '')"
                              :aria-disabled="!page.isAvailable('权限设置')"
                              :title="page.actionTitle('权限设置')"
                            >
                              {{ row.values[13] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('更多', row.id, '')"
                              :aria-disabled="!page.isAvailable('更多')"
                              :title="page.actionTitle('更多')"
                            >
                              {{ row.values[14] }}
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
                              {{ row.values[10] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('编辑', row.id, '')"
                              :aria-disabled="!page.isAvailable('编辑')"
                              :title="page.actionTitle('编辑')"
                            >
                              {{ row.values[11] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('权限设置', row.id, '')"
                              :aria-disabled="!page.isAvailable('权限设置')"
                              :title="page.actionTitle('权限设置')"
                            >
                              {{ row.values[12] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('更多', row.id, '')"
                              :aria-disabled="!page.isAvailable('更多')"
                              :title="page.actionTitle('更多')"
                            >
                              {{ row.values[13] }}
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
                              @click="page.act('解除锁定', row.id, '')"
                              :aria-disabled="!page.isAvailable('解除锁定')"
                              :title="page.actionTitle('解除锁定')"
                            >
                              {{ row.values[11] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('更多', row.id, '')"
                              :aria-disabled="!page.isAvailable('更多')"
                              :title="page.actionTitle('更多')"
                            >
                              {{ row.values[12] }}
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
                              {{ row.values[9] }}</button
                            ><button
                              type="button"
                              class="button text-button green"
                              @click="page.act('启用', row.id, '')"
                              :aria-disabled="!page.isAvailable('启用')"
                              :title="page.actionTitle('启用')"
                            >
                              {{ row.values[10] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('更多', row.id, '')"
                              :aria-disabled="!page.isAvailable('更多')"
                              :title="page.actionTitle('更多')"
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
                              @click="page.act('编辑', row.id, '')"
                              :aria-disabled="!page.isAvailable('编辑')"
                              :title="page.actionTitle('编辑')"
                            >
                              {{ row.values[11] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('权限设置', row.id, '')"
                              :aria-disabled="!page.isAvailable('权限设置')"
                              :title="page.actionTitle('权限设置')"
                            >
                              {{ row.values[12] }}</button
                            ><button
                              type="button"
                              class="button text-button"
                              @click="page.act('更多', row.id, '')"
                              :aria-disabled="!page.isAvailable('更多')"
                              :title="page.actionTitle('更多')"
                            >
                              {{ row.values[13] }}
                            </button>
                          </div>
                        </div></template
                      ></template
                    ></el-table-column
                  ></el-table
                >
              </div>
              <div class="selection">
                <el-checkbox
                  :model-value="page.allSelected.value"
                  :indeterminate="page.someSelected.value"
                  @change="page.selectAll()"
                  aria-label="选择当前页全部记录"
                /><span
                  >已选择 <b class="selected-count">{{ page.selected.value.length }}</b> 项</span
                ><button
                  type="button"
                  class="button"
                  @click="page.act('批量启用', undefined, '运营账号列表')"
                  :aria-disabled="!page.isAvailable('批量启用')"
                  :title="page.actionTitle('批量启用')"
                >
                  批量启用</button
                ><button
                  type="button"
                  class="button"
                  @click="page.act('批量停用', undefined, '运营账号列表')"
                  :aria-disabled="!page.isAvailable('批量停用')"
                  :title="page.actionTitle('批量停用')"
                >
                  批量停用
                </button>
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
              调度运营人员仅能访问所属配送站及授权范围内的订单、Mission、任务监控和异常处置功能。所有账号及权限变更均会记录至系统日志。
            </p>
          </aside>
        </main>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
