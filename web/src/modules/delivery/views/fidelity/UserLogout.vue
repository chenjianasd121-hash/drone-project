<script setup lang="ts">
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
const page = useFidelityPage('user-logout')
</script>
<template>
  <div class="fidelity-page fidelity-user-logout" data-fidelity="user-logout">
    <div id="page-context">
      <WorkspaceHeader role="USER" />
      <main>
        <section class="page-banner" aria-labelledby="page-title">
          <div class="banner-scene" aria-hidden="true"></div>
          <div class="banner-copy">
            <h1 id="page-title">我的配送订单</h1>
            <p>查看订单状态、配送进度与历史记录</p>
          </div>
          <button
            type="button"
            class="send-button appearance-only"
            @click="page.act('我要寄件', undefined, 'send-button appearance-only')"
          >
            我要寄件
          </button>
        </section>
        <section class="filter-bar" aria-label="配送订单筛选">
          <div class="filter-tabs" role="group" aria-label="订单状态">
            <button
              class="filter-tab appearance-only"
              type="button"
              @click="page.act('全部订单', undefined, 'filter-tab appearance-only')"
              :class="{ current: page.isFilter('全部订单', false) }"
            >
              <img src="/delivery-assets/user-orders/tab-orders.svg" alt="" /><span>全部订单</span></button
            ><button
              class="filter-tab appearance-only"
              type="button"
              @click="page.act('待确认', undefined, 'filter-tab appearance-only')"
              :class="{ current: page.isFilter('待确认', false) }"
            >
              <img src="/delivery-assets/user-orders/tab-clock.svg" alt="" /><span>待确认</span></button
            ><button
              class="filter-tab appearance-only"
              type="button"
              @click="page.act('待调度', undefined, 'filter-tab appearance-only')"
              :class="{ current: page.isFilter('待调度', false) }"
            >
              <img src="/delivery-assets/user-orders/tab-dispatch.svg" alt="" /><span>待调度</span></button
            ><button
              class="filter-tab appearance-only"
              type="button"
              aria-current="true"
              @click="page.act('配送中', undefined, 'filter-tab appearance-only current')"
              :class="{ current: page.isFilter('配送中', true) }"
            >
              <img src="/delivery-assets/user-orders/tab-delivery.svg" alt="" /><span>配送中</span></button
            ><button
              class="filter-tab appearance-only"
              type="button"
              @click="page.act('已投件', undefined, 'filter-tab appearance-only')"
              :class="{ current: page.isFilter('已投件', false) }"
            >
              <img src="/delivery-assets/user-orders/tab-picked.svg" alt="" /><span>已投件</span></button
            ><button
              class="filter-tab appearance-only"
              type="button"
              @click="page.act('已完成', undefined, 'filter-tab appearance-only')"
              :class="{ current: page.isFilter('已完成', false) }"
            >
              <img src="/delivery-assets/user-orders/tab-complete.svg" alt="" /><span>已完成</span></button
            ><button
              class="filter-tab appearance-only"
              type="button"
              @click="page.act('异常 / 已取消', undefined, 'filter-tab appearance-only')"
              :class="{ current: page.isFilter('异常 / 已取消', false) }"
            >
              <img src="/delivery-assets/user-orders/tab-alert.svg" alt="" /><span>异常 / 已取消</span>
            </button>
          </div>
          <div class="query-controls">
            <label class="search-field"
              ><input
                type="text"
                aria-label="搜索订单号或收货节点"
                placeholder="搜索订单号或收货节点"
                v-model="page.form['field-0']"
                data-field="field-0" /><img src="/delivery-assets/user-orders/search.svg" alt=""
            /></label>
            <div class="date-range">
              <input
                type="text"
                aria-label="开始日期"
                placeholder="开始日期"
                v-model="page.form['field-1']"
                data-field="field-1"
              /><img class="date-arrow" src="/delivery-assets/user-orders/date-arrow.svg" alt="至" /><input
                type="text"
                aria-label="结束日期"
                placeholder="结束日期"
                v-model="page.form['field-2']"
                data-field="field-2"
              /><img class="calendar" src="/delivery-assets/user-orders/calendar.svg" alt="" />
            </div>
            <button
              class="query-button appearance-only"
              type="button"
              aria-label="查询订单"
              @click="page.act('查询订单', undefined, 'query-button appearance-only')"
            >
              <img src="/delivery-assets/user-orders/search.svg" alt="" />
            </button>
          </div>
        </section>
        <section class="orders" aria-label="配送订单列表">
          <template v-for="row in page.rows('g0')" :key="row.key"
            ><template v-if="row.variant === 0"
              ><article class="order-card delivery" aria-labelledby="order-CYXD20260902001">
                <div class="order-main">
                  <div class="order-summary">
                    <div class="order-identity">
                      <p class="meta-label">{{ row.texts[0] }}</p>
                      <h2 :id="row.key + '-order-CYXD20260902001'">{{ row.texts[1] }}</h2>
                      <p class="meta-small">
                        {{ row.texts[2] }}<time>{{ row.texts[3] }}</time>
                      </p>
                    </div>
                    <div class="order-route">
                      <p class="meta-label">{{ row.texts[4] }}</p>
                      <p class="route-title">
                        {{ row.texts[5] }}<span class="route-arrow">{{ row.texts[6] }}</span
                        >{{ row.texts[7] }}
                      </p>
                      <p class="parcel-meta">
                        <img src="/delivery-assets/user-orders/package.svg" alt="" /><span>{{
                          row.texts[8]
                        }}</span
                        ><span class="weight">{{ row.texts[9] }}</span>
                      </p>
                    </div>
                    <div class="order-stage">
                      <p class="meta-label">{{ row.texts[10] }}</p>
                      <p class="stage-name">{{ row.texts[11] }}</p>
                      <p class="meta-small">
                        {{ row.texts[12] }}<time>{{ row.texts[13] }}</time>
                      </p>
                    </div>
                  </div>
                  <div
                    class="timeline-scroll"
                    tabindex="0"
                    role="group"
                    aria-label="订单 CYXD20260902001 配送进度"
                  >
                    <ol class="timeline">
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-created.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[14] }}</span>
                      </li>
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-check.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[15] }}</span>
                      </li>
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-check.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[16] }}</span>
                      </li>
                      <li class="timeline-step active" aria-current="step">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-target.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[17] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-wait.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[18] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-drop.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[19] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img
                            src="/delivery-assets/user-orders/step-flight.svg"
                            alt="参考图未标注名称的节点" /></span
                        ><span class="step-label"></span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-return.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[20] }}</span>
                      </li>
                    </ol>
                  </div>
                </div>
                <div class="order-actions">
                  <span class="status-badge"
                    ><span class="badge-circle"
                      ><img src="/delivery-assets/user-orders/step-created.svg" alt="" /></span
                    >{{ row.texts[21] }}</span
                  ><button
                    type="button"
                    class="detail-button appearance-only"
                    @click="page.act('查看配送详情', row.key, 'detail-button appearance-only')"
                  >
                    {{ row.texts[22] }}
                  </button>
                </div>
              </article></template
            ><template v-if="row.variant === 1"
              ><article class="order-card complete" aria-labelledby="order-CYXD20260831012">
                <div class="order-main">
                  <div class="order-summary">
                    <div class="order-identity">
                      <p class="meta-label">{{ row.texts[0] }}</p>
                      <h2 :id="row.key + '-order-CYXD20260831012'">{{ row.texts[1] }}</h2>
                      <p class="meta-small">
                        {{ row.texts[2] }}<time>{{ row.texts[3] }}</time>
                      </p>
                    </div>
                    <div class="order-route">
                      <p class="meta-label">{{ row.texts[4] }}</p>
                      <p class="route-title">
                        {{ row.texts[5] }}<span class="route-arrow">{{ row.texts[6] }}</span
                        >{{ row.texts[7] }}
                      </p>
                      <p class="parcel-meta">
                        <img src="/delivery-assets/user-orders/package.svg" alt="" /><span>{{
                          row.texts[8]
                        }}</span
                        ><span class="weight">{{ row.texts[9] }}</span>
                      </p>
                    </div>
                    <div class="order-stage">
                      <p class="meta-label">{{ row.texts[10] }}</p>
                      <p class="stage-name">{{ row.texts[11] }}</p>
                      <p class="meta-small">
                        {{ row.texts[12] }}<time>{{ row.texts[13] }}</time>
                      </p>
                    </div>
                  </div>
                  <div
                    class="timeline-scroll"
                    tabindex="0"
                    role="group"
                    aria-label="订单 CYXD20260831012 配送进度"
                  >
                    <ol class="timeline">
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-check.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[14] }}</span>
                      </li>
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-check.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[15] }}</span>
                      </li>
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-check.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[16] }}</span>
                      </li>
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-check.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[17] }}</span>
                      </li>
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-check.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[18] }}</span>
                      </li>
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-check.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[19] }}</span>
                      </li>
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-check.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[20] }}</span>
                      </li>
                    </ol>
                  </div>
                </div>
                <div class="order-actions">
                  <span class="status-badge"
                    ><span class="badge-circle"
                      ><img src="/delivery-assets/user-orders/step-check.svg" alt="" /></span
                    >{{ row.texts[21] }}</span
                  ><button
                    type="button"
                    class="detail-button appearance-only"
                    @click="page.act('查看配送详情', row.key, 'detail-button appearance-only')"
                  >
                    {{ row.texts[22] }}
                  </button>
                </div>
              </article></template
            ><template v-if="row.variant === 2"
              ><article class="order-card pending" aria-labelledby="order-CYXD20260902002">
                <div class="order-main">
                  <div class="order-summary">
                    <div class="order-identity">
                      <p class="meta-label">{{ row.texts[0] }}</p>
                      <h2 :id="row.key + '-order-CYXD20260902002'">{{ row.texts[1] }}</h2>
                      <p class="meta-small">
                        {{ row.texts[2] }}<time>{{ row.texts[3] }}</time>
                      </p>
                    </div>
                    <div class="order-route">
                      <p class="meta-label">{{ row.texts[4] }}</p>
                      <p class="route-title">
                        {{ row.texts[5] }}<span class="route-arrow">{{ row.texts[6] }}</span
                        >{{ row.texts[7] }}
                      </p>
                      <p class="parcel-meta">
                        <img src="/delivery-assets/user-orders/package.svg" alt="" /><span>{{
                          row.texts[8]
                        }}</span
                        ><span class="weight">{{ row.texts[9] }}</span>
                      </p>
                    </div>
                    <div class="order-stage">
                      <p class="meta-label">{{ row.texts[10] }}</p>
                      <p class="stage-name">{{ row.texts[11] }}</p>
                      <p class="meta-small">
                        {{ row.texts[12] }}<time>{{ row.texts[13] }}</time>
                      </p>
                    </div>
                  </div>
                  <div
                    class="timeline-scroll"
                    tabindex="0"
                    role="group"
                    aria-label="订单 CYXD20260902002 配送进度"
                  >
                    <ol class="timeline">
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-created.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[14] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-wait.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[15] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-wait.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[16] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-wait.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[17] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-wait.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[18] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-wait.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[19] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-return.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[20] }}</span>
                      </li>
                    </ol>
                  </div>
                </div>
                <div class="order-actions">
                  <span class="status-badge"
                    ><span class="badge-circle"
                      ><img src="/delivery-assets/user-orders/badge-clock.svg" alt="" /></span
                    >{{ row.texts[21] }}</span
                  ><button
                    type="button"
                    class="detail-button appearance-only"
                    @click="page.act('查看配送详情', row.key, 'detail-button appearance-only')"
                  >
                    {{ row.texts[22] }}
                  </button>
                </div>
              </article></template
            ><template v-if="row.variant === 3"
              ><article class="order-card exception" aria-labelledby="order-CYXD20260833008">
                <div class="order-main">
                  <div class="order-summary">
                    <div class="order-identity">
                      <p class="meta-label">{{ row.texts[0] }}</p>
                      <h2 :id="row.key + '-order-CYXD20260833008'">{{ row.texts[1] }}</h2>
                      <p class="meta-small">
                        {{ row.texts[2] }}<time>{{ row.texts[3] }}</time>
                      </p>
                    </div>
                    <div class="order-route">
                      <p class="meta-label">{{ row.texts[4] }}</p>
                      <p class="route-title">
                        {{ row.texts[5] }}<span class="route-arrow">{{ row.texts[6] }}</span
                        >{{ row.texts[7] }}
                      </p>
                      <p class="parcel-meta">
                        <img src="/delivery-assets/user-orders/package.svg" alt="" /><span>{{
                          row.texts[8]
                        }}</span
                        ><span class="weight">{{ row.texts[9] }}</span>
                      </p>
                    </div>
                    <div class="order-stage">
                      <p class="meta-label">{{ row.texts[10] }}</p>
                      <p class="stage-name">{{ row.texts[11] }}</p>
                      <p class="meta-small">
                        {{ row.texts[12] }}<time>{{ row.texts[13] }}</time>
                      </p>
                    </div>
                    <p class="exception-notice">
                      <span class="notice-dot"
                        ><img src="/delivery-assets/user-orders/badge-alert.svg" alt="" /></span
                      >{{ row.texts[14] }}
                    </p>
                  </div>
                  <div
                    class="timeline-scroll"
                    tabindex="0"
                    role="group"
                    aria-label="订单 CYXD20260833008 配送进度"
                  >
                    <ol class="timeline">
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-created.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[15] }}</span>
                      </li>
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-confirm.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[16] }}</span>
                      </li>
                      <li class="timeline-step done">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-check.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[17] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-return.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[18] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-return.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[19] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-return.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[20] }}</span>
                      </li>
                      <li class="timeline-step future">
                        <span class="step-circle"
                          ><img src="/delivery-assets/user-orders/step-return.svg" alt="" /></span
                        ><span class="step-label">{{ row.texts[21] }}</span>
                      </li>
                    </ol>
                  </div>
                </div>
                <div class="order-actions">
                  <span class="status-badge"
                    ><span class="badge-circle"
                      ><img src="/delivery-assets/user-orders/badge-alert.svg" alt="" /></span
                    >{{ row.texts[22] }}</span
                  ><button
                    type="button"
                    class="detail-button appearance-only"
                    @click="page.act('查看配送详情', row.key, 'detail-button appearance-only')"
                  >
                    {{ row.texts[23] }}
                  </button>
                </div>
              </article></template
            ></template
          >
          <button
            class="load-more appearance-only"
            type="button"
            @click="page.act('加载更多订单', undefined, 'load-more appearance-only')"
          >
            加载更多订单<img src="/delivery-assets/user-send-success/chevron-down.svg" alt="" />
          </button>
        </section>
      </main>
    </div>
    <dialog
      id="logout-dialog"
      class="logout-dialog"
      aria-labelledby="logout-title"
      aria-describedby="logout-description"
      tabindex="-1"
      :ref="page.dialogRef"
      @cancel.prevent="page.close()"
    >
      <div class="dialog-content">
        <div class="logout-symbol" aria-hidden="true">
          <img src="/delivery-assets/fidelity/bccb18acc474086ed52d.svg" alt="" width="48" height="52" />
        </div>
        <h2 id="logout-title">确认退出登录?</h2>
        <p id="logout-description">
          <span class="logout-warning"
            ><span>退出后将无法查看个人订单、</span><span>配送轨迹和收件信息。</span></span
          ><span>您可随时重新登录。</span>
        </p>
        <div class="dialog-actions">
          <button
            id="cancel-logout"
            class="dialog-button cancel-button"
            type="button"
            @click="page.act('暂不退出', undefined, 'dialog-button cancel-button')"
          >
            暂不退出
          </button>
          <button
            class="dialog-button confirm-button"
            type="button"
            @click="page.act('确认退出登录', undefined, 'dialog-button confirm-button')"
          >
            <img
              src="/delivery-assets/fidelity/d796cdc4ba23d8723668.svg"
              alt=""
              width="24"
              height="26"
            /><span>确认退出登录</span>
          </button>
        </div>
      </div>
    </dialog>
  </div>
</template>
<style scoped src="./user-logout.css"></style>
