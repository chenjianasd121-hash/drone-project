<script setup lang="ts">
import { computed, ref, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import ComputerMap from '@/modules/delivery/components/ComputerMap.vue'
import { deliveryRoute } from '@/modules/delivery/maps/route'
import { ElMessage, ElMessageBox } from 'element-plus'
import { deliveryApi } from '@/modules/delivery/api/delivery'
import { createSubmission, useDeliveryQuery } from '@/modules/delivery/composables/useDeliveryQuery'
import './send-parcel-view.css'

const router = useRouter()
const route = useRoute()
const computerMap = ref<InstanceType<typeof ComputerMap>>()
const locations = useDeliveryQuery(
  () => 'locations',
  (signal) => deliveryApi.locations(signal),
  30000,
)
const errorMessage = ref('')
const submission = createSubmission()
const submitting = ref(false)
const agreement = ref(false)
const quantity = ref(1)
const weight = ref('')
const form = reactive({
  recipient: '',
  phone: '',
  station_id: '',
  node_id: '',
  package_name: '',
  package_type: '日用品',
  remark: '',
})
const station = computed(() => locations.value.value?.stations.find((s) => s.station_id === form.station_id))
const availableNodes = computed(() =>
  (locations.value.value?.nodes || []).filter(
    (n) => !('station_id' in n) || n.station_id === form.station_id,
  ),
)
const node = computed(() => availableNodes.value.find((n) => n.node_id === form.node_id))
const mapRoute = computed(() => deliveryRoute(station.value, node.value))
const routeReady = computed(() => !!station.value && !!node.value && !locations.error.value)
const validationError = computed(() => {
  const weightValue = Number(weight.value)
  if (!routeReady.value) return '请选择当前已启用的配送站和收货节点'
  if (!form.recipient.trim()) return '请输入收件人姓名'
  if (!/^1\d{10}$/.test(form.phone.trim())) return '请输入 11 位手机号'
  if (!form.package_name.trim()) return '请输入包裹名称'
  if (!form.package_type.trim()) return '请选择包裹类型'
  if (!Number.isInteger(quantity.value) || quantity.value < 1 || quantity.value > 10000)
    return '包裹数量须为 1-10000 的整数'
  if (!Number.isFinite(weightValue) || weightValue <= 0 || !/^\d+(\.\d{1,3})?$/.test(weight.value.trim()))
    return '请输入大于 0 的重量，最多保留三位小数'
  if (!agreement.value) return '请先阅读并同意安全配送服务协议'
  return ''
})
const canSubmit = computed(() => !submitting.value && !validationError.value)
let initialized = false
watch(locations.value, (value) => {
  if (!value) return
  if (!initialized) {
    form.station_id =
      typeof route.query.station === 'string'
        ? route.query.station
        : value.stations.length === 1
          ? value.stations[0]!.station_id
          : ''
    form.node_id =
      typeof route.query.node === 'string'
        ? route.query.node
        : value.nodes.length === 1
          ? value.nodes[0]!.node_id
          : ''
    initialized = true
  }
  if (!value.stations.some((s) => s.station_id === form.station_id)) form.station_id = ''
  if (!value.nodes.some((n) => n.node_id === form.node_id)) form.node_id = ''
})
watch(availableNodes, (nodes) => {
  if (!nodes.some((n) => n.node_id === form.node_id))
    form.node_id = nodes.length === 1 ? nodes[0]!.node_id : ''
})

function resetForm() {
  Object.assign(form, {
    recipient: '',
    phone: '',
    package_name: '',
    package_type: '日用品',
    remark: '',
  })
  quantity.value = 1
  weight.value = ''
  agreement.value = false
  errorMessage.value = ''
  submission.reset()
}

function validate() {
  return validationError.value
}

async function submit() {
  if (submitting.value) return
  const error = validate()
  if (error) {
    errorMessage.value = error
    return
  }

  submitting.value = true
  errorMessage.value = ''
  try {
    const body = {
      station_id: form.station_id,
      node_id: form.node_id,
      recipient_name: form.recipient.trim(),
      recipient_phone: form.phone.trim(),
      package_name: form.package_name.trim(),
      package_type: form.package_type,
      package_quantity: quantity.value,
      package_weight_kg: Number(weight.value),
      remark: form.remark.trim() || null,
    }
    const order = await deliveryApi.createOrder(body, submission.key(body))
    ElMessage.success('订单已提交，等待运营确认')
    await router.push(`/user/orders/${order.order_id}/success`)
  } catch (e) {
    errorMessage.value = e instanceof Error ? e.message : '订单提交失败，请重试'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="send-parcel-page">
    <WorkspaceHeader />

    <main class="page-shell">
      <div class="page-layout">
        <div class="form-column">
          <div class="page-intro">
            <h1>创建配送订单</h1>
            <p>选择已启用的配送站和固定收货节点，开启安全配送。</p>
          </div>
          <el-alert v-if="locations.error.value" :title="locations.error.value" type="error" :closable="false"
            ><el-button @click="locations.refresh">重新加载站点</el-button></el-alert
          >
          <el-alert
            v-else-if="
              locations.value.value &&
              (!locations.value.value.stations.length || !locations.value.value.nodes.length)
            "
            title="暂无可用配送路线，请联系运营人员"
            type="warning"
            :closable="false"
          />
          <el-alert v-if="errorMessage" :title="errorMessage" type="error" :closable="false" role="alert" />
          <form
            class="delivery-form surface"
            aria-label="创建配送订单表单"
            novalidate
            @submit.prevent="submit"
          >
            <div class="form-body">
              <section class="form-section route-section" aria-labelledby="route-title">
                <h2 id="route-title" class="step-heading"><span class="step-number">1</span>选择配送路线</h2>
                <div class="route-selectors">
                  <div class="route-column">
                    <p class="route-label">起飞配送站 <span>（已启用）</span></p>
                    <el-select
                      v-model="form.station_id"
                      @change="computerMap?.fitRoute()"
                      aria-label="起飞配送站"
                      placeholder="请选择配送站"
                      filterable
                      :loading="locations.loading.value"
                      :disabled="submitting || !!locations.error.value"
                      size="large"
                    >
                      <el-option
                        v-for="item in locations.value.value?.stations"
                        :key="item.station_id"
                        :value="item.station_id"
                        :label="`${item.station_name} (${item.station_id})`"
                      />
                    </el-select>
                  </div>
                  <div class="distance">
                    <p>固定节点配送</p>
                    <img
                      src="/delivery-assets/user-send/distance-arrow.svg"
                      alt="配送方向"
                      width="150"
                      height="26"
                    />
                  </div>
                  <div class="route-column">
                    <p class="route-label destination-label">收货节点 <span>（固定）</span></p>
                    <el-select
                      v-model="form.node_id"
                      @change="computerMap?.fitRoute()"
                      aria-label="收货节点"
                      placeholder="请选择收货节点"
                      filterable
                      :loading="locations.loading.value"
                      :disabled="submitting || !!locations.error.value"
                      size="large"
                    >
                      <el-option
                        v-for="item in availableNodes"
                        :key="item.node_id"
                        :value="item.node_id"
                        :label="`${item.node_name} (${item.node_id})`"
                      />
                    </el-select>
                  </div>
                </div>
              </section>

              <section class="form-section recipient-section" aria-labelledby="recipient-title">
                <h2 id="recipient-title" class="step-heading">
                  <span class="step-number">2</span>填写收件信息
                </h2>
                <div class="recipient-fields">
                  <div class="field recipient-name">
                    <label for="recipient-name">收件人姓名 <span class="required">*</span></label>
                    <input
                      id="recipient-name"
                      v-model="form.recipient"
                      name="recipient-name"
                      type="text"
                      placeholder="请输入收件人姓名"
                      autocomplete="off"
                      aria-required="true"
                    />
                  </div>
                  <div class="field phone-field">
                    <label for="recipient-phone">联系电话 <span class="required">*</span></label>
                    <input
                      id="recipient-phone"
                      v-model="form.phone"
                      name="recipient-phone"
                      type="tel"
                      placeholder="请输入联系电话"
                      autocomplete="off"
                      aria-required="true"
                    />
                  </div>
                  <div class="field parcel-field">
                    <label for="parcel-name">包裹名称 <span class="required">*</span></label>
                    <input
                      id="parcel-name"
                      v-model="form.package_name"
                      name="parcel-name"
                      type="text"
                      placeholder="请输入包裹名称"
                      maxlength="200"
                      autocomplete="off"
                      aria-required="true"
                    />
                  </div>
                  <div class="field parcel-type-field">
                    <label>包裹类型 <span class="required">*</span></label>
                    <el-select v-model="form.package_type" aria-label="包裹类型" size="large"
                      ><el-option
                        v-for="kind in ['日用品', '文具', '食品', '其他轻小件']"
                        :key="kind"
                        :label="kind"
                        :value="kind"
                    /></el-select>
                  </div>
                  <div class="quantity-weight">
                    <div class="quantity-field">
                      <label for="quantity">数量 <span class="required">*</span></label>
                      <div class="quantity-control">
                        <button
                          id="decrease-quantity"
                          type="button"
                          aria-label="减少数量"
                          @click="quantity = Math.max(1, quantity - 1)"
                        >
                          <img
                            src="/delivery-assets/user-send/quantity-minus.svg"
                            alt=""
                            width="20"
                            height="20"
                          />
                        </button>
                        <input
                          id="quantity"
                          v-model.number="quantity"
                          name="quantity"
                          type="number"
                          min="1"
                          step="1"
                          aria-required="true"
                          inputmode="numeric"
                        />
                        <button
                          id="increase-quantity"
                          type="button"
                          aria-label="增加数量"
                          @click="quantity += 1"
                        >
                          <img
                            src="/delivery-assets/user-send/quantity-plus.svg"
                            alt=""
                            width="20"
                            height="20"
                          />
                        </button>
                      </div>
                    </div>
                    <div class="weight-field">
                      <label for="weight">重量 <span class="required">*</span></label>
                      <div class="weight-control">
                        <input
                          id="weight"
                          v-model="weight"
                          name="weight"
                          type="text"
                          inputmode="decimal"
                          placeholder="请输入重量"
                          aria-required="true"
                          aria-describedby="weight-unit"
                        />
                        <span id="weight-unit">kg</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="notes-field">
                  <label for="notes">备注</label>
                  <textarea
                    id="notes"
                    v-model="form.remark"
                    name="notes"
                    rows="2"
                    placeholder="选填，如有特殊说明请填写"
                  ></textarea>
                </div>
              </section>

              <section class="confirmation-section" aria-labelledby="confirmation-title">
                <h2 id="confirmation-title" class="step-heading">
                  <span class="step-number">3</span>配送确认
                </h2>
                <p class="delivery-limit">
                  <img src="/delivery-assets/user-send/info.svg" alt="" width="22" height="22" />
                  <span>仅支持轻小件，具体上限以站点配置为准</span>
                </p>
                <div class="agreement">
                  <input id="agreement" v-model="agreement" name="agreement" type="checkbox" />
                  <div>
                    <label for="agreement">我已阅读并同意</label>
                    <button
                      class="agreement-link"
                      type="button"
                      @click="
                        ElMessageBox.alert(
                          '请如实填写收件人与包裹信息，不得寄递易燃、易爆、腐蚀性等危险或违禁物品。配送目的地限平台已启用的固定节点。',
                          '安全配送服务协议',
                          { confirmButtonText: '我已阅读' },
                        )
                      "
                    >
                      《安全配送服务协议》
                    </button>
                    <label for="agreement">，保证所寄物品符合安全寄递要求。</label>
                  </div>
                </div>
              </section>
            </div>
            <div class="form-actions">
              <button class="cancel-button" type="button" @click="resetForm">取消</button>
              <button class="submit-button" type="submit" :disabled="!canSubmit">
                {{ submitting ? '提交中…' : '提交订单' }}
              </button>
            </div>
          </form>
        </div>

        <div class="preview-column">
          <section class="map-panel surface" aria-labelledby="map-title">
            <h2 id="map-title">配送路线预览</h2>
            <div class="route-map" role="group" aria-label="按站点与节点经纬度显示的配送路线">
              <ComputerMap ref="computerMap" :route="mapRoute" />
              <div class="map-legend" aria-label="地图图例">
                <div>
                  <img
                    src="/delivery-assets/user-send/legend-origin.svg"
                    alt=""
                    width="18"
                    height="18"
                  /><span>起飞站点</span>
                </div>
                <div>
                  <img
                    src="/delivery-assets/user-send/legend-destination.svg"
                    alt=""
                    width="18"
                    height="18"
                  /><span>收货节点</span>
                </div>
                <div>
                  <img src="/delivery-assets/user-send/legend-route.svg" alt="" width="25" height="12" /><span
                    >直线预览</span
                  >
                </div>
              </div>
            </div>
          </section>
          <section class="instructions-panel surface" aria-labelledby="instructions-title">
            <h2 id="instructions-title">配送说明</h2>
            <div class="instruction">
              <img src="/delivery-assets/user-send/instruction-shield.svg" alt="" width="40" height="40" />
              <div>
                <h3>固定节点配送</h3>
                <p>包裹将投递至预设的固定收货节点，请确保节点可正常使用。</p>
              </div>
            </div>
            <div class="instruction">
              <img src="/delivery-assets/user-send/instruction-operator.svg" alt="" width="40" height="40" />
              <div>
                <h3>运营人员人工确认</h3>
                <p>站点运营人员将对订单进行人工确认并安排配送。</p>
              </div>
            </div>
            <div class="instruction">
              <img
                src="/delivery-assets/user-send/instruction-inspection.svg"
                alt=""
                width="40"
                height="40"
              />
              <div>
                <h3>起飞前安全检查</h3>
                <p>无人机起飞前将进行设备与环境安全检查，确保 flight 安全。</p>
              </div>
            </div>
            <div class="instruction">
              <img src="/delivery-assets/user-send/instruction-sync.svg" alt="" width="40" height="40" />
              <div>
                <h3>任务状态实时同步</h3>
                <p>订单状态将实时更新，可在“配送追踪”中查看进度。</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>
