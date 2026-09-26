<script setup lang="ts">
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
const page = useFidelityPage('user-error')
</script>
<template>
  <div class="fidelity-page fidelity-user-error" data-fidelity="user-error">
    <WorkspaceHeader role="USER" />
    <main>
      <div class="page-layout">
        <div class="order-column">
          <h1>创建配送订单</h1>
          <p class="intro">选择已启用的配送站和固定收货节点，开启安全配送。</p>
          <div class="error-summary" role="alert" v-show="!page.errorCanSubmit.value">
            <img src="/delivery-assets/user-send-error/error-circle.svg" width="24" height="24" alt="" /><span
              >请先修正以下 3 处问题再提交订单。</span
            >
          </div>
          <form
            class="order-form"
            novalidate="true"
            aria-label="配送订单校验错误状态"
            @submit.prevent="page.submit()"
          >
            <section class="form-section route-section" aria-labelledby="route-title">
              <h2 id="route-title"><span class="step-number">1</span>选择配送路线</h2>
              <div class="route-fields">
                <div class="route-field">
                  <div class="route-label" id="origin-label">起飞配送站 <span>（已启用）</span></div>
                  <button
                    class="station-select"
                    type="button"
                    aria-labelledby="origin-label origin-value"
                    @click="page.act('学校配送服务站', undefined, 'station-select')"
                  >
                    <img
                      class="selector-station"
                      src="/delivery-assets/user-send-error/selector-station.svg"
                      width="60"
                      height="50"
                      alt=""
                    /><span id="origin-value">学校配送服务站</span
                    ><img
                      class="selector-chevron"
                      src="/delivery-assets/user-send-success/chevron-down.svg"
                      width="15"
                      height="15"
                      alt=""
                    />
                  </button>
                </div>
                <div class="distance">
                  <span>预计配送距离</span><strong>5.6 km</strong
                  ><img
                    src="/delivery-assets/user-send-error/distance-arrow.svg"
                    width="151"
                    height="25"
                    alt="至"
                  />
                </div>
                <div class="route-field destination-field">
                  <div class="route-label" id="node-label">收货节点 <span>（固定）</span></div>
                  <button
                    class="station-select node-select"
                    type="button"
                    aria-labelledby="node-label node-value"
                    aria-describedby="node-error"
                    :aria-invalid="page.errorBad('node')"
                    :class="{ invalid: page.errorBad('node') }"
                    @click="
                      page.act(
                        'NODE-003教工之家收货点 已停用',
                        undefined,
                        'station-select invalid node-select',
                      )
                    "
                  >
                    <img
                      class="selector-pad"
                      src="/delivery-assets/user-send-error/selector-pad.svg"
                      width="58"
                      height="42"
                      alt=""
                    /><span class="node-value" id="node-value"
                      ><span class="node-code">{{ page.form['node-active'] ? 'NODE-001' : 'NODE-003' }}</span
                      ><span class="node-name"
                        >{{ page.form['node-active'] ? '宿舍区智能收货垫 ' : '教工之家收货点 '
                        }}<span class="status-tag">{{
                          page.form['node-active'] ? '已启用' : '已停用'
                        }}</span></span
                      ></span
                    ><img
                      class="selector-chevron"
                      src="/delivery-assets/user-send-success/chevron-down.svg"
                      width="15"
                      height="15"
                      alt=""
                    />
                  </button>
                  <p class="error-message" id="node-error" v-show="page.errorBad('node')">
                    该收货节点当前已停用，请选择其他已启用节点。
                  </p>
                </div>
              </div>
            </section>
            <section class="form-section recipient-section" aria-labelledby="recipient-title">
              <h2 id="recipient-title"><span class="step-number">2</span>填写收件信息</h2>
              <div class="contact-fields">
                <div class="form-field name-field">
                  <label for="recipient">收件人姓名 <span class="required">*</span></label>
                  <div class="field-control">
                    <input
                      class=""
                      id="recipient"
                      name="recipient"
                      placeholder="请输入收件人姓名"
                      autocomplete="off"
                      aria-describedby="name-error"
                      :aria-invalid="page.errorBad('recipient')"
                      :class="{ invalid: page.errorBad('recipient') }"
                      v-model="page.form['recipient']"
                      data-field="recipient"
                    />
                    <p class="error-message" id="name-error" v-show="page.errorBad('recipient')">
                      请填写收件人姓名
                    </p>
                  </div>
                </div>
                <div class="form-field phone-field">
                  <label for="phone">联系电话 <span class="required">*</span></label>
                  <div class="field-control">
                    <input
                      class=""
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="请输入联系电话"
                      autocomplete="off"
                      aria-describedby="phone-error"
                      :aria-invalid="page.errorBad('phone')"
                      :class="{ invalid: page.errorBad('phone') }"
                      v-model="page.form['phone']"
                      data-field="phone"
                    />
                    <p class="error-message" id="phone-error" v-show="page.errorBad('phone')">
                      请填写正确的11位手机号
                    </p>
                  </div>
                </div>
              </div>
              <div class="parcel-fields">
                <div class="form-field parcel-field">
                  <label for="parcel">包裹名称/类型 <span class="required">*</span></label>
                  <div class="field-control">
                    <input
                      id="parcel"
                      name="parcel"
                      placeholder="请输入包裹名称或类型"
                      autocomplete="off"
                      v-model="page.form['parcel']"
                      data-field="parcel"
                    />
                  </div>
                </div>
                <div class="measurements">
                  <div class="measurement-controls">
                    <div class="quantity-field">
                      <label for="quantity">数量 <span class="required">*</span></label>
                      <div class="stepper">
                        <button type="button" aria-label="减少数量" @click="page.act('−', undefined, '')">
                          −</button
                        ><input
                          id="quantity"
                          name="quantity"
                          inputmode="numeric"
                          readonly="true"
                          aria-label="数量"
                          v-model="page.form['quantity']"
                          data-field="quantity"
                        /><button type="button" aria-label="增加数量" @click="page.act('+', undefined, '')">
                          +
                        </button>
                      </div>
                    </div>
                    <div class="weight-field">
                      <label for="weight">重量 <span class="required">*</span></label>
                      <div
                        class="weight-control"
                        :aria-invalid="page.errorBad('weight')"
                        :class="{ invalid: page.errorBad('weight') }"
                      >
                        <input
                          id="weight"
                          name="weight"
                          inputmode="decimal"
                          aria-describedby="weight-error"
                          :aria-invalid="page.errorBad('weight')"
                          v-model="page.form['weight']"
                          data-field="weight"
                        /><span>kg</span>
                      </div>
                    </div>
                  </div>
                  <p class="error-message weight-error" id="weight-error" v-show="page.errorBad('weight')">
                    超出重量限制：本航线仅支持轻小件<br />（上限 2.0 kg），请减轻包裹或拆分寄件。
                  </p>
                </div>
              </div>
              <div class="form-field notes-field">
                <label for="notes">备注</label
                ><textarea
                  id="notes"
                  name="notes"
                  placeholder="选填，如有特殊说明请填写"
                  v-model="page.textField('notes').value"
                  data-field="notes"
                ></textarea>
              </div>
            </section>
            <section class="form-section confirmation-section" aria-labelledby="confirmation-title">
              <h2 id="confirmation-title"><span class="step-number">3</span>配送确认</h2>
              <p class="weight-notice">
                <img
                  src="/delivery-assets/user-send-error/info-circle.svg"
                  width="24"
                  height="24"
                  alt=""
                /><span>仅支持轻小件，具体上限以站点配置为准</span>
              </p>
              <label class="agreement" for="agreement"
                ><input
                  type="checkbox"
                  id="agreement"
                  aria-describedby="agreement-error"
                  :aria-invalid="page.errorBad('agreement')"
                  v-model="page.form['agreement']"
                  data-field="agreement"
                /><span
                  >我已阅读并同意
                  <span class="agreement-name">《安全配送服务协议》</span
                  >，保证所寄物品符合安全寄递要求。</span
                ></label
              >
              <p
                class="error-message agreement-error"
                id="agreement-error"
                v-show="page.errorBad('agreement')"
              >
                请阅读并勾选安全配送声明
              </p>
            </section>
            <div class="form-actions">
              <button class="cancel" type="button" @click="page.act('取消', undefined, 'cancel')">取消</button
              ><button
                class="submit"
                type="button"
                @click="page.act('提交订单', undefined, 'submit')"
                :disabled="!page.errorCanSubmit.value || page.busy.value"
              >
                提交订单
              </button>
            </div>
          </form>
        </div>
        <aside class="preview-column">
          <section class="preview-card" aria-labelledby="preview-title">
            <h2 id="preview-title">配送路线预览</h2>
            <figure class="map-stage" aria-label="学校配送服务站至 NODE-001 宿舍区智能收货垫的推荐飞行路线">
              <img
                class="map-background"
                src="/delivery-assets/user-send-error/route-map-background.png"
                width="1589"
                height="990"
                alt="浅绿色山地、道路、村落与河流地图"
              />
              <img
                class="flight-route"
                src="/delivery-assets/user-send-error/flight-route.svg"
                width="568"
                height="356"
                alt=""
              />
              <img
                class="origin-station"
                src="/delivery-assets/user-send-success/origin-station.svg"
                width="104"
                height="93"
                alt=""
              />
              <span class="map-label origin-map-label">学校配送服务站</span>
              <img
                class="map-drone"
                src="/delivery-assets/user-send-success/map-drone.svg"
                width="90"
                height="66"
                alt="无人机"
              />
              <img
                class="destination-pad"
                src="/delivery-assets/user-send-success/destination-pad.svg"
                width="82"
                height="57"
                alt=""
              />
              <span class="map-label destination-map-label"
                ><span>NODE-001</span><span>宿舍区智能收货垫</span></span
              >
              <figcaption class="map-legend">
                <span
                  ><img
                    src="/delivery-assets/user-send-error/legend-origin.svg"
                    width="24"
                    height="28"
                    alt=""
                  />起飞站点</span
                ><span
                  ><img
                    src="/delivery-assets/user-send-error/legend-node.svg"
                    width="24"
                    height="24"
                    alt=""
                  />收货节点</span
                ><span
                  ><img
                    src="/delivery-assets/user-send-success/legend-route.svg"
                    width="28"
                    height="12"
                    alt=""
                  />推荐飞行路线</span
                >
              </figcaption>
            </figure>
          </section>
          <section class="instructions-card" aria-labelledby="instructions-title">
            <h2 id="instructions-title">配送说明</h2>
            <ul class="instructions-list">
              <li>
                <img
                  src="/delivery-assets/user-send-error/instruction-shield.svg"
                  width="40"
                  height="44"
                  alt=""
                />
                <div>
                  <h3>固定节点配送</h3>
                  <p>包裹将投递至预设的固定收货节点，请确保节点可正常使用。</p>
                </div>
              </li>
              <li>
                <img
                  src="/delivery-assets/user-send-error/instruction-operator.svg"
                  width="40"
                  height="44"
                  alt=""
                />
                <div>
                  <h3>运营人员人工确认</h3>
                  <p>站点运营人员将对订单进行人工确认并安排配送。</p>
                </div>
              </li>
              <li>
                <img
                  src="/delivery-assets/user-send-error/instruction-search.svg"
                  width="42"
                  height="44"
                  alt=""
                />
                <div>
                  <h3>起飞前安全检查</h3>
                  <p>无人机起飞前将进行设备与环境安全检查，确保 flight 安全。</p>
                </div>
              </li>
              <li>
                <img
                  src="/delivery-assets/user-send-error/instruction-clock.svg"
                  width="42"
                  height="44"
                  alt=""
                />
                <div>
                  <h3>任务状态实时同步</h3>
                  <p>订单状态将实时更新，可在“配送追踪”中查看进度。</p>
                </div>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </main>
  </div>
</template>
<style scoped src="./user-error.css"></style>
