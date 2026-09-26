<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('roles')
</script>
<template>
  <div class="prototype-page theme-18ec11f4a8" data-page="roles">
    <div class="main-shell admin-page-frame">
      <main class="workspace admin-page-main">
        <section class="page-heading" aria-labelledby="page-title">
          <div>
            <h1 id="page-title">角色权限管理</h1>
            <p>查看平台固定角色、功能访问范围和敏感操作限制；第一版不开放动态授权。</p>
          </div>
          <div class="page-actions">
            <button
              type="button"
              class="appearance-only button"
              @click="page.act('导出权限配置', undefined, '角色权限管理')"
              :aria-disabled="!page.isAvailable('导出权限配置')"
              :title="page.actionTitle('导出权限配置')"
            >
              导出权限配置</button
            ><button
              type="button"
              class="appearance-only button primary"
              aria-disabled="true"
              title="第一版固定 USER / OPERATOR / ADMIN，不开放自定义角色"
              disabled
            >
              固定角色（只读）</button
            ><button
              type="button"
              class="appearance-only button demo"
              @click="page.act('演示数据', undefined, '角色权限管理')"
              :aria-disabled="!page.isAvailable('演示数据')"
              :title="page.actionTitle('演示数据')"
            >
              演示数据
            </button>
          </div>
        </section>
        <section class="stats" aria-label="角色权限概况">
          <article class="stat-card">
            <span class="stat-symbol admin"><img src="/assets/d6572ebbcd966455.svg" class="" alt="" /></span>
            <div>
              <h2>系统角色</h2>
              <p class="stat-value">3</p>
              <p class="stat-note">系统预置角色</p>
            </div>
          </article>
          <article class="stat-card">
            <span class="stat-symbol operator"
              ><img src="/assets/a69911428dcbd050.svg" class="" alt=""
            /></span>
            <div>
              <h2>自定义角色</h2>
              <p class="stat-value">0</p>
              <p class="stat-note">第一版不开放</p>
            </div>
          </article>
          <article class="stat-card">
            <span class="stat-symbol assigned"
              ><img src="/assets/d00837102513a74b.svg" class="" alt=""
            /></span>
            <div>
              <h2>已分配账号</h2>
              <p class="stat-value">—</p>
              <p class="stat-note">请在账号管理中查看</p>
            </div>
          </article>
          <article class="stat-card">
            <span class="stat-symbol review"><img src="/assets/80f1bf66c2672eb6.svg" class="" alt="" /></span>
            <div>
              <h2>待复核权限</h2>
              <p class="stat-value">0</p>
              <p class="stat-note">固定权限无需复核</p>
            </div>
          </article>
        </section>
        <div class="management-layout">
          <section class="panel role-list-panel" aria-labelledby="role-list-title">
            <div class="role-list-heading">
              <h2 id="role-list-title">角色列表</h2>
              <span>共 3 个固定角色</span>
            </div>
            <div class="role-search">
              <img src="/assets/cb6488ed1b666cef.svg" class="" alt="" /><PrototypeControl
                aria-label="搜索角色名称"
                placeholder="搜索角色名称"
                v-model="page.form['f0']"
                mode="search"
                data-field="f0"
                :disabled="true || page.busy.value"
                class="prototype-input"
              />
            </div>
            <ul class="role-list">
              <li class="role-card">
                <span class="role-symbol admin"
                  ><img src="/assets/d6572ebbcd966455.svg" class="" alt=""
                /></span>
                <div class="role-content">
                  <div class="role-name-row">
                    <h3>系统管理员</h3>
                    <span class="tag system">系统角色</span>
                  </div>
                  <p class="role-code admin">ADMIN</p>
                  <p class="role-count">账号管理中查看</p>
                  <p class="role-description">负责系统配置、账号、设备、站点与审计管理。</p>
                </div>
                <img src="/assets/7f07d0433e46ea1f.svg" class="role-lock" alt="系统角色锁定" />
              </li>
              <li class="role-card selected">
                <span class="role-symbol operator"
                  ><img src="/assets/a69911428dcbd050.svg" class="" alt=""
                /></span>
                <div class="role-content">
                  <div class="role-name-row">
                    <h3>调度运营</h3>
                    <span class="tag system">系统角色</span>
                  </div>
                  <p class="role-code operator">OPERATOR</p>
                  <p class="role-count">账号管理中查看</p>
                  <p class="role-description">负责所属站点的订单调度、任务监控与异常处置。</p>
                </div>
                <img src="/assets/7f07d0433e46ea1f.svg" class="role-lock" alt="系统角色锁定" />
              </li>
              <li class="role-card">
                <span class="role-symbol user"
                  ><img src="/assets/5fe2416948da3935.svg" class="" alt=""
                /></span>
                <div class="role-content">
                  <div class="role-name-row">
                    <h3>普通用户</h3>
                    <span class="tag system">系统角色</span>
                  </div>
                  <p class="role-code user">USER</p>
                  <p class="role-count">账号管理中查看</p>
                  <p class="role-description">创建个人配送订单并查看本人配送进度。</p>
                </div>
                <img src="/assets/7f07d0433e46ea1f.svg" class="role-lock" alt="系统角色锁定" />
              </li>
            </ul>
          </section>
          <div class="selected-role">
            <section class="panel role-detail" aria-labelledby="selected-role-title">
              <div class="role-detail-top">
                <div class="selected-role-title">
                  <h2 id="selected-role-title">调度运营</h2>
                  <span class="selected-code">OPERATOR</span><span class="tag system">系统角色</span
                  ><span class="tag enabled">已启用</span>
                </div>
                <div class="role-actions">
                  <button
                    type="button"
                    class="appearance-only button"
                    @click="page.act('查看分配账号', undefined, '调度运营')"
                    :aria-disabled="!page.isAvailable('查看分配账号')"
                    :title="page.actionTitle('查看分配账号')"
                  >
                    查看分配账号</button
                  ><button
                    type="button"
                    class="appearance-only button outline-orange"
                    @click="page.act('编辑权限', undefined, '调度运营')"
                    :aria-disabled="!page.isAvailable('编辑权限')"
                    :title="page.actionTitle('编辑权限')"
                  >
                    编辑权限
                  </button>
                </div>
              </div>
              <p class="role-summary">
                负责所属配送站的订单调度、Mission 创建、任务监控与异常处置，仅能访问授权站点的数据。
              </p>
              <div class="role-metadata">
                <p>
                  <span>角色名称：调度运营</span><span>角色编码： OPERATOR</span
                  ><span>角色类型：系统角色</span><span>已分配账号：请在账号管理中查看</span
                  ><span>数据范围： 所属配送站</span>
                </p>
                <p><span>最近修改： 2026-09-02 16:28</span><span>修改人： 系统管理员</span></p>
              </div>
            </section>
            <div class="permission-layout">
              <section class="panel permission-panel" aria-labelledby="permissions-title">
                <div class="permission-heading">
                  <h2 id="permissions-title">功能权限</h2>
                  <p>勾选表示该角色拥有对应功能权限，锁定项不可由普通管理员修改。</p>
                </div>
                <div class="table-scroll" tabindex="0" aria-label="功能权限表格，可横向滚动">
                  <el-table
                    class="permission-table prototype-table"
                    :data="page.tables.value[0] || []"
                    row-key="id"
                    empty-text="暂无符合条件的记录"
                    :row-class-name="page.rowClass"
                    ><el-table-column label="功能模块" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">{{ row.values[0] }}</div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">{{ row.values[0] }}</div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">{{ row.values[0] }}</div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">{{ row.values[0] }}</div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">{{ row.values[0] }}</div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">{{ row.values[0] }}</div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">{{ row.values[0] }}</div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">{{ row.values[0] }}</div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">{{ row.values[0] }}</div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">{{ row.values[0] }}</div></template
                        ><template v-if="row.variant === 10"
                          ><div class="prototype-cell">{{ row.values[0] }}</div></template
                        ><template v-if="row.variant === 11"
                          ><div class="prototype-cell">{{ row.values[0] }}</div></template
                        ></template
                      ></el-table-column
                    ><el-table-column label="查看" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /></div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /></div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /></div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /></div></template
                        ><template v-if="row.variant === 10"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/83917a7422b82cf1.svg"
                              class="permission-icon limited-icon"
                              alt="受数据范围限制的查看权限"
                            /><small>{{ row.values[1] }}<br />{{ row.values[2] }}</small>
                          </div></template
                        ><template v-if="row.variant === 11"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template></template></el-table-column
                    ><el-table-column label="新建" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /><small>{{ row.values[1] }}</small>
                          </div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 10"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[3] }}</span>
                          </div></template
                        ><template v-if="row.variant === 11"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template></template></el-table-column
                    ><el-table-column label="编辑" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[2] }}</span>
                          </div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[2] }}</span>
                          </div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[2] }}</span>
                          </div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 10"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[4] }}</span>
                          </div></template
                        ><template v-if="row.variant === 11"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template></template></el-table-column
                    ><el-table-column label="执行" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /></div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[3] }}</span>
                          </div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/ca6e39055209f9d3.svg"
                              class="permission-icon"
                              alt="已授予"
                            /><small>{{ row.values[3] }}</small>
                          </div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 10"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[5] }}</span>
                          </div></template
                        ><template v-if="row.variant === 11"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template></template></el-table-column
                    ><el-table-column label="审核" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[3] }}</span>
                          </div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[4] }}</span>
                          </div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[4] }}</span>
                          </div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 10"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[6] }}</span>
                          </div></template
                        ><template v-if="row.variant === 11"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template></template></el-table-column
                    ><el-table-column label="管理" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[4] }}</span>
                          </div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[5] }}</span>
                          </div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[5] }}</span>
                          </div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template
                        ><template v-if="row.variant === 10"
                          ><div class="prototype-cell">
                            <span class="permission-dash" aria-label="未授予">{{ row.values[7] }}</span>
                          </div></template
                        ><template v-if="row.variant === 11"
                          ><div class="prototype-cell">
                            <img
                              src="/assets/7f07d0433e46ea1f.svg"
                              class="permission-icon"
                              alt="锁定权限"
                            /></div></template></template></el-table-column
                  ></el-table>
                </div>
              </section>
              <aside class="scope-and-rules" aria-label="数据权限与敏感操作限制">
                <section class="panel scope-panel" aria-labelledby="scope-title">
                  <h2 id="scope-title">数据权限范围</h2>
                  <div class="scope-options" role="radiogroup" aria-label="当前角色数据权限范围">
                    <span class="prototype-labeled-control"
                      ><PrototypeControl
                        v-model="page.form['f1']"
                        mode="radio"
                        data-field="f1"
                        type="radio"
                        :disabled="true || page.busy.value"
                        aria-label="仅本人数据所属配送站数据全平台数据"
                        class=""
                        option-value="仅本人数据所属配送站数据全平台数据"
                      /><span>仅本人数据</span></span
                    ><span class="prototype-labeled-control"
                      ><PrototypeControl
                        v-model="page.form['f2']"
                        mode="radio"
                        data-field="f2"
                        type="radio"
                        :disabled="true || page.busy.value"
                        aria-label="仅本人数据所属配送站数据全平台数据"
                        class=""
                        option-value="仅本人数据所属配送站数据全平台数据"
                      /><span>所属配送站数据</span></span
                    ><span class="prototype-labeled-control"
                      ><PrototypeControl
                        v-model="page.form['f3']"
                        mode="radio"
                        data-field="f3"
                        type="radio"
                        :disabled="true || page.busy.value"
                        aria-label="仅本人数据所属配送站数据全平台数据"
                        class=""
                        option-value="仅本人数据所属配送站数据全平台数据"
                      /><span>全平台数据</span></span
                    >
                  </div>
                  <p class="scope-note">仅系统管理员及授权审计角色可使用</p>
                </section>
                <section class="panel sensitive-panel" aria-labelledby="sensitive-title">
                  <h2 id="sensitive-title">
                    <img src="/assets/a0d453bc721a2247.svg" class="" alt="" />敏感操作限制
                  </h2>
                  <p class="sensitive-description">
                    调度运营可发起订单调度、创建
                    Mission、查看任务监控并申请人工中止，但不得直接操作飞控、电机、返航或降落指令。
                  </p>
                  <div class="locked-permissions">
                    <h3>锁定权限（不可操作）</h3>
                    <ul>
                      <li>修改飞控参数</li>
                      <li>直接控制电机</li>
                      <li>删除 Mission</li>
                      <li>删除系统日志</li>
                      <li>创建系统管理员</li>
                      <li>修改系统级安全策略</li>
                    </ul>
                  </div>
                </section>
              </aside>
            </div>
            <section class="panel changes-panel" aria-labelledby="changes-title">
              <div class="changes-heading">
                <h2 id="changes-title">近期权限变更</h2>
                <button
                  type="button"
                  class="appearance-only all-records"
                  @click="page.act('查看全部记录', undefined, '近期权限变更')"
                  :aria-disabled="!page.isAvailable('查看全部记录')"
                  :title="page.actionTitle('查看全部记录')"
                >
                  查看全部记录
                </button>
              </div>
              <div class="table-scroll" tabindex="0" aria-label="近期权限变更表格，可横向滚动">
                <el-table
                  class="changes-table prototype-table"
                  :data="page.tables.value[1] || []"
                  row-key="id"
                  empty-text="暂无符合条件的记录"
                  :row-class-name="page.rowClass"
                  ><el-table-column label="时间" min-width="140"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <time datetime="2026-09-02T16:28">{{ row.values[0] }}</time>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <time datetime="2026-09-01T14:06">{{ row.values[0] }}</time>
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <time datetime="2026-08-30T10:18">{{ row.values[0] }}</time>
                        </div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="角色" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="变更内容" min-width="180"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="操作人" min-width="135"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[3] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[3] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[3] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="变更原因" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[4] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[4] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[4] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="状态" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <span class="tag enabled">{{ row.values[5] }}</span>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <span class="tag enabled">{{ row.values[5] }}</span>
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <span class="tag enabled">{{ row.values[5] }}</span>
                        </div></template
                      ></template
                    ></el-table-column
                  ></el-table
                >
              </div>
            </section>
          </div>
        </div>
        <p class="page-notice">
          <img src="/assets/b0b197d7d6dda2be.svg" class="" alt="" /><span
            >系统管理员、调度运营和普通用户是平台预置角色。预置角色不可删除，其核心安全限制不可解除；所有权限变更均会记录至系统日志。</span
          >
        </p>
      </main>
    </div>

    <PrototypeDialogHost />
  </div>
</template>
