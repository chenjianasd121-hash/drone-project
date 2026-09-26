<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('settings-notifications')
</script>
<template>
  <div class="prototype-page theme-4b36146972 main-page notify-page" data-page="settings-notifications">
    <div class="app-shell admin-page-frame">
      <div class="main-shell admin-page-frame">
        <main class="workspace admin-page-main">
          <div class="page-heading">
            <div>
              <h1>系统设置</h1>
              <p>配置平台基础信息、配送业务规则、通知方式与系统安全策略。</p>
            </div>
            <div class="page-actions">
              <button
                type="button"
                class="button"
                @click="page.act('查看变更记录', undefined, '系统设置')"
                :aria-disabled="!page.isAvailable('查看变更记录')"
                :title="page.actionTitle('查看变更记录')"
              >
                查看变更记录</button
              ><button
                type="button"
                class="button primary"
                @click="page.act('保存通知设置', undefined, '系统设置')"
                :aria-disabled="!page.isAvailable('保存通知设置')"
                :title="page.actionTitle('保存通知设置')"
                :disabled="page.busy.value"
              >
                保存通知设置
              </button>
            </div>
          </div>
          <section class="config-notice">
            <img src="/assets/4071070267b8a645.svg" class="" alt="" />
            <div>
              <strong>通知配置提醒</strong>
              <p>通知规则会影响普通用户、调度运营人员和系统管理员接收订单、任务、异常与安全消息的方式。</p>
            </div>
            <div class="change-meta">
              <span>最近修改：2026-09-06 14:08</span><span>操作人：系统管理员</span>
            </div>
          </section>
          <div class="notify-upper">
            <nav class="settings-tabs" aria-label="系统设置分类">
              <button type="button" class="button settings-tab" @click="page.go('settings-basic')">
                <span>基础信息</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-delivery')">
                <span>配送业务规则</span></button
              ><button
                type="button"
                class="button settings-tab active"
                @click="page.go('settings-notifications')"
              >
                <img src="/assets/4071070267b8a645.svg" class="" alt="" /><span>通知设置</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-security')">
                <img src="/assets/a5d2dc4cde8b1777.svg" class="" alt="" /><span>账号安全</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-data')">
                <img src="/assets/e7a3778e29cd7977.svg" class="" alt="" /><span>日志与数据</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-status')">
                <img src="/assets/526fd0399692bfe1.svg" class="" alt="" /><span>系统状态</span>
              </button>
            </nav>
            <div class="notify-top-grid">
              <section class="panel notify-service">
                <div class="panel-title"><h2>通知服务</h2></div>
                <p class="panel-description">统一管理平台站内通知、短信提醒和浏览器消息。</p>
                <strong class="service-normal"
                  ><span class="good-item"
                    ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span>通知服务正常</span></span
                  ></strong
                >
                <div class="notification-services">
                  <article>
                    <img src="/assets/d36aa27b1157336e.svg" class="" alt="" />
                    <div>
                      <h3>站内通知</h3>
                      <p>用于三端消息中心和铃铛<br />跳转提醒。</p>
                    </div>
                    <span class="switch-group"
                      ><PrototypeControl
                        class=""
                        aria-label="站内通知"
                        v-model="page.form['f0']"
                        mode="switch"
                        data-field="f0"
                        :disabled="false || page.busy.value" /><span>开启</span
                      ><img src="/assets/5f9d2ac8a2ef77b9.svg" class="tiny-lock" alt="已锁定"
                    /></span>
                  </article>
                  <article>
                    <img src="/assets/aa9dd0db22e2f248.svg" class="" alt="" />
                    <div>
                      <h3>短信通知</h3>
                      <p>用于账号安全、订单关键<br />状态和高优先级告警。</p>
                    </div>
                    <span class="switch-group"
                      ><PrototypeControl
                        class=""
                        aria-label="短信通知"
                        v-model="page.form['f1']"
                        mode="switch"
                        data-field="f1"
                        :disabled="false || page.busy.value" /><span>开启</span
                      ><img src="/assets/5f9d2ac8a2ef77b9.svg" class="tiny-lock" alt="已锁定"
                    /></span>
                  </article>
                  <article>
                    <img src="/assets/0769e7ef369a78a9.svg" class="" alt="" />
                    <div>
                      <h3>浏览器通知</h3>
                      <p>由用户自行授权，<br />仅作为辅助提醒。</p>
                    </div>
                    <span class="switch-group"
                      ><PrototypeControl
                        class=""
                        aria-label="浏览器通知"
                        v-model="page.form['f2']"
                        mode="switch"
                        data-field="f2"
                        :disabled="false || page.busy.value"
                      /><span>关闭</span></span
                    >
                  </article>
                </div>
              </section>
              <section class="panel user-notification-panel">
                <div class="panel-title"><h2>普通用户通知</h2></div>
                <p class="panel-description">向用户发送本人订单、配送状态和账号安全消息。</p>
                <div
                  class="table-scroll"
                  tabindex="0"
                  aria-label="通知事件、站内通知、短信通知、通知级别、允许用户关闭表格，可横向滚动"
                >
                  <el-table
                    class="notification-table user-notifications prototype-table"
                    :data="page.tables.value[0] || []"
                    row-key="id"
                    empty-text="暂无符合条件的记录"
                    :row-class-name="page.rowClass"
                    ><el-table-column label="通知事件" min-width="85"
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
                        ></template
                      ></el-table-column
                    ><el-table-column label="站内通知" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="订单提交成功站内通知"
                                v-model="page.form['f3']"
                                mode="switch"
                                data-field="f3"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="订单已确认站内通知"
                                v-model="page.form['f4']"
                                mode="switch"
                                data-field="f4"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="无人机开始配送站内通知"
                                v-model="page.form['f5']"
                                mode="switch"
                                data-field="f5"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="接近收货节点站内通知"
                                v-model="page.form['f6']"
                                mode="switch"
                                data-field="f6"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="投件完成站内通知"
                                v-model="page.form['f7']"
                                mode="switch"
                                data-field="f7"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="配送任务完成站内通知"
                                v-model="page.form['f8']"
                                mode="switch"
                                data-field="f8"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="订单异常或延迟站内通知"
                                v-model="page.form['f9']"
                                mode="switch"
                                data-field="f9"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="取消申请结果站内通知"
                                v-model="page.form['f10']"
                                mode="switch"
                                data-field="f10"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="服务公告站内通知"
                                v-model="page.form['f11']"
                                mode="switch"
                                data-field="f11"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="账号安全提醒站内通知"
                                v-model="page.form['f12']"
                                mode="switch"
                                data-field="f12"
                                :disabled="false || page.busy.value"
                            /></span></div></template></template></el-table-column
                    ><el-table-column label="短信通知" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="订单提交成功短信通知"
                                v-model="page.form['f13']"
                                mode="switch"
                                data-field="f13"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="订单已确认短信通知"
                                v-model="page.form['f14']"
                                mode="switch"
                                data-field="f14"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="无人机开始配送短信通知"
                                v-model="page.form['f15']"
                                mode="switch"
                                data-field="f15"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="接近收货节点短信通知"
                                v-model="page.form['f16']"
                                mode="switch"
                                data-field="f16"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="投件完成短信通知"
                                v-model="page.form['f17']"
                                mode="switch"
                                data-field="f17"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="配送任务完成短信通知"
                                v-model="page.form['f18']"
                                mode="switch"
                                data-field="f18"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="订单异常或延迟短信通知"
                                v-model="page.form['f19']"
                                mode="switch"
                                data-field="f19"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="取消申请结果短信通知"
                                v-model="page.form['f20']"
                                mode="switch"
                                data-field="f20"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="服务公告短信通知"
                                v-model="page.form['f21']"
                                mode="switch"
                                data-field="f21"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="账号安全提醒短信通知"
                                v-model="page.form['f22']"
                                mode="switch"
                                data-field="f22"
                                :disabled="false || page.busy.value" /><img
                                src="/assets/5f9d2ac8a2ef77b9.svg"
                                class="tiny-lock"
                                alt="已锁定"
                            /></span></div></template></template></el-table-column
                    ><el-table-column label="通知级别" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="tag blue">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="tag amber">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="tag amber">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="tag blue">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="tag blue">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <span class="tag blue">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <span class="tag amber">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <span class="tag blue">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <span class="tag blue">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <span class="tag amber">{{ row.values[1] }}</span>
                          </div></template
                        ></template
                      ></el-table-column
                    ><el-table-column label="允许用户关闭" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="用户可关闭订单提交成功"
                                v-model="page.form['f23']"
                                mode="switch"
                                data-field="f23"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="用户可关闭订单已确认"
                                v-model="page.form['f24']"
                                mode="switch"
                                data-field="f24"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="用户可关闭无人机开始配送"
                                v-model="page.form['f25']"
                                mode="switch"
                                data-field="f25"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="用户可关闭接近收货节点"
                                v-model="page.form['f26']"
                                mode="switch"
                                data-field="f26"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="用户可关闭投件完成"
                                v-model="page.form['f27']"
                                mode="switch"
                                data-field="f27"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="用户可关闭配送任务完成"
                                v-model="page.form['f28']"
                                mode="switch"
                                data-field="f28"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="用户可关闭订单异常或延迟"
                                v-model="page.form['f29']"
                                mode="switch"
                                data-field="f29"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="用户可关闭取消申请结果"
                                v-model="page.form['f30']"
                                mode="switch"
                                data-field="f30"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="用户可关闭服务公告"
                                v-model="page.form['f31']"
                                mode="switch"
                                data-field="f31"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">{{ row.values[2] }}</div></template
                        ></template
                      ></el-table-column
                    ></el-table
                  >
                </div>
              </section>
              <section class="panel operator-notification-panel">
                <div class="panel-title"><h2>调度运营通知</h2></div>
                <p class="panel-description">提醒运营人员处理订单、Mission、设备状态和异常告警。</p>
                <div
                  class="table-scroll"
                  tabindex="0"
                  aria-label="通知事件、站内通知、声音提醒、短信通知、风险等级表格，可横向滚动"
                >
                  <el-table
                    class="notification-table prototype-table"
                    :data="page.tables.value[1] || []"
                    row-key="id"
                    empty-text="暂无符合条件的记录"
                    :row-class-name="page.rowClass"
                    ><el-table-column label="通知事件" min-width="85"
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
                        ></template
                      ></el-table-column
                    ><el-table-column label="站内通知" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="新的待调度订单站内通知"
                                v-model="page.form['f32']"
                                mode="switch"
                                data-field="f32"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="订单长时间未处理站内通知"
                                v-model="page.form['f33']"
                                mode="switch"
                                data-field="f33"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Mission创建成功站内通知"
                                v-model="page.form['f34']"
                                mode="switch"
                                data-field="f34"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Mission状态变化站内通知"
                                v-model="page.form['f35']"
                                mode="switch"
                                data-field="f35"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="任务进入目标区域站内通知"
                                v-model="page.form['f36']"
                                mode="switch"
                                data-field="f36"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="AprilTag识别异常站内通知"
                                v-model="page.form['f37']"
                                mode="switch"
                                data-field="f37"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="无人机低电量站内通知"
                                v-model="page.form['f38']"
                                mode="switch"
                                data-field="f38"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Agent心跳超时站内通知"
                                v-model="page.form['f39']"
                                mode="switch"
                                data-field="f39"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="机载画面异常站内通知"
                                v-model="page.form['f40']"
                                mode="switch"
                                data-field="f40"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Mission异常中止站内通知"
                                v-model="page.form['f41']"
                                mode="switch"
                                data-field="f41"
                                :disabled="false || page.busy.value"
                            /></span></div></template></template></el-table-column
                    ><el-table-column label="声音提醒" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="新的待调度订单声音提醒"
                                v-model="page.form['f42']"
                                mode="switch"
                                data-field="f42"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="订单长时间未处理声音提醒"
                                v-model="page.form['f43']"
                                mode="switch"
                                data-field="f43"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Mission创建成功声音提醒"
                                v-model="page.form['f44']"
                                mode="switch"
                                data-field="f44"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Mission状态变化声音提醒"
                                v-model="page.form['f45']"
                                mode="switch"
                                data-field="f45"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="任务进入目标区域声音提醒"
                                v-model="page.form['f46']"
                                mode="switch"
                                data-field="f46"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="AprilTag识别异常声音提醒"
                                v-model="page.form['f47']"
                                mode="switch"
                                data-field="f47"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="无人机低电量声音提醒"
                                v-model="page.form['f48']"
                                mode="switch"
                                data-field="f48"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Agent心跳超时声音提醒"
                                v-model="page.form['f49']"
                                mode="switch"
                                data-field="f49"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="机载画面异常声音提醒"
                                v-model="page.form['f50']"
                                mode="switch"
                                data-field="f50"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Mission异常中止声音提醒"
                                v-model="page.form['f51']"
                                mode="switch"
                                data-field="f51"
                                :disabled="false || page.busy.value"
                            /></span></div></template></template></el-table-column
                    ><el-table-column label="短信通知" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="新的待调度订单短信通知"
                                v-model="page.form['f52']"
                                mode="switch"
                                data-field="f52"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="订单长时间未处理短信通知"
                                v-model="page.form['f53']"
                                mode="switch"
                                data-field="f53"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Mission创建成功短信通知"
                                v-model="page.form['f54']"
                                mode="switch"
                                data-field="f54"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Mission状态变化短信通知"
                                v-model="page.form['f55']"
                                mode="switch"
                                data-field="f55"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="任务进入目标区域短信通知"
                                v-model="page.form['f56']"
                                mode="switch"
                                data-field="f56"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="AprilTag识别异常短信通知"
                                v-model="page.form['f57']"
                                mode="switch"
                                data-field="f57"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="无人机低电量短信通知"
                                v-model="page.form['f58']"
                                mode="switch"
                                data-field="f58"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Agent心跳超时短信通知"
                                v-model="page.form['f59']"
                                mode="switch"
                                data-field="f59"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="机载画面异常短信通知"
                                v-model="page.form['f60']"
                                mode="switch"
                                data-field="f60"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Mission异常中止短信通知"
                                v-model="page.form['f61']"
                                mode="switch"
                                data-field="f61"
                                :disabled="false || page.busy.value"
                            /></span></div></template></template></el-table-column
                    ><el-table-column label="风险等级" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="tag blue">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="tag amber">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="tag blue">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="tag blue">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="tag blue">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <span class="tag amber">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <span class="tag red">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <span class="tag red">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <span class="tag amber">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <span class="tag red">{{ row.values[1] }}</span>
                          </div></template
                        ></template
                      ></el-table-column
                    ></el-table
                  >
                </div>
              </section>
              <section class="panel admin-notification-panel">
                <div class="panel-title"><h2>系统管理员通知</h2></div>
                <p class="panel-description">用于账号审核、权限变更、设备状态和系统安全审计。</p>
                <div
                  class="table-scroll"
                  tabindex="0"
                  aria-label="通知事件、站内通知、短信通知、通知级别表格，可横向滚动"
                >
                  <el-table
                    class="notification-table admin-notifications prototype-table"
                    :data="page.tables.value[2] || []"
                    row-key="id"
                    empty-text="暂无符合条件的记录"
                    :row-class-name="page.rowClass"
                    ><el-table-column label="通知事件" min-width="85"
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
                        ></template
                      ></el-table-column
                    ><el-table-column label="站内通知" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="新的调度运营注册申请站内通知"
                                v-model="page.form['f62']"
                                mode="switch"
                                data-field="f62"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="管理员登录失败站内通知"
                                v-model="page.form['f63']"
                                mode="switch"
                                data-field="f63"
                                :disabled="false || page.busy.value" /><img
                                src="/assets/5f9d2ac8a2ef77b9.svg"
                                class="tiny-lock"
                                alt="已锁定"
                            /></span></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="账号连续登录失败站内通知"
                                v-model="page.form['f64']"
                                mode="switch"
                                data-field="f64"
                                :disabled="false || page.busy.value" /><img
                                src="/assets/5f9d2ac8a2ef77b9.svg"
                                class="tiny-lock"
                                alt="已锁定"
                            /></span></div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="角色权限发生变更站内通知"
                                v-model="page.form['f65']"
                                mode="switch"
                                data-field="f65"
                                :disabled="false || page.busy.value" /><img
                                src="/assets/5f9d2ac8a2ef77b9.svg"
                                class="tiny-lock"
                                alt="已锁定"
                            /></span></div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="无人机设备离线站内通知"
                                v-model="page.form['f66']"
                                mode="switch"
                                data-field="f66"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Agent心跳超时站内通知"
                                v-model="page.form['f67']"
                                mode="switch"
                                data-field="f67"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="系统配置发生变更站内通知"
                                v-model="page.form['f68']"
                                mode="switch"
                                data-field="f68"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="日志导出完成站内通知"
                                v-model="page.form['f69']"
                                mode="switch"
                                data-field="f69"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="日志存储空间预警站内通知"
                                v-model="page.form['f70']"
                                mode="switch"
                                data-field="f70"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="系统服务异常站内通知"
                                v-model="page.form['f71']"
                                mode="switch"
                                data-field="f71"
                                :disabled="false || page.busy.value" /><img
                                src="/assets/5f9d2ac8a2ef77b9.svg"
                                class="tiny-lock"
                                alt="已锁定"
                            /></span></div></template></template></el-table-column
                    ><el-table-column label="短信通知" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="新的调度运营注册申请短信通知"
                                v-model="page.form['f72']"
                                mode="switch"
                                data-field="f72"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="管理员登录失败短信通知"
                                v-model="page.form['f73']"
                                mode="switch"
                                data-field="f73"
                                :disabled="false || page.busy.value" /><img
                                src="/assets/5f9d2ac8a2ef77b9.svg"
                                class="tiny-lock"
                                alt="已锁定"
                            /></span></div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="账号连续登录失败短信通知"
                                v-model="page.form['f74']"
                                mode="switch"
                                data-field="f74"
                                :disabled="false || page.busy.value" /><img
                                src="/assets/5f9d2ac8a2ef77b9.svg"
                                class="tiny-lock"
                                alt="已锁定"
                            /></span></div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="角色权限发生变更短信通知"
                                v-model="page.form['f75']"
                                mode="switch"
                                data-field="f75"
                                :disabled="false || page.busy.value" /><img
                                src="/assets/5f9d2ac8a2ef77b9.svg"
                                class="tiny-lock"
                                alt="已锁定"
                            /></span></div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="无人机设备离线短信通知"
                                v-model="page.form['f76']"
                                mode="switch"
                                data-field="f76"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="Agent心跳超时短信通知"
                                v-model="page.form['f77']"
                                mode="switch"
                                data-field="f77"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="系统配置发生变更短信通知"
                                v-model="page.form['f78']"
                                mode="switch"
                                data-field="f78"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="日志导出完成短信通知"
                                v-model="page.form['f79']"
                                mode="switch"
                                data-field="f79"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="日志存储空间预警短信通知"
                                v-model="page.form['f80']"
                                mode="switch"
                                data-field="f80"
                                :disabled="false || page.busy.value"
                            /></span></div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <span class="switch-group"
                              ><PrototypeControl
                                class=""
                                aria-label="系统服务异常短信通知"
                                v-model="page.form['f81']"
                                mode="switch"
                                data-field="f81"
                                :disabled="false || page.busy.value" /><img
                                src="/assets/5f9d2ac8a2ef77b9.svg"
                                class="tiny-lock"
                                alt="已锁定"
                            /></span></div></template></template></el-table-column
                    ><el-table-column label="通知级别" min-width="85"
                      ><template #default="{ row }"
                        ><template v-if="row.variant === 0"
                          ><div class="prototype-cell">
                            <span class="tag blue">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 1"
                          ><div class="prototype-cell">
                            <span class="tag red">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 2"
                          ><div class="prototype-cell">
                            <span class="tag red">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 3"
                          ><div class="prototype-cell">
                            <span class="tag amber">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 4"
                          ><div class="prototype-cell">
                            <span class="tag amber">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 5"
                          ><div class="prototype-cell">
                            <span class="tag red">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 6"
                          ><div class="prototype-cell">
                            <span class="tag amber">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 7"
                          ><div class="prototype-cell">
                            <span class="tag blue">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 8"
                          ><div class="prototype-cell">
                            <span class="tag amber">{{ row.values[1] }}</span>
                          </div></template
                        ><template v-if="row.variant === 9"
                          ><div class="prototype-cell">
                            <span class="tag red">{{ row.values[1] }}</span>
                          </div></template
                        ></template
                      ></el-table-column
                    ></el-table
                  >
                </div>
              </section>
            </div>
          </div>
          <div class="notify-row-two">
            <section class="panel level-panel">
              <div class="panel-title"><h2>通知级别与发送方式</h2></div>
              <div class="table-scroll" tabindex="0" aria-label="通知级别、颜色、渠道、示例表格，可横向滚动">
                <el-table
                  class="notification-levels prototype-table"
                  :data="page.tables.value[3] || []"
                  row-key="id"
                  empty-text="暂无符合条件的记录"
                  :row-class-name="page.rowClass"
                  ><el-table-column label="通知级别" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[0] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[0] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[0] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="颜色" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell"><i class="level-dot blue"></i></div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell"><i class="level-dot amber"></i></div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <i class="level-dot red"></i></div></template></template></el-table-column
                  ><el-table-column label="渠道" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="示例" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ></template
                    ></el-table-column
                  ></el-table
                >
              </div>
              <div class="note blue">
                <img src="/assets/1875d6924bff4f67.svg" class="" alt="" /><span
                  >高优先级消息必须保留站内通知，不能被用户偏好完全关闭。</span
                >
              </div>
            </section>
            <section class="panel quiet-panel">
              <div class="panel-title"><h2>免打扰与通知时段</h2></div>
              <div class="quiet-layout">
                <div>
                  <div class="kv-list">
                    <div class="kv-row">
                      <span>普通通知免打扰</span
                      ><span
                        ><span class="switch-group"
                          ><PrototypeControl
                            class=""
                            aria-label="免打扰"
                            v-model="page.form['f82']"
                            mode="switch"
                            data-field="f82"
                            :disabled="false || page.busy.value"
                          /><span>开启</span></span
                        ></span
                      >
                    </div>
                    <div class="kv-row">
                      <span>开始时间</span
                      ><span
                        ><span class="time-field"
                          >22:00 <img src="/assets/379f53233849981e.svg" class="" alt="" /></span
                      ></span>
                    </div>
                    <div class="kv-row">
                      <span>结束时间</span
                      ><span
                        ><span class="time-field"
                          >07:00 <img src="/assets/379f53233849981e.svg" class="" alt="" /></span
                      ></span>
                    </div>
                  </div>
                </div>
                <div class="quiet-rules">
                  <p>免打扰期间：</p>
                  <span class="good-item"
                    ><img src="/assets/b139999d7c0b0c01.svg" class="" alt="" /><span
                      >普通消息延迟提醒</span
                    ></span
                  ><span class="good-item"
                    ><img src="/assets/e4101c6ac543a6b9.svg" class="" alt="" /><span
                      >重要消息继续站内通知</span
                    ></span
                  ><span class="good-item"
                    ><img src="/assets/4071070267b8a645.svg" class="" alt="" /><span
                      >高优先级消息立即发送</span
                    ></span
                  ><span class="good-item"
                    ><img src="/assets/d394b4ecf62c54a1.svg" class="" alt="" /><span
                      >账号安全通知立即发送</span
                    ></span
                  ><span class="good-item"
                    ><img src="/assets/526fd0399692bfe1.svg" class="" alt="" /><span
                      >执行中Mission异常立即发送</span
                    ></span
                  >
                </div>
              </div>
              <div class="note blue">
                <img src="/assets/1875d6924bff4f67.svg" class="" alt="" /><span
                  >高优先级和安全通知不受免打扰限制。</span
                >
              </div>
            </section>
            <section class="panel escalation-panel">
              <div class="panel-title"><h2>重复与升级提醒</h2></div>
              <div
                class="table-scroll"
                tabindex="0"
                aria-label="触发条件、重复间隔、升级对象、通知渠道表格，可横向滚动"
              >
                <el-table
                  class="escalation-table prototype-table"
                  :data="page.tables.value[4] || []"
                  row-key="id"
                  empty-text="暂无符合条件的记录"
                  :row-class-name="page.rowClass"
                  ><el-table-column label="触发条件" min-width="85"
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
                      ></template
                    ></el-table-column
                  ><el-table-column label="重复间隔" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 5"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="升级对象" min-width="85"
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
                      ><template v-if="row.variant === 5"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="通知渠道" min-width="85"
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
                      ></template
                    ></el-table-column
                  ></el-table
                >
              </div>
            </section>
            <section class="panel sms-panel">
              <div class="panel-title">
                <h2>短信通知配置</h2>
                <span class="tag green">短信服务已启用</span>
              </div>
              <div class="kv-list">
                <div class="kv-row"><span>短信签名：</span><span>云翼乡递</span></div>
                <div class="kv-row"><span>单账号每日普通短信上限：</span><span>10 条</span></div>
                <div class="kv-row"><span>验证码有效期：</span><span>5 分钟</span></div>
                <div class="kv-row"><span>相同事件合并时间：</span><span>2 分钟</span></div>
                <div class="kv-row"><span>高优先级告警：</span><span>不受普通短信上限限制</span></div>
              </div>
              <p class="sms-description">
                <img
                  src="/assets/5f9d2ac8a2ef77b9.svg"
                  class=""
                  alt=""
                />安全说明：页面不展示短信服务商密钥、Token或完整接口凭证。
              </p>
              <div class="sms-actions">
                <button
                  type="button"
                  class="button"
                  @click="page.act('发送测试短信', undefined, '短信通知配置')"
                  :aria-disabled="!page.isAvailable('发送测试短信')"
                  :title="page.actionTitle('发送测试短信')"
                >
                  发送测试短信</button
                ><button
                  type="button"
                  class="button muted-field"
                  @click="page.act('138****6688', undefined, '短信通知配置')"
                  :aria-disabled="!page.isAvailable('138****6688')"
                  :title="page.actionTitle('138****6688')"
                >
                  138****6688
                </button>
              </div>
            </section>
          </div>
          <div class="notify-row-three">
            <section class="panel retention-panel">
              <div class="panel-title"><h2>站内消息保留</h2></div>
              <div class="split retention-split">
                <div class="kv-list">
                  <div class="kv-row">
                    <span>普通通知保留：</span
                    ><span
                      ><span class="number-field"
                        ><PrototypeControl
                          class="field prototype-input"
                          aria-label="配置数值 90天"
                          v-model="page.form['f83']"
                          mode="text"
                          data-field="f83"
                          :disabled="false || page.busy.value"
                        /><span>天</span></span
                      ></span
                    >
                  </div>
                  <div class="kv-row">
                    <span>重要通知保留：</span
                    ><span
                      ><span class="number-field"
                        ><PrototypeControl
                          class="field prototype-input"
                          aria-label="配置数值 180天"
                          v-model="page.form['f84']"
                          mode="text"
                          data-field="f84"
                          :disabled="false || page.busy.value"
                        /><span>天</span></span
                      ></span
                    >
                  </div>
                  <div class="kv-row">
                    <span>安全与审计通知保留：</span
                    ><span
                      ><span class="number-field"
                        ><PrototypeControl
                          class="field prototype-input"
                          aria-label="配置数值 365天"
                          v-model="page.form['f85']"
                          mode="text"
                          data-field="f85"
                          :disabled="false || page.busy.value"
                        /><span>天</span></span
                      ></span
                    >
                  </div>
                </div>
                <div class="kv-list">
                  <div class="kv-row">
                    <span>已读通知允许用户清除：</span
                    ><span
                      ><span class="switch-group"
                        ><PrototypeControl
                          class=""
                          aria-label="清除已读通知"
                          v-model="page.form['f86']"
                          mode="switch"
                          data-field="f86"
                          :disabled="false || page.busy.value"
                        /><span>开启</span></span
                      ></span
                    >
                  </div>
                  <div class="kv-row">
                    <span>未处理异常通知允许清除：</span
                    ><span
                      ><span class="switch-group"
                        ><PrototypeControl
                          class=""
                          aria-label="清除未处理异常通知"
                          v-model="page.form['f87']"
                          mode="switch"
                          data-field="f87"
                          :disabled="false || page.busy.value" /><span>关闭</span
                        ><img src="/assets/5f9d2ac8a2ef77b9.svg" class="tiny-lock" alt="已锁定" /></span
                    ></span>
                  </div>
                  <div class="kv-row">
                    <span>通知操作写入系统日志：</span
                    ><span
                      ><span class="switch-group"
                        ><PrototypeControl
                          class=""
                          aria-label="写入系统日志"
                          v-model="page.form['f88']"
                          mode="switch"
                          data-field="f88"
                          :disabled="false || page.busy.value" /><span>开启</span
                        ><img src="/assets/5f9d2ac8a2ef77b9.svg" class="tiny-lock" alt="已锁定" /></span
                    ></span>
                  </div>
                </div>
              </div>
              <div class="note blue">
                <img src="/assets/1875d6924bff4f67.svg" class="" alt="" /><span
                  >用户清除通知仅影响消息展示，不删除订单、Mission或系统审计记录。</span
                >
              </div>
            </section>
            <section class="panel templates-panel">
              <div class="panel-title">
                <h2>消息模板</h2>
                <button
                  type="button"
                  class="button text-button orange-text"
                  @click="page.act('管理全部模板', undefined, '消息模板')"
                  :aria-disabled="!page.isAvailable('管理全部模板')"
                  :title="page.actionTitle('管理全部模板')"
                >
                  管理全部模板
                </button>
              </div>
              <div
                class="table-scroll"
                tabindex="0"
                aria-label="模板名称、使用渠道、最近修改时间、状态、操作表格，可横向滚动"
              >
                <el-table
                  class="templates-table prototype-table"
                  :data="page.tables.value[5] || []"
                  row-key="id"
                  empty-text="暂无符合条件的记录"
                  :row-class-name="page.rowClass"
                  ><el-table-column label="模板名称" min-width="85"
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
                      ></template
                    ></el-table-column
                  ><el-table-column label="使用渠道" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 5"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="最近修改时间" min-width="140"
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
                      ><template v-if="row.variant === 5"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="状态" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <span class="green-text">{{ row.values[3] }}</span>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <span class="green-text">{{ row.values[3] }}</span>
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <span class="green-text">{{ row.values[3] }}</span>
                        </div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">
                          <span class="green-text">{{ row.values[3] }}</span>
                        </div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">
                          <span class="green-text">{{ row.values[3] }}</span>
                        </div></template
                      ><template v-if="row.variant === 5"
                        ><div class="prototype-cell">
                          <span class="green-text">{{ row.values[3] }}</span>
                        </div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="操作" min-width="135"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <button
                            type="button"
                            class="button text-button"
                            @click="page.act('编辑模板', row.id, '')"
                            :aria-disabled="!page.isAvailable('编辑模板')"
                            :title="page.actionTitle('编辑模板')"
                          >
                            {{ row.values[4] }}
                          </button>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <button
                            type="button"
                            class="button text-button"
                            @click="page.act('编辑模板', row.id, '')"
                            :aria-disabled="!page.isAvailable('编辑模板')"
                            :title="page.actionTitle('编辑模板')"
                          >
                            {{ row.values[4] }}
                          </button>
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <button
                            type="button"
                            class="button text-button"
                            @click="page.act('编辑模板', row.id, '')"
                            :aria-disabled="!page.isAvailable('编辑模板')"
                            :title="page.actionTitle('编辑模板')"
                          >
                            {{ row.values[4] }}
                          </button>
                        </div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">
                          <button
                            type="button"
                            class="button text-button"
                            @click="page.act('编辑模板', row.id, '')"
                            :aria-disabled="!page.isAvailable('编辑模板')"
                            :title="page.actionTitle('编辑模板')"
                          >
                            {{ row.values[4] }}
                          </button>
                        </div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">
                          <button
                            type="button"
                            class="button text-button"
                            @click="page.act('编辑模板', row.id, '')"
                            :aria-disabled="!page.isAvailable('编辑模板')"
                            :title="page.actionTitle('编辑模板')"
                          >
                            {{ row.values[4] }}
                          </button>
                        </div></template
                      ><template v-if="row.variant === 5"
                        ><div class="prototype-cell">
                          <button
                            type="button"
                            class="button text-button"
                            @click="page.act('编辑模板', row.id, '')"
                            :aria-disabled="!page.isAvailable('编辑模板')"
                            :title="page.actionTitle('编辑模板')"
                          >
                            {{ row.values[4] }}
                          </button>
                        </div></template
                      ></template
                    ></el-table-column
                  ></el-table
                >
              </div>
            </section>
            <section class="panel test-panel">
              <div class="panel-title"><h2>通知测试</h2></div>
              <div class="test-fields">
                <div class="kv-list">
                  <div class="kv-row">
                    <span>选择接收角色：</span
                    ><span
                      ><button
                        type="button"
                        class="button select"
                        @click="page.act('系统管理员', undefined, '')"
                        :aria-disabled="!page.isAvailable('系统管理员')"
                        :title="page.actionTitle('系统管理员')"
                      >
                        <span>系统管理员</span
                        ><img src="/assets/e6d3f267bde1732c.svg" class="" alt="" /></button
                    ></span>
                  </div>
                  <div class="kv-row">
                    <span>选择通知渠道：</span
                    ><span
                      ><button
                        type="button"
                        class="button select"
                        @click="page.act('站内通知', undefined, '')"
                        :aria-disabled="!page.isAvailable('站内通知')"
                        :title="page.actionTitle('站内通知')"
                      >
                        <span>站内通知</span
                        ><img src="/assets/e6d3f267bde1732c.svg" class="" alt="" /></button
                    ></span>
                  </div>
                  <div class="kv-row">
                    <span>测试内容：</span
                    ><span
                      ><PrototypeControl
                        aria-label="测试内容"
                        v-model="page.form['f89']"
                        mode="textarea"
                        data-field="f89"
                        :disabled="false || page.busy.value"
                        class="prototype-textarea"
                    /></span>
                  </div>
                </div>
              </div>
              <div class="test-bottom">
                <div class="note blue">
                  <img src="/assets/1875d6924bff4f67.svg" class="" alt="" /><span
                    >测试通知不会触发业务状态变化，也不会创建订单、Mission或异常记录。</span
                  >
                </div>
                <button
                  type="button"
                  class="button outline-orange"
                  @click="page.act('发送测试通知', undefined, '通知测试')"
                  :aria-disabled="!page.isAvailable('发送测试通知')"
                  :title="page.actionTitle('发送测试通知')"
                >
                  发送测试通知
                </button>
              </div>
            </section>
          </div>
        </main>
        <footer class="page-footer">
          <span class="save-state">当前无未保存修改</span>
          <div class="footer-meta">
            <span>上次保存：2026-09-06 14:08:26</span><span>保存人：系统管理员</span>
          </div>
          <div class="footer-actions">
            <button
              type="button"
              class="button disabled"
              @click="page.act('恢复未保存内容', undefined, '系统设置')"
              :aria-disabled="!page.isAvailable('恢复未保存内容')"
              :title="page.actionTitle('恢复未保存内容')"
            >
              恢复未保存内容</button
            ><button
              type="button"
              class="button disabled"
              @click="page.act('保存通知设置', undefined, '系统设置')"
              :aria-disabled="!page.isAvailable('保存通知设置')"
              :title="page.actionTitle('保存通知设置')"
            >
              保存通知设置
            </button>
          </div>
        </footer>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
