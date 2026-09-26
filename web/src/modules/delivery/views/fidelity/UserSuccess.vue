<script setup lang="ts">
import ComputerMap from '@/modules/delivery/components/ComputerMap.vue'
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useUserOrder } from '@/modules/delivery/composables/useUserPages'
import { formatOrderNumber } from '@/modules/delivery/utils/order-number'
const live = useUserOrder()
</script>
<template>
  <div class="fidelity-page fidelity-user-success" data-fidelity="user-success">
    <WorkspaceHeader role="USER" />
    <main>
      <p v-if="live.result.error.value" class="restore-feedback" role="alert">
        {{ live.result.error.value }}
      </p>
      <section class="success-card" aria-labelledby="success-title">
        <div class="order-content">
          <div class="success-summary">
            <img
              class="success-art"
              src="/delivery-assets/user-send-success/success-badge.svg"
              width="239"
              height="169"
              alt=""
            />
            <div class="success-copy">
              <h1 id="success-title">
                {{
                  live.order.value
                    ? '订单提交成功'
                    : live.result.error.value
                      ? '订单暂不可用'
                      : '正在读取订单'
                }}
              </h1>
              <p>
                {{
                  live.order.value
                    ? '您的配送订单已创建，当前状态：' + live.orderLabels[live.order.value.status]
                    : '正在确认订单信息'
                }}
              </p>
            </div>
          </div>
          <dl class="order-details" aria-label="订单信息">
            <div class="detail-row">
              <dt>
                <img
                  src="/delivery-assets/user-send-success/order-number.svg"
                  width="36"
                  height="36"
                  alt=""
                /><span>订单号</span>
              </dt>
              <dd class="order-number" :title="live.order.value?.order_no || ''">
                {{ formatOrderNumber(live.order.value?.order_no, live.order.value?.created_at) }}
              </dd>
            </div>
            <div class="detail-row route-row">
              <dt>
                <img
                  src="/delivery-assets/user-send-success/delivery-route.svg"
                  width="36"
                  height="36"
                  alt=""
                /><span>配送路线</span>
              </dt>
              <dd class="route-value">
                <span>{{ live.station.value?.station_name || live.order.value?.station_id || '--' }}</span
                ><span class="route-arrow" aria-label="至">→</span
                ><span>{{ live.node.value?.node_name || live.order.value?.node_id || '--' }}</span>
              </dd>
            </div>
            <div class="detail-row">
              <dt>
                <img
                  src="/delivery-assets/user-send-success/distance.svg"
                  width="36"
                  height="36"
                  alt=""
                /><span>预计配送距离</span>
              </dt>
              <dd class="distance-value">--</dd>
            </div>
            <div class="detail-row">
              <dt>
                <img src="/delivery-assets/user-send-success/parcel.svg" width="36" height="40" alt="" /><span
                  >包裹</span
                >
              </dt>
              <dd class="parcel-value">
                {{ live.order.value?.package_name || '--' }} <span>/</span>
                {{ live.order.value?.package_quantity ?? '--' }} 件 <span>/</span>
                {{ live.order.value?.package_weight_kg ?? '--' }} kg
              </dd>
            </div>
          </dl>
          <div class="next-step">
            <img
              class="operator-icon"
              src="/delivery-assets/user-send-success/operator.svg"
              width="30"
              height="29"
              alt=""
            />
            <span>下一步：运营人员确认</span>
            <span class="next-flight">
              <img
                class="next-arrow"
                src="/delivery-assets/user-send-success/next-arrow.svg"
                width="34"
                height="20"
                alt="然后"
              />
              <span>无人机起飞</span>
              <img
                class="mini-drone"
                src="/delivery-assets/user-send-success/mini-drone.svg"
                width="43"
                height="31"
                alt=""
              />
            </span>
          </div>
          <div class="order-actions">
            <button
              class="primary-button"
              type="button"
              :disabled="!live.order.value"
              @click="live.router.push({ path: '/user/orders', query: { order: live.id.value } })"
            >
              查看配送进度
            </button>
            <button class="secondary-button" type="button" @click="live.router.push('/user/send')">
              再寄一单
            </button>
          </div>
        </div>
        <figure class="map-stage" aria-label="订单配送路线预览">
          <ComputerMap
            :scene="live.mapScene.value"
            :status-text="live.mapTrack.status.value"
            :route-padding="[220, 130, 105, 110]"
          />
          <figcaption class="map-legend">
            <span
              ><img
                src="/delivery-assets/user-send-success/legend-origin.svg"
                width="24"
                height="28"
                alt=""
              />起飞站点</span
            >
            <span
              ><img
                src="/delivery-assets/user-send-success/legend-node.svg"
                width="24"
                height="24"
                alt=""
              />收货节点</span
            >
            <span
              ><img
                src="/delivery-assets/user-send-success/legend-route.svg"
                width="28"
                height="12"
                alt=""
              />直线预览</span
            >
          </figcaption>
        </figure>
      </section>
    </main>
  </div>
</template>
<style scoped src="./user-success.css"></style>
<style scoped>
.restore-feedback {
  color: #b52d2d;
  padding: 10px 0;
}
.order-number,
.route-value,
.parcel-value {
  overflow-wrap: anywhere;
}
</style>
