<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'

const props = withDefaults(defineProps<{ open: boolean; top?: number }>(), { top: 102 })
const emit = defineEmits<{ close: [] }>()
const page = useFidelityPage('ops-notifications')
const closeButton = ref<HTMLButtonElement>()

function close() {
  emit('close')
}

function handleKeydown(event: KeyboardEvent) {
  if (props.open && event.key === 'Escape') close()
}

watch(
  () => props.open,
  async (open) => {
    if (!open) return
    await nextTick()
    closeButton.value?.focus({ preventScroll: true })
  },
)

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition name="ops-notifications">
      <div
        v-if="open"
        class="ops-notifications-host"
        data-fidelity="ops-notifications"
        :style="{ '--notifications-top': `${top}px` }"
      >
        <aside
          class="notifications-drawer"
          id="notifications-drawer"
          role="dialog"
          aria-modal="false"
          aria-labelledby="notifications-title"
        >
          <div class="drawer-header">
            <div class="drawer-heading">
              <h2 id="notifications-title">消息通知</h2>
              <button
                ref="closeButton"
                id="close-notifications"
                class="close-button"
                type="button"
                aria-label="关闭消息通知"
                @click="close"
              >
                <img src="/delivery-assets/ops-workbench-notifications/close.svg" alt="" />
              </button>
            </div>
            <div class="drawer-summary">
              <span>{{ page.unreadCount.value }}条未读</span>
              <button type="button" @click="page.act('全部标为已读', undefined, '')">全部标为已读</button>
            </div>
            <div class="notification-tabs" role="tablist" aria-label="消息分类">
              <button
                class="active"
                role="tab"
                aria-selected="true"
                type="button"
                @click="page.act('全部 8', undefined, 'active')"
              >
                全部&#160; 8
              </button>
              <button
                role="tab"
                aria-selected="false"
                type="button"
                @click="page.act('任务通知 5', undefined, '')"
              >
                任务通知&#160; 5
              </button>
              <button
                role="tab"
                aria-selected="false"
                type="button"
                @click="page.act('异常告警 3', undefined, '')"
              >
                异常告警&#160; 3
              </button>
            </div>
          </div>

          <div class="notification-scroll" tabindex="0" aria-label="通知列表">
            <div class="unread-list">
              <template v-for="row in page.rows('g2')" :key="row.key">
                <article v-if="row.variant === 0" :class="page.recordClass(row)">
                  <div class="notice-icon warning">
                    <img src="/delivery-assets/ops-workbench-notifications/notice-warning.svg" alt="" />
                  </div>
                  <div class="notice-content">
                    <div class="notice-title">
                      <h3>{{ row.texts[0] }}</h3>
                      <span class="notice-badge">{{ row.texts[1] }}</span>
                    </div>
                    <p class="notice-copy">{{ row.texts[2] }}<br />{{ row.texts[3] }}</p>
                    <div class="notice-footer">
                      <span class="notice-meta">{{ row.texts[4] }}</span>
                      <button type="button" @click="page.act('查看异常', row.key, '')">
                        {{ row.texts[5] }}
                      </button>
                    </div>
                  </div>
                  <span class="unread-dot" aria-label="未读"></span>
                </article>

                <article v-else-if="row.variant === 1" :class="page.recordClass(row)">
                  <div class="notice-icon order">
                    <img src="/delivery-assets/ops-workbench-notifications/notice-order.svg" alt="" />
                  </div>
                  <div class="notice-content">
                    <div class="notice-title">
                      <h3>{{ row.texts[0] }}</h3>
                      <span class="notice-badge">{{ row.texts[1] }}</span>
                    </div>
                    <p class="notice-copy">{{ row.texts[2] }}<br />{{ row.texts[3] }}</p>
                    <div class="notice-footer">
                      <span class="notice-meta">{{ row.texts[4] }}</span>
                      <button type="button" @click="page.act('前往调度', row.key, '')">
                        {{ row.texts[5] }}
                      </button>
                    </div>
                  </div>
                  <span class="unread-dot" aria-label="未读"></span>
                </article>

                <article v-else-if="row.variant === 2" :class="page.recordClass(row)">
                  <div class="notice-icon pin">
                    <img src="/delivery-assets/ops-workbench-notifications/notice-pin.svg" alt="" />
                  </div>
                  <div class="notice-content">
                    <div class="notice-title">
                      <h3>{{ row.texts[0] }}</h3>
                      <span class="notice-badge">{{ row.texts[1] }}</span>
                    </div>
                    <p class="notice-copy">{{ row.texts[2] }}<br />{{ row.texts[3] }}</p>
                    <div class="notice-footer">
                      <span class="notice-meta">{{ row.texts[4] }}</span>
                      <button type="button" @click="page.act('查看任务', row.key, '')">
                        {{ row.texts[5] }}
                      </button>
                    </div>
                  </div>
                  <span class="unread-dot" aria-label="未读"></span>
                </article>
              </template>
            </div>

            <div class="earlier-label"><span>更早</span></div>
            <div class="earlier-list">
              <template v-for="row in page.rows('g3')" :key="row.key">
                <article v-if="row.variant === 0" :class="page.recordClass(row)">
                  <div class="notice-icon heart">
                    <img src="/delivery-assets/ops-workbench-notifications/notice-heart.svg" alt="" />
                  </div>
                  <div class="notice-content">
                    <h3>{{ row.texts[0] }}</h3>
                    <p class="notice-copy">{{ row.texts[1] }}</p>
                    <p class="notice-meta">{{ row.texts[2] }}</p>
                  </div>
                </article>

                <article v-else-if="row.variant === 1" :class="page.recordClass(row)">
                  <div class="notice-icon mission">
                    <img src="/delivery-assets/ops-workbench-notifications/notice-mission.svg" alt="" />
                  </div>
                  <div class="notice-content">
                    <h3>{{ row.texts[0] }}</h3>
                    <p class="notice-copy">{{ row.texts[1] }}<br />{{ row.texts[2] }}</p>
                    <p class="notice-meta">{{ row.texts[3] }}</p>
                  </div>
                </article>

                <article v-else-if="row.variant === 2" :class="page.recordClass(row)">
                  <div class="notice-icon complete">
                    <img src="/delivery-assets/ops-workbench-notifications/notice-complete.svg" alt="" />
                  </div>
                  <div class="notice-content">
                    <h3>{{ row.texts[0] }}</h3>
                    <p class="notice-copy">{{ row.texts[1] }}<br />{{ row.texts[2] }}</p>
                    <p class="notice-meta">{{ row.texts[3] }}</p>
                  </div>
                </article>
              </template>
            </div>
          </div>

          <div class="notification-settings">
            <button type="button" @click="page.act('通知设置', undefined, '')">
              <img src="/delivery-assets/ops-workbench-notifications/settings.svg" alt="" />通知设置
            </button>
          </div>
          <div class="drawer-actions">
            <button
              class="clear-button"
              type="button"
              @click="page.act('清除已读', undefined, 'clear-button')"
            >
              清除已读
            </button>
            <button
              class="all-button"
              type="button"
              @click="page.act('查看全部通知', undefined, 'all-button')"
            >
              查看全部通知
            </button>
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped src="./ops-notifications-drawer.css"></style>
