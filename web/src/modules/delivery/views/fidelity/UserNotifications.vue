<script setup lang="ts">
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import UserAccountSidebar from '@/modules/delivery/components/UserAccountSidebar.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
const page = useFidelityPage('user-notifications')

function navigateSidebar(label: string) {
  void page.act(label, undefined, 'sidebar-link')
}
</script>
<template>
  <div class="fidelity-page fidelity-user-notifications" data-fidelity="user-notifications">
    <WorkspaceHeader role="USER" />
    <main class="account-layout">
      <UserAccountSidebar
        active="notifications"
        :display-name="page.display('张同学')"
        @navigate="navigateSidebar"
      />
      <div class="messages-page">
        <div class="page-heading">
          <div class="page-intro">
            <h1>
              <img
                src="/delivery-assets/user-profile/bell-orange.svg"
                alt=""
                width="26"
                height="26"
              />消息通知
            </h1>
            <p>查看本人订单状态、配送进度、系统提醒与服务公告。</p>
          </div>
          <div class="read-actions">
            <span>{{ page.unreadCount.value }}条未读</span
            ><button class="mark-all" type="button" @click="page.act('全部标为已读', undefined, 'mark-all')">
              全部标为已读
            </button>
          </div>
        </div>

        <div class="messages-grid">
          <section class="message-panel surface" aria-label="消息通知列表">
            <div class="message-toolbar">
              <div class="category-tabs" aria-label="消息分类">
                <button
                  type="button"
                  class="category active"
                  aria-current="true"
                  @click="page.act('全部 12', undefined, 'category active')"
                >
                  全部 <span>12</span></button
                ><button
                  type="button"
                  class="category"
                  @click="page.act('订单通知 4', undefined, 'category')"
                >
                  订单通知 <span>4</span></button
                ><button
                  type="button"
                  class="category"
                  @click="page.act('配送通知 5', undefined, 'category')"
                >
                  配送通知 <span>5</span></button
                ><button
                  type="button"
                  class="category"
                  @click="page.act('系统消息 3', undefined, 'category')"
                >
                  系统消息 <span>3</span>
                </button>
              </div>
              <button
                class="status-filter"
                type="button"
                @click="page.act('全部状态', undefined, 'status-filter')"
              >
                全部状态<img
                  src="/delivery-assets/user-send/chevron-down.svg"
                  alt=""
                  width="16"
                  height="16"
                />
              </button>
            </div>

            <div class="group-heading">
              <h2>未读通知</h2>
              <span>共{{ page.unreadCount.value }}条未读</span>
            </div>
            <div class="unread-list">
              <template v-for="row in page.rows('g0')" :key="row.key"
                ><template v-if="row.variant === 0"
                  ><article :class="page.recordClass(row)">
                    <div class="message-icon flight">
                      <img class="app-logo" src="/logo.png" alt="" width="32" height="32" />
                    </div>
                    <div class="message-copy">
                      <div class="message-title">
                        <h3>{{ row.texts[0] }}</h3>
                        <span class="status-badge delivering">{{ row.texts[1] }}</span>
                      </div>
                      <p>{{ row.texts[2] }}</p>
                      <p class="order-number">{{ row.texts[3] }}</p>
                    </div>
                    <div class="message-meta">
                      <time>{{ row.texts[4] }}</time
                      ><span class="unread-dot" aria-label="未读"></span
                      ><button
                        class="message-action"
                        type="button"
                        @click="page.act('查看配送进度', row.key, 'message-action')"
                      >
                        {{ row.texts[5] }}
                      </button>
                    </div>
                  </article></template
                ><template v-if="row.variant === 1"
                  ><article :class="page.recordClass(row)">
                    <div class="message-icon order">
                      <img
                        src="/delivery-assets/user-notifications/notice-order.svg"
                        alt=""
                        width="31"
                        height="31"
                      />
                    </div>
                    <div class="message-copy">
                      <div class="message-title">
                        <h3>{{ row.texts[0] }}</h3>
                        <span class="status-badge confirmed">{{ row.texts[1] }}</span>
                      </div>
                      <p>{{ row.texts[2] }}</p>
                      <p class="order-number">{{ row.texts[3] }}</p>
                    </div>
                    <div class="message-meta">
                      <time>{{ row.texts[4] }}</time
                      ><span class="unread-dot" aria-label="未读"></span
                      ><button
                        class="message-action"
                        type="button"
                        @click="page.act('查看订单', row.key, 'message-action')"
                      >
                        {{ row.texts[5] }}
                      </button>
                    </div>
                  </article></template
                ><template v-if="row.variant === 2"
                  ><article :class="page.recordClass(row)">
                    <div class="message-icon announcement">
                      <img
                        src="/delivery-assets/user-notifications/notice-announcement.svg"
                        alt=""
                        width="30"
                        height="30"
                      />
                    </div>
                    <div class="message-copy">
                      <div class="message-title">
                        <h3>{{ row.texts[0] }}</h3>
                        <span class="status-badge announcement">{{ row.texts[1] }}</span>
                      </div>
                      <p>{{ row.texts[2] }}</p>
                    </div>
                    <div class="message-meta">
                      <time>{{ row.texts[3] }}</time
                      ><span class="unread-dot" aria-label="未读"></span
                      ><button
                        class="message-action"
                        type="button"
                        @click="page.act('查看服务站点', row.key, 'message-action')"
                      >
                        {{ row.texts[4] }}
                      </button>
                    </div>
                  </article></template
                ></template
              >
            </div>

            <div class="group-heading earlier-heading">
              <h2>更早</h2>
              <span>共9条</span>
            </div>
            <div class="earlier-list">
              <template v-for="row in page.rows('g1')" :key="row.key"
                ><template v-if="row.variant === 0"
                  ><article :class="page.recordClass(row)">
                    <img
                      class="earlier-icon"
                      src="/delivery-assets/user-profile/verified.svg"
                      alt=""
                      width="30"
                      height="30"
                    />
                    <div class="message-copy">
                      <div class="message-title">
                        <h3>{{ row.texts[0] }}</h3>
                        <span class="status-badge completed">{{ row.texts[1] }}</span>
                      </div>
                      <p>{{ row.texts[2] }}</p>
                    </div>
                    <div class="message-meta">
                      <time>{{ row.texts[3] }}</time
                      ><button
                        class="message-action"
                        type="button"
                        @click="page.act('查看详情', row.key, 'message-action')"
                      >
                        {{ row.texts[4] }}
                      </button>
                    </div>
                  </article></template
                ><template v-if="row.variant === 1"
                  ><article :class="page.recordClass(row)">
                    <img
                      class="earlier-icon"
                      src="/delivery-assets/user-notifications/notice-parcel.svg"
                      alt=""
                      width="30"
                      height="30"
                    />
                    <div class="message-copy">
                      <div class="message-title">
                        <h3>{{ row.texts[0] }}</h3>
                      </div>
                      <p>{{ row.texts[1] }}</p>
                    </div>
                    <div class="message-meta">
                      <time>{{ row.texts[2] }}</time
                      ><button
                        class="message-action"
                        type="button"
                        @click="page.act('查看详情', row.key, 'message-action')"
                      >
                        {{ row.texts[3] }}
                      </button>
                    </div>
                  </article></template
                ><template v-if="row.variant === 2"
                  ><article :class="page.recordClass(row)">
                    <img
                      class="earlier-icon"
                      src="/delivery-assets/user-notifications/notice-cancelled.svg"
                      alt=""
                      width="30"
                      height="30"
                    />
                    <div class="message-copy">
                      <div class="message-title">
                        <h3>{{ row.texts[0] }}</h3>
                        <span class="status-badge cancelled">{{ row.texts[1] }}</span>
                      </div>
                      <p>{{ row.texts[2] }}</p>
                    </div>
                    <div class="message-meta">
                      <time>{{ row.texts[3] }}</time
                      ><button
                        class="message-action"
                        type="button"
                        @click="page.act('查看详情', row.key, 'message-action')"
                      >
                        {{ row.texts[4] }}
                      </button>
                    </div>
                  </article></template
                ><template v-if="row.variant === 3"
                  ><article :class="page.recordClass(row)">
                    <img
                      class="earlier-icon"
                      src="/delivery-assets/user-notifications/notice-delay.svg"
                      alt=""
                      width="30"
                      height="30"
                    />
                    <div class="message-copy">
                      <div class="message-title">
                        <h3>{{ row.texts[0] }}</h3>
                        <span class="status-badge delayed">{{ row.texts[1] }}</span>
                      </div>
                      <p>{{ row.texts[2] }}</p>
                    </div>
                    <div class="message-meta">
                      <time datetime="2026-09-01T14:20">{{ row.texts[3] }}</time
                      ><button
                        class="message-action"
                        type="button"
                        @click="page.act('查看详情', row.key, 'message-action')"
                      >
                        {{ row.texts[4] }}
                      </button>
                    </div>
                  </article></template
                ></template
              >
            </div>

            <div class="list-footer">
              <span class="total-count">共12条通知</span>
              <div class="pagination" aria-label="分页">
                <button class="page-size" type="button" @click="page.act('10条/页', undefined, 'page-size')">
                  10条/页<img
                    src="/delivery-assets/user-profile/chevron-right.svg"
                    alt=""
                    width="16"
                    height="16"
                  /></button
                ><button
                  class="previous-page"
                  type="button"
                  disabled="true"
                  @click="page.act('上一页', undefined, 'previous-page')"
                >
                  <img
                    src="/delivery-assets/user-profile/chevron-right.svg"
                    class="chevron-left"
                    alt=""
                    width="16"
                    height="16"
                  />上一页</button
                ><button
                  class="page-number current"
                  type="button"
                  aria-current="page"
                  @click="page.act('1', undefined, 'page-number current')"
                >
                  1</button
                ><button class="page-number" type="button" @click="page.act('2', undefined, 'page-number')">
                  2</button
                ><button class="next-page" type="button" @click="page.act('下一页', undefined, 'next-page')">
                  下一页
                </button>
              </div>
            </div>
            <p class="list-note">仅保留与当前账号相关的订单、配送和系统通知。</p>
          </section>

          <aside class="preferences-panel surface" aria-labelledby="preferences-title">
            <h2 id="preferences-title">
              <img
                src="/delivery-assets/user-notifications/bell-active.svg"
                alt=""
                width="27"
                height="27"
              />通知偏好
            </h2>
            <div class="preference-row">
              <div class="preference-copy">
                <h3 id="order-label">订单状态通知</h3>
                <p id="order-description">接收订单确认、完成等状态提醒</p>
              </div>
              <button
                class="switch"
                type="button"
                role="switch"
                aria-checked="true"
                aria-labelledby="order-label"
                aria-describedby="order-description"
                @click="page.act('', undefined, 'switch')"
              >
                <span></span>
              </button>
            </div>
            <div class="preference-row">
              <div class="preference-copy">
                <h3 id="progress-label">配送进度通知</h3>
                <p id="progress-description">接收配送起飞、到达等进度提醒</p>
              </div>
              <button
                class="switch"
                type="button"
                role="switch"
                aria-checked="true"
                aria-labelledby="progress-label"
                aria-describedby="progress-description"
                @click="page.act('', undefined, 'switch')"
              >
                <span></span>
              </button>
            </div>
            <div class="preference-row">
              <div class="preference-copy">
                <h3 id="announcements-label">服务公告通知</h3>
                <p id="announcements-description">接收服务站公告与运营通知</p>
              </div>
              <button
                class="switch"
                type="button"
                role="switch"
                aria-checked="true"
                aria-labelledby="announcements-label"
                aria-describedby="announcements-description"
                @click="page.act('', undefined, 'switch')"
              >
                <span></span>
              </button>
            </div>
            <p class="security-note">账号安全通知不可关闭。</p>
            <button
              class="settings-link"
              type="button"
              @click="page.act('前往通知设置', undefined, 'settings-link')"
            >
              前往通知设置<img
                src="/delivery-assets/user-notifications/chevron-orange.svg"
                alt=""
                width="20"
                height="20"
              />
            </button>
          </aside>
        </div>
      </div>
    </main>
  </div>
</template>
<style scoped src="./user-notifications.css"></style>
