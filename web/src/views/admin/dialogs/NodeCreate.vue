<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('node-create')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="15a4c80c2f"
    body-class=""
    outer-class="modal-layer add-layer"
    width="760"
    ><section class="prototype-dialog dialog add-dialog" aria-labelledby="modal-title">
      <button
        type="button"
        class="close-button icon-button"
        data-close-modal=""
        aria-label="关闭新增收货节点弹窗"
        @click="page.act('关闭新增收货节点弹窗', undefined, '新增收货节点 固定节点')"
        :aria-disabled="!page.isAvailable('关闭新增收货节点弹窗')"
        :title="page.actionTitle('关闭新增收货节点弹窗')"
      >
        <img class="icon" src="/assets/2d4b60e563c3587c.svg" alt="" />
      </button>
      <header class="add-heading">
        <h2 id="modal-title">
          {{ page.display('新增收货节点 ') }}<span class="tag blue">{{ page.display('固定节点') }}</span>
        </h2>
        <p>{{ page.display('配置固定收货节点、地理坐标、AprilTag 标识与受控投放区域。') }}</p>
      </header>
      <form id="add-node-form" @submit.prevent="page.submit()">
        <section class="modal-card basic-form">
          <h3>{{ page.display('基本信息') }}</h3>
          <div class="basic-columns">
            <div>
              <label class="field"
                ><span>{{ page.display('节点编号') }}</span
                ><span class="auto-id"
                  ><PrototypeControl
                    placeholder=""
                    v-model="page.form['f0']"
                    mode="text"
                    data-field="f0"
                    :disabled="true || page.busy.value"
                    aria-label="系统自动生成"
                    class="prototype-input"
                  /><span>{{ page.display('系统自动生成') }}</span></span
                ></label
              ><label class="field"
                ><span>{{ page.display('所属配送站') }}</span
                ><PrototypeControl
                  v-model="page.form['f1']"
                  mode="select"
                  data-field="f1"
                  :disabled="false || page.busy.value"
                  aria-label="所属配送站STATION-003 | 乡村便民配送服务站"
                  class="prototype-select"
                  :options="page.fieldOptions('f1', ['STATION-003 | 乡村便民配送服务站'])"
              /></label>
              <div class="field">
                <span>{{ page.display('节点属性') }}</span>
                <div class="radio-group">
                  <label class="radio-line"
                    ><PrototypeControl
                      v-model="page.form['radio-node-mode']"
                      mode="radio"
                      data-field="radio-node-mode"
                      type="radio"
                      :disabled="false || page.busy.value"
                      aria-label="实地节点"
                      class=""
                      option-value="实地节点"
                    /><span>{{ page.display('实地节点') }}</span></label
                  ><label class="radio-line"
                    ><PrototypeControl
                      v-model="page.form['radio-node-mode']"
                      mode="radio"
                      data-field="radio-node-mode"
                      type="radio"
                      :disabled="false || page.busy.value"
                      aria-label="演示节点"
                      class=""
                      option-value="演示节点"
                    /><span>{{ page.display('演示节点') }}</span></label
                  ><span class="tag blue">{{ page.display('演示') }}</span>
                </div>
              </div>
            </div>
            <div>
              <label class="field"
                ><span>{{ page.display('节点名称') }}</span
                ><PrototypeControl
                  placeholder="请输入收货节点名称"
                  v-model="page.form['f4']"
                  mode="text"
                  data-field="f4"
                  :disabled="false || page.busy.value"
                  aria-label="请输入收货节点名称"
                  class="prototype-input"
                /><small>{{ page.display('乡村服务中心智能收货垫') }}</small></label
              >
              <div class="field">
                <span>{{ page.display('节点类型') }}</span>
                <div class="node-type-options">
                  <label class="node-type active"
                    ><span
                      ><PrototypeControl
                        v-model="page.form['radio-node-type']"
                        mode="radio"
                        data-field="radio-node-type"
                        type="radio"
                        :disabled="false || page.busy.value"
                        aria-label="智能收货垫"
                        class=""
                        option-value="智能收货垫"
                      />{{ page.display('智能收货垫') }}</span
                    ><small>{{ page.display('带有明确投放边框和AprilTag标识的固定节点。') }}</small></label
                  ><label class="node-type"
                    ><span
                      ><PrototypeControl
                        v-model="page.form['radio-node-type']"
                        mode="radio"
                        data-field="radio-node-type"
                        type="radio"
                        :disabled="false || page.busy.value"
                        aria-label="智能收货柜"
                        class=""
                        option-value="智能收货柜"
                      />{{ page.display('智能收货柜') }}</span
                    ><small>{{ page.display('固定安装的受控收货设施。') }}</small></label
                  ><label class="node-type"
                    ><span
                      ><PrototypeControl
                        v-model="page.form['radio-node-type']"
                        mode="radio"
                        data-field="radio-node-type"
                        type="radio"
                        :disabled="false || page.busy.value"
                        aria-label="人工值守收货点"
                        class=""
                        option-value="人工值守收货点"
                      />{{ page.display('人工值守收货点') }}</span
                    ><small>{{ page.display('由现场人员负责确认和接收的固定节点。') }}</small></label
                  >
                </div>
              </div>
            </div>
          </div>
        </section>
        <section class="modal-card geography-form">
          <div>
            <h3>{{ page.display('地理位置') }}</h3>
            <label class="field"
              ><span>{{ page.display('节点地址') }}</span
              ><PrototypeControl
                placeholder="请输入节点所在位置说明"
                v-model="page.form['f8']"
                mode="text"
                data-field="f8"
                :disabled="false || page.busy.value"
                aria-label="请输入节点所在位置说明"
                class="prototype-input"
              /><small>{{ page.display('乡村便民配送服务站东侧安全区域') }}</small></label
            >
            <div class="coordinates">
              <label class="field"
                ><span>{{ page.display('纬度') }}</span
                ><PrototypeControl
                  placeholder=""
                  v-model="page.form['f9']"
                  mode="text"
                  data-field="f9"
                  :disabled="false || page.busy.value"
                  aria-label="纬度"
                  class="prototype-input" /></label
              ><label class="field"
                ><span>{{ page.display('经度') }}</span
                ><PrototypeControl
                  placeholder=""
                  v-model="page.form['f10']"
                  mode="text"
                  data-field="f10"
                  :disabled="false || page.busy.value"
                  aria-label="经度"
                  class="prototype-input" /></label
              ><button
                type="button"
                class="link-outline"
                @click="page.act('在地图中选择', undefined, '地理位置')"
                :aria-disabled="!page.isAvailable('在地图中选择')"
                :title="page.actionTitle('在地图中选择')"
              >
                {{ page.display('在地图中选择') }}
              </button>
            </div>
          </div>
          <div class="map location-map add">
            <img class="map-base" src="/assets/4b2e2a046550adb1.svg" alt="配送站与节点位置示意" />
            <div class="service-circle"></div>
            <svg class="routes" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true">
              <path class="orange-route" d="M70 95 276 107"></path>
            </svg>
            <div class="map-marker origin">
              <img class="icon" src="/assets/d2aca1e14547893b.svg" alt="" /><span>{{
                page.display('所属配送站')
              }}</span>
            </div>
            <div class="map-marker destination">
              <img class="icon" src="/assets/3cfba09c402a07cf.svg" alt="" /><span
                >{{ page.display('NODE-007') }}<br />{{ page.display('（新节点）') }}</span
              >
            </div>
            <div class="map-search">
              <img class="icon" src="/assets/cb6488ed1b666cef.svg" alt="" /><PrototypeControl
                placeholder="搜索节点位置"
                aria-label="搜索节点位置"
                v-model="page.form['f11']"
                mode="text"
                data-field="f11"
                :disabled="false || page.busy.value"
                class="prototype-input"
              />
            </div>
            <div class="map-controls">
              <button
                type="button"
                class=""
                aria-label="放大地图"
                @click="page.act('+', undefined, '地理位置')"
                :aria-disabled="!page.isAvailable('+')"
                :title="page.actionTitle('+')"
              >
                {{ page.display('+') }}</button
              ><button
                type="button"
                class=""
                aria-label="缩小地图"
                @click="page.act('−', undefined, '地理位置')"
                :aria-disabled="!page.isAvailable('−')"
                :title="page.actionTitle('−')"
              >
                {{ page.display('−') }}</button
              ><button
                type="button"
                class=""
                aria-label="地图定位"
                @click="page.act('地图定位', undefined, '地理位置')"
                :aria-disabled="!page.isAvailable('地图定位')"
                :title="page.actionTitle('地图定位')"
              >
                <img class="icon" src="/assets/69f52d2527b06ac5.svg" alt="" />
              </button>
            </div>
            <span class="map-distance">{{ page.display('◎ 距配送站约 1.8km') }}</span
            ><span class="service-label"
              ><img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" />{{
                page.display('位于服务范围内')
              }}</span
            >
          </div>
        </section>
        <div class="tag-form-row">
          <section class="modal-card tag-form">
            <h3>{{ page.display('AprilTag 视觉标识') }}</h3>
            <label class="field"
              ><span>{{ page.display('Tag ID') }}</span
              ><span class="inline-control"
                ><PrototypeControl
                  placeholder=""
                  v-model="page.form['f12']"
                  mode="text"
                  data-field="f12"
                  :disabled="false || page.busy.value"
                  aria-label="标识可用"
                  class="prototype-input"
                /><span class="tag green">{{ page.display('标识可用') }}</span></span
              ></label
            ><label class="field"
              ><span>{{ page.display('Tag 尺寸') }}</span
              ><span class="unit"
                ><PrototypeControl
                  placeholder=""
                  inputmode="decimal"
                  v-model="page.form['f13']"
                  mode="text"
                  data-field="f13"
                  :disabled="false || page.busy.value"
                  aria-label="cm"
                  class="prototype-input"
                /><span>{{ page.display('cm') }}</span></span
              ></label
            ><label class="field"
              ><span>{{ page.display('标签类型') }}</span
              ><PrototypeControl
                v-model="page.form['f14']"
                mode="select"
                data-field="f14"
                :disabled="false || page.busy.value"
                aria-label="标签类型AprilTag 36h1"
                class="prototype-select"
                :options="['AprilTag 36h1']" /></label
            ><label class="field"
              ><span>{{ page.display('安装方式') }}</span
              ><PrototypeControl
                v-model="page.form['f15']"
                mode="select"
                data-field="f15"
                :disabled="false || page.busy.value"
                aria-label="安装方式水平固定"
                class="prototype-select"
                :options="['水平固定']"
            /></label>
          </section>
          <section class="modal-card tag-preview">
            <h3>{{ page.display('AprilTag 预览') }}</h3>
            <div>
              <figure>
                <img class="icon tag-image" src="/assets/86ae7597b78601c8.svg" alt="AprilTag标识预览" />
                <figcaption>{{ page.display('TAG-NODE-007') }}</figcaption>
              </figure>
              <div class="inline-actions">
                <button
                  type="button"
                  class="link-outline"
                  data-download-tag="tag-add"
                  @click="page.act('生成标识文件', undefined, 'AprilTag 预览')"
                  :aria-disabled="!page.isAvailable('生成标识文件')"
                  :title="page.actionTitle('生成标识文件')"
                >
                  {{ page.display('生成标识文件') }}</button
                ><button
                  type="button"
                  class=""
                  @click="page.act('重新生成 ID', undefined, 'AprilTag 预览')"
                  :aria-disabled="!page.isAvailable('重新生成 ID')"
                  :title="page.actionTitle('重新生成 ID')"
                >
                  {{ page.display('重新生成 ID') }}
                </button>
              </div>
            </div>
            <div class="note blue">
              <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" /><span>{{
                page.display('Tag ID必须与节点唯一绑定，不能与其他收货节点重复。')
              }}</span>
            </div>
          </section>
        </div>
        <div class="zone-form-row">
          <section class="modal-card zone-form">
            <div>
              <h3>{{ page.display('受控投放区域') }}</h3>
              <div class="zone-fields">
                <label class="field"
                  ><span>{{ page.display('投放区域形状') }}</span
                  ><PrototypeControl
                    v-model="page.form['f16']"
                    mode="select"
                    data-field="f16"
                    :disabled="false || page.busy.value"
                    aria-label="投放区域形状矩形区域"
                    class="prototype-select"
                    :options="['矩形区域']" /></label
                ><label class="field"
                  ><span>{{ page.display('区域长度') }}</span
                  ><span class="unit"
                    ><PrototypeControl
                      placeholder=""
                      inputmode="decimal"
                      v-model="page.form['f17']"
                      mode="text"
                      data-field="f17"
                      :disabled="false || page.busy.value"
                      aria-label="mm"
                      class="prototype-input"
                    /><span>{{ page.display('mm') }}</span></span
                  ></label
                ><label class="field"
                  ><span>{{ page.display('区域宽度') }}</span
                  ><span class="unit"
                    ><PrototypeControl
                      placeholder=""
                      inputmode="decimal"
                      v-model="page.form['f18']"
                      mode="text"
                      data-field="f18"
                      :disabled="false || page.busy.value"
                      aria-label="mm"
                      class="prototype-input"
                    /><span>{{ page.display('mm') }}</span></span
                  ></label
                ><label class="field"
                  ><span>{{ page.display('最大允许包裹重量') }}</span
                  ><span class="unit"
                    ><PrototypeControl
                      placeholder=""
                      inputmode="decimal"
                      v-model="page.form['f19']"
                      mode="text"
                      data-field="f19"
                      :disabled="false || page.busy.value"
                      aria-label="kg"
                      class="prototype-input"
                    /><span>{{ page.display('kg') }}</span></span
                  ></label
                ><label class="field"
                  ><span>{{ page.display('安全缓冲距离') }}</span
                  ><span class="unit"
                    ><PrototypeControl
                      placeholder=""
                      inputmode="decimal"
                      v-model="page.form['f20']"
                      mode="text"
                      data-field="f20"
                      :disabled="false || page.busy.value"
                      aria-label="m"
                      class="prototype-input"
                    /><span>{{ page.display('m') }}</span></span
                  ></label
                >
              </div>
            </div>
            <div>
              <h3>{{ page.display('投放区域示意（俯视图）') }}</h3>
              <div class="zone-view">
                <div class="zone-art">
                  <span class="dimension horizontal">{{ page.display('600mm') }}</span>
                  <div class="safety-boundary">
                    <div class="drop-boundary">
                      <img
                        class="icon zone-tag"
                        src="/assets/86ae7597b78601c8.svg"
                        alt="AprilTag投放区域示意"
                      />
                    </div>
                  </div>
                  <span class="dimension vertical">{{ page.display('450mm') }}</span>
                </div>
                <div class="zone-legend">
                  <span><i class="orange-line"></i>{{ page.display('投放区域边界') }}</span
                  ><span><i class="blue-line"></i>{{ page.display('安全缓冲区域') }}</span>
                </div>
              </div>
            </div>
          </section>
          <section class="modal-card initial-state">
            <h3>{{ page.display('初始服务状态') }}</h3>
            <div class="radio-group">
              <label class="radio-line"
                ><PrototypeControl
                  v-model="page.form['radio-initial-state']"
                  mode="radio"
                  data-field="radio-initial-state"
                  type="radio"
                  :disabled="false || page.busy.value"
                  aria-label="暂不启用"
                  class=""
                  option-value="暂不启用"
                /><span>{{ page.display('暂不启用') }}</span></label
              ><label class="radio-line"
                ><PrototypeControl
                  v-model="page.form['radio-initial-state']"
                  mode="radio"
                  data-field="radio-initial-state"
                  type="radio"
                  :disabled="false || page.busy.value"
                  aria-label="完成检查后启用"
                  class=""
                  option-value="完成检查后启用"
                /><span>{{ page.display('完成检查后启用') }}</span></label
              >
            </div>
            <h4>{{ page.display('初始状态摘要') }}</h4>
            <dl class="kv">
              <div>
                <dt>{{ page.display('节点状态') }}</dt>
                <dd>
                  <b class="amber">{{ page.display('待检查') }}</b>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('AprilTag 配置') }}</dt>
                <dd>
                  <b class="green">{{ page.display('已填写') }}</b>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('地理位置') }}</dt>
                <dd>
                  <b class="green">{{ page.display('已填写') }}</b>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('投放区域') }}</dt>
                <dd>
                  <b class="green">{{ page.display('已填写') }}</b>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('现场验证') }}</dt>
                <dd>{{ page.display('未完成') }}</dd>
              </div>
            </dl>
          </section>
        </div>
        <div class="add-bottom">
          <div class="add-rules">
            <section class="modal-card blue-card">
              <h3>{{ page.display('使用限制（平台安全规则，不可取消）') }}</h3>
              <ul class="lock-list">
                <li>
                  <img class="icon" src="/assets/7f07d0433e46ea1f.svg" alt="" /><span>{{
                    page.display('仅允许本站配送任务使用')
                  }}</span>
                </li>
                <li>
                  <img class="icon" src="/assets/7f07d0433e46ea1f.svg" alt="" /><span>{{
                    page.display('仅允许已授权调度运营人员创建关联Mission')
                  }}</span>
                </li>
                <li>
                  <img class="icon" src="/assets/7f07d0433e46ea1f.svg" alt="" /><span>{{
                    page.display('识别到正确AprilTag后方可进入投件流程')
                  }}</span>
                </li>
                <li>
                  <img class="icon" src="/assets/7f07d0433e46ea1f.svg" alt="" /><span>{{
                    page.display('投件失败禁止自动重复释放')
                  }}</span>
                </li>
              </ul>
            </section>
            <section class="modal-card orange-card">
              <h3>{{ page.display('启用前现场检查') }}</h3>
              <ul class="compact-pending">
                <li>
                  <span>{{ page.display('• 节点位置与地图坐标一致；') }}</span
                  ><span class="tag amber">{{ page.display('待验证') }}</span>
                </li>
                <li>
                  <span>{{ page.display('• AprilTag清晰、牢固且无遮挡；') }}</span
                  ><span class="tag amber">{{ page.display('待验证') }}</span>
                </li>
                <li>
                  <span>{{ page.display('• 投放区域内无人员和障碍物；') }}</span
                  ><span class="tag amber">{{ page.display('待验证') }}</span>
                </li>
                <li>
                  <span>{{ page.display('• 现场通信与图像质量符合要求；') }}</span
                  ><span class="tag amber">{{ page.display('待验证') }}</span>
                </li>
                <li>
                  <span>{{ page.display('• 节点周边具备安全隔离条件。') }}</span
                  ><span class="tag amber">{{ page.display('待验证') }}</span>
                </li>
              </ul>
            </section>
            <section class="modal-card orange-card restriction">
              <h3>
                <img class="icon" src="/assets/9d7495a6b6b417c9.svg" alt="" />{{
                  page.display('节点创建不代表可以立即投件')
                }}
              </h3>
              <p>
                {{
                  page.display(
                    '新节点必须完成地理位置、AprilTag、投放区域和现场安全检查后，才能启用并用于配送任务。',
                  )
                }}
              </p>
              <p>{{ page.display('本页面只配置业务信息，不执行无人机飞行或投件动作。') }}</p>
            </section>
          </div>
          <div class="add-submit">
            <section class="modal-card">
              <label class="textarea-field"
                ><span>{{ page.display('管理员备注') }}</span
                ><PrototypeControl
                  maxlength="200"
                  placeholder="请输入节点安装位置、现场情况或维护说明、非必填……"
                  v-model="page.form['f23']"
                  mode="textarea"
                  data-field="f23"
                  :disabled="false || page.busy.value"
                  aria-label="请输入节点安装位置、现场情况或维护说明、非必填……"
                  class="prototype-textarea"
                /><small class="character-count">{{ page.display('0 / 200') }}</small></label
              >
            </section>
            <label class="check-line"
              ><PrototypeControl
                v-model="page.form['f24']"
                mode="checkbox"
                data-field="f24"
                type="checkbox"
                :disabled="false || page.busy.value"
                aria-label="我已核对所属配送站、节点坐标、AprilTag和受控投放区域，并了解新节点仍需完成现场验证。"
                class=""
              /><span>{{
                page.display(
                  '我已核对所属配送站、节点坐标、AprilTag和受控投放区域，并了解新节点仍需完成现场验证。',
                )
              }}</span></label
            >
            <div class="add-actions">
              <button
                type="button"
                class=""
                data-close-modal=""
                @click="page.act('取消', undefined, '使用限制（平台安全规则，不可取消）')"
                :aria-disabled="!page.isAvailable('取消')"
                :title="page.actionTitle('取消')"
              >
                {{ page.display('取消') }}</button
              ><button
                type="button"
                class=""
                @click="page.act('保存草稿', undefined, '使用限制（平台安全规则，不可取消）')"
                :aria-disabled="!page.isAvailable('保存草稿')"
                :title="page.actionTitle('保存草稿')"
              >
                {{ page.display('保存草稿') }}</button
              ><button
                type="button"
                class="muted"
                @click="page.act('创建收货节点', undefined, '使用限制（平台安全规则，不可取消）')"
                :aria-disabled="!page.isAvailable('创建收货节点')"
                :title="page.actionTitle('创建收货节点')"
              >
                {{ page.display('创建收货节点') }}
              </button>
            </div>
          </div>
        </div>
        <p class="form-footnote">
          {{
            page.display(
              '操作规则：取消关闭弹窗不保存；保存草稿保存未完成配置，节点保持未启用；创建收货节点须完成基础信息创建，状态为待检查。',
            )
          }}
        </p>
      </form>
    </section></PrototypeDialog
  >
</template>
