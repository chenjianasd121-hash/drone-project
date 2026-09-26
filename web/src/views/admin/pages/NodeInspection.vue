<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('node-inspection')
</script>
<template>
  <div class="prototype-page theme-15a4c80c2f" data-page="node-inspection">
    <div id="page-background" class="inspection-page admin-page-frame">
      <div class="admin-body admin-page-frame">
        <main class="inspection-main admin-page-main">
          <div class="page-heading">
            <div>
              <div class="title-row">
                <h1>{{ page.display('节点现场检查与启用') }}</h1>
                <span class="tag amber">{{ page.checks.value ? '模拟通过' : '待检查' }}</span>
              </div>
              <p>{{ page.display('核对节点位置、AprilTag、受控投放区域和现场安全条件。') }}</p>
            </div>
            <div class="heading-actions">
              <button
                type="button"
                class=""
                @click="page.act('返回节点列表', undefined, '节点现场检查与启用')"
                :aria-disabled="!page.isAvailable('返回节点列表')"
                :title="page.actionTitle('返回节点列表')"
              >
                {{ page.display('返回节点列表') }}</button
              ><button
                type="button"
                class="muted"
                @click="page.act('提交检查结果', undefined, '节点现场检查与启用')"
                :aria-disabled="!page.isAvailable('提交检查结果')"
                :title="page.actionTitle('提交检查结果')"
              >
                {{ page.display('提交检查结果') }}
              </button>
            </div>
          </div>
          <section class="panel inspection-summary">
            <div class="summary-fields">
              <label class="field"
                ><span>{{ page.display('节点编号') }}</span
                ><b>{{ page.display('NODE-007') }}</b></label
              ><label class="field"
                ><span>{{ page.display('节点名称') }}</span
                ><b>{{ page.display('乡村服务中心智能收货垫') }}</b></label
              ><label class="field"
                ><span>{{ page.display('所属配送站') }}</span
                ><b>{{ page.display('STATION-003 | 乡村便民配送服务站') }}</b></label
              ><label class="field"
                ><span>{{ page.display('节点属性') }}</span
                ><span class="tag blue">{{ page.display('演示') }}</span></label
              ><label class="field"
                ><span>{{ page.display('节点类型') }}</span
                ><b>{{ page.display('智能收货垫') }}</b></label
              ><label class="field"
                ><span>{{ page.display('Tag ID') }}</span
                ><b>{{ page.display('TAG-NODE-007') }}</b></label
              ><label class="field"
                ><span>{{ page.display('最大包裹重量') }}</span
                ><b>{{ page.display('3kg') }}</b></label
              ><label class="field"
                ><span>{{ page.display('当前状态') }}</span
                ><span class="tag amber">{{ page.checks.value ? '模拟通过' : '待检查' }}</span></label
              ><label class="field"
                ><span>{{ page.display('创建时间') }}</span
                ><b>{{ page.display('2026-09-06 11:18:36') }}</b></label
              >
            </div>
            <div class="inspection-progress">
              <p>
                <strong>{{ page.display('3') }}</strong
                >{{ page.display(' / 8项已完成') }}
              </p>
              <div>
                <progress value="38" max="100"></progress><span>{{ page.display('38%') }}</span>
              </div>
            </div>
          </section>
          <div class="inspection-grid">
            <div class="inspection-left">
              <section class="panel checks-panel">
                <div class="check-section check-info">
                  <h2>{{ page.display('检查信息') }}</h2>
                  <div class="inspector-fields">
                    <label class="field"
                      ><span>{{ page.display('检查人') }}</span
                      ><span>{{ page.display('系统管理员') }}</span></label
                    ><label class="field"
                      ><span>{{ page.display('协同人员') }}</span
                      ><PrototypeControl
                        v-model="page.form['f0']"
                        mode="select"
                        data-field="f0"
                        :disabled="false || page.busy.value"
                        aria-label="协同人员李运营 | OP-0001"
                        class="prototype-select"
                        :options="['李运营 | OP-0001']" /></label
                    ><label class="field"
                      ><span>{{ page.display('检查日期') }}</span
                      ><PrototypeControl
                        v-model="page.form['f1']"
                        mode="date"
                        data-field="f1"
                        :disabled="false || page.busy.value"
                        aria-label="检查日期"
                        class="prototype-input" /></label
                    ><label class="field"
                      ><span>{{ page.display('检查类型') }}</span
                      ><span>{{ page.display('首次启用检查') }}</span></label
                    >
                    <div class="field">
                      <span>{{ page.display('检查方式') }}</span>
                      <div class="radio-group">
                        <label class="radio-line"
                          ><PrototypeControl
                            v-model="page.form['radio-check-method']"
                            mode="radio"
                            data-field="radio-check-method"
                            type="radio"
                            :disabled="false || page.busy.value"
                            aria-label="现场检查"
                            class=""
                            option-value="现场检查"
                          /><span>{{ page.display('现场检查') }}</span></label
                        ><label class="radio-line"
                          ><PrototypeControl
                            v-model="page.form['radio-check-method']"
                            mode="radio"
                            data-field="radio-check-method"
                            type="radio"
                            :disabled="false || page.busy.value"
                            aria-label="演示验证"
                            class=""
                            option-value="演示验证"
                          /><span>{{ page.display('演示验证') }}</span></label
                        >
                      </div>
                    </div>
                  </div>
                  <div class="note blue">
                    <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" /><span>{{
                      page.display('演示验证仅用于展示系统流程，不代表已经完成真实场地部署和飞行测试。')
                    }}</span>
                  </div>
                </div>
                <div class="check-section geo-check">
                  <h2>{{ page.display('1. 地理位置检查') }}</h2>
                  <div class="check-section-content">
                    <div class="mini-map">
                      <div class="map location-map inspection">
                        <img class="map-base" src="/assets/4b2e2a046550adb1.svg" alt="配送站与节点位置示意" />
                        <div class="service-circle"></div>
                        <svg
                          class="routes"
                          viewBox="0 0 400 220"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <path class="orange-route" d="M70 95 276 107"></path>
                        </svg>
                        <div class="map-marker origin">
                          <img class="icon" src="/assets/d2aca1e14547893b.svg" alt="" /><span
                            >{{ page.display('STATION-003') }}<br />{{ page.display('配送站') }}</span
                          >
                        </div>
                        <div class="map-marker destination">
                          <img class="icon" src="/assets/3cfba09c402a07cf.svg" alt="" /><span
                            >{{ page.display('NODE-007') }}<br />{{ page.display('收货节点') }}</span
                          >
                        </div>
                        <span class="service-label">{{ page.display('位于服务范围内') }}</span>
                      </div>
                    </div>
                    <dl class="kv">
                      <div>
                        <dt>{{ page.display('纬度') }}</dt>
                        <dd>{{ page.display('24.726018') }}</dd>
                      </div>
                      <div>
                        <dt>{{ page.display('经度') }}</dt>
                        <dd>{{ page.display('116.734265') }}</dd>
                      </div>
                      <div>
                        <dt>{{ page.display('距离配送站约') }}</dt>
                        <dd>{{ page.display('1.8km') }}</dd>
                      </div>
                      <div>
                        <dt>{{ page.display('服务范围状态') }}</dt>
                        <dd>
                          <span class="green">{{ page.display('位于站点5km服务范围内') }}</span>
                        </dd>
                      </div>
                    </dl>
                    <div>
                      <ul class="inspection-checks">
                        <li>
                          <span>{{ page.display('节点实际位置与系统坐标一致') }}</span
                          ><span class="state green"
                            >{{ page.display('已通过')
                            }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
                          /></span>
                        </li>
                        <li>
                          <span>{{ page.display('节点位于所属配送站服务范围内') }}</span
                          ><span class="state green"
                            >{{ page.display('已通过')
                            }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
                          /></span>
                        </li>
                        <li>
                          <span>{{ page.display('节点周边不存在明显地理障碍') }}</span
                          ><span class="state gray"
                            >{{ page.display('待确认')
                            }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                          /></span>
                        </li>
                      </ul>
                      <button
                        type="button"
                        class="small align-end"
                        @click="page.act('重新选择地图位置', undefined, '1. 地理位置检查')"
                        :aria-disabled="!page.isAvailable('重新选择地图位置')"
                        :title="page.actionTitle('重新选择地图位置')"
                      >
                        {{ page.display('重新选择地图位置') }}
                      </button>
                    </div>
                  </div>
                </div>
                <div class="check-section tag-check">
                  <h2>{{ page.display('2. AprilTag视觉标识检查') }}</h2>
                  <div class="check-section-content">
                    <div class="tag-box">
                      <img class="icon tag-image" src="/assets/84ffb2cd50da03d8.svg" alt="AprilTag标识预览" />
                    </div>
                    <dl class="kv">
                      <div>
                        <dt>{{ page.display('Tag ID') }}</dt>
                        <dd>{{ page.display('TAG-NODE-007') }}</dd>
                      </div>
                      <div>
                        <dt>{{ page.display('标签类型') }}</dt>
                        <dd>{{ page.display('AprilTag 36h11') }}</dd>
                      </div>
                      <div>
                        <dt>{{ page.display('标签尺寸') }}</dt>
                        <dd>{{ page.display('40cm') }}</dd>
                      </div>
                      <div>
                        <dt>{{ page.display('安装方式') }}</dt>
                        <dd>{{ page.display('水平固定') }}</dd>
                      </div>
                    </dl>
                    <div>
                      <ul class="inspection-checks">
                        <li>
                          <span>{{ page.display('Tag ID与节点绑定关系正确') }}</span
                          ><span class="state green"
                            >{{ page.display('已通过')
                            }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
                          /></span>
                        </li>
                        <li>
                          <span>{{ page.display('标识图案完整且清晰') }}</span
                          ><span class="state green"
                            >{{ page.display('已通过')
                            }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
                          /></span>
                        </li>
                        <li>
                          <span>{{ page.display('标识安装牢固且无遮挡') }}</span
                          ><span class="state amber"
                            >{{ page.display('待验证')
                            }}<img class="icon" src="/assets/0d72863355cb842a.svg" alt=""
                          /></span>
                        </li>
                        <li>
                          <span>{{ page.display('机载视觉识别测试通过') }}</span
                          ><span class="state amber"
                            >{{ page.display('待验证')
                            }}<img class="icon" src="/assets/0d72863355cb842a.svg" alt=""
                          /></span>
                        </li>
                      </ul>
                      <div class="inline-actions">
                        <button
                          type="button"
                          class="small"
                          @click="page.act('上传现场照片', undefined, '')"
                          :aria-disabled="!page.isAvailable('上传现场照片')"
                          :title="page.actionTitle('上传现场照片')"
                        >
                          {{ page.display('上传现场照片') }}</button
                        ><button
                          type="button"
                          class="small"
                          @click="page.act('记录识别测试', undefined, '')"
                          :aria-disabled="!page.isAvailable('记录识别测试')"
                          :title="page.actionTitle('记录识别测试')"
                        >
                          {{ page.display('记录识别测试') }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="check-section zone-check">
                  <h2>{{ page.display('3. 受控投放区域检查') }}</h2>
                  <div class="check-section-content">
                    <div class="zone-view">
                      <div class="zone-art">
                        <span class="dimension horizontal">{{ page.display('600mm') }}</span>
                        <div class="safety-boundary">
                          <div class="drop-boundary">
                            <img
                              class="icon zone-tag"
                              src="/assets/84ffb2cd50da03d8.svg"
                              alt="AprilTag投放区域示意"
                            />
                          </div>
                        </div>
                        <span class="dimension vertical">{{ page.display('450mm') }}</span>
                      </div>
                    </div>
                    <dl class="kv">
                      <div>
                        <dt>{{ page.display('区域尺寸') }}</dt>
                        <dd>{{ page.display('600mm×450mm') }}</dd>
                      </div>
                      <div>
                        <dt>{{ page.display('安全缓冲距离') }}</dt>
                        <dd>{{ page.display('1.5m') }}</dd>
                      </div>
                      <div>
                        <dt>{{ page.display('最大包裹重量') }}</dt>
                        <dd>{{ page.display('3kg') }}</dd>
                      </div>
                    </dl>
                    <ul class="inspection-checks">
                      <li>
                        <span>{{ page.display('投放区域边界清晰') }}</span
                        ><span class="state green"
                          >{{ page.display('已通过')
                          }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
                        /></span>
                      </li>
                      <li>
                        <span>{{ page.display('区域内无固定障碍物') }}</span
                        ><span class="state gray"
                          >{{ page.display('待确认')
                          }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                        /></span>
                      </li>
                      <li>
                        <span>{{ page.display('安全缓冲区内无人员停留') }}</span
                        ><span class="state gray"
                          >{{ page.display('待确认')
                          }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                        /></span>
                      </li>
                      <li>
                        <span>{{ page.display('周边具备必要的隔离与提示标识') }}</span
                        ><span class="state gray"
                          >{{ page.display('待确认')
                          }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                        /></span>
                      </li>
                    </ul>
                  </div>
                </div>
              </section>
              <section class="panel conclusion">
                <h2>{{ page.display('检查结论') }}</h2>
                <div class="conclusion-options">
                  <label class="radio-line"
                    ><PrototypeControl
                      v-model="page.form['radio-conclusion']"
                      mode="radio"
                      data-field="radio-conclusion"
                      type="radio"
                      :disabled="false || page.busy.value"
                      aria-label="检查通过并启用节点"
                      class=""
                      option-value="检查通过并启用节点"
                    /><span>{{ page.display('检查通过并启用节点') }}</span></label
                  ><label class="radio-line"
                    ><PrototypeControl
                      v-model="page.form['radio-conclusion']"
                      mode="radio"
                      data-field="radio-conclusion"
                      type="radio"
                      :disabled="false || page.busy.value"
                      aria-label="检查通过但暂不启用"
                      class=""
                      option-value="检查通过但暂不启用"
                    /><span>{{ page.display('检查通过但暂不启用') }}</span></label
                  ><label class="radio-line"
                    ><PrototypeControl
                      v-model="page.form['radio-conclusion']"
                      mode="radio"
                      data-field="radio-conclusion"
                      type="radio"
                      :disabled="false || page.busy.value"
                      aria-label="检查不通过，需要整改"
                      class=""
                      option-value="检查不通过，需要整改"
                    /><span>{{ page.display('检查不通过，需要整改') }}</span></label
                  >
                </div>
                <div class="note blue">
                  <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" /><span>{{
                    page.display(
                      '只有全部必填检查完成，才能选择“检查通过并启用节点”；如果选择“需要整改”，必须填写整改说明。',
                    )
                  }}</span>
                </div>
              </section>
            </div>
            <div class="inspection-middle">
              <section class="panel communication-panel">
                <div class="check-section">
                  <h2>{{ page.display('4. 通信与画面检查') }}</h2>
                  <ul class="inspection-checks">
                    <li>
                      <span>{{ page.display('站点网络通信可用') }}</span
                      ><span class="state gray"
                        >{{ page.checks.value ? '模拟通过' : '未开始'
                        }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                      /></span>
                    </li>
                    <li>
                      <span>{{ page.display('机载画面能够覆盖目标区域') }}</span
                      ><span class="state gray"
                        >{{ page.checks.value ? '模拟通过' : '未开始'
                        }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                      /></span>
                    </li>
                    <li>
                      <span>{{ page.display('画面清晰度满足AprilTag识别要求') }}</span
                      ><span class="state gray"
                        >{{ page.checks.value ? '模拟通过' : '未开始'
                        }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                      /></span>
                    </li>
                    <li>
                      <span>{{ page.display('现场数据更新的网络符合要求') }}</span
                      ><span class="state gray"
                        >{{ page.checks.value ? '模拟通过' : '未开始'
                        }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                      /></span>
                    </li>
                  </ul>
                  <div class="inline-actions">
                    <button
                      type="button"
                      class=""
                      @click="page.act('开始模拟验证', undefined, '4. 通信与画面检查')"
                      :aria-disabled="!page.isAvailable('开始模拟验证')"
                      :title="page.actionTitle('开始模拟验证')"
                    >
                      {{ page.display('开始模拟验证') }}</button
                    ><button
                      type="button"
                      class="link-outline"
                      @click="page.act('模拟', undefined, '4. 通信与画面检查')"
                      :aria-disabled="!page.isAvailable('模拟')"
                      :title="page.actionTitle('模拟')"
                    >
                      {{ page.display('模拟') }}
                    </button>
                  </div>
                </div>
                <div class="check-section safety-check">
                  <h2>{{ page.display('5. 安全条件检查') }}</h2>
                  <label class="check-line"
                    ><PrototypeControl
                      v-model="page.form['f7']"
                      mode="checkbox"
                      data-field="f7"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                      aria-label="节点周边无高压线等明显危险"
                      class=""
                    /><span>{{ page.display('节点周边无高压线等明显危险') }}</span></label
                  ><label class="check-line"
                    ><PrototypeControl
                      v-model="page.form['f8']"
                      mode="checkbox"
                      data-field="f8"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                      aria-label="投放区域内无人员、车辆和动物停留"
                      class=""
                    /><span>{{ page.display('投放区域内无人员、车辆和动物停留') }}</span></label
                  ><label class="check-line"
                    ><PrototypeControl
                      v-model="page.form['f9']"
                      mode="checkbox"
                      data-field="f9"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                      aria-label="现场具备安全隔离和警示条件"
                      class=""
                    /><span>{{ page.display('现场具备安全隔离和警示条件') }}</span></label
                  ><label class="check-line"
                    ><PrototypeControl
                      v-model="page.form['f10']"
                      mode="checkbox"
                      data-field="f10"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                      aria-label="异常情况下可以停止投件流程"
                      class=""
                    /><span>{{ page.display('异常情况下可以停止投件流程') }}</span></label
                  ><label class="check-line"
                    ><PrototypeControl
                      v-model="page.form['f11']"
                      mode="checkbox"
                      data-field="f11"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                      aria-label="投件失败后禁止自动重复释放"
                      class=""
                    /><span>{{ page.display('投件失败后禁止自动重复释放') }}</span></label
                  ><label class="check-line"
                    ><PrototypeControl
                      v-model="page.form['f12']"
                      mode="checkbox"
                      data-field="f12"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                      aria-label="未识别正确AprilTag时禁止进入投件阶段"
                      class=""
                    /><span>{{ page.display('未识别正确AprilTag时禁止进入投件阶段') }}</span></label
                  >
                </div>
                <div class="check-section evidence">
                  <h2>{{ page.display('检查证据') }}</h2>
                  <div class="upload-grid">
                    <div>
                      <h3>{{ page.display('节点全景照片') }}</h3>
                      <div class="photo-box">
                        <img
                          src="/assets/c581068f3cd55632.png"
                          width="84"
                          height="73"
                          alt="节点现场原始照片，低分辨率参考"
                        />
                      </div>
                      <button
                        type="button"
                        class="small"
                        @click="page.act('更换照片', undefined, '节点全景照片')"
                        :aria-disabled="!page.isAvailable('更换照片')"
                        :title="page.actionTitle('更换照片')"
                      >
                        {{ page.display('更换照片') }}</button
                      ><small>{{ page.display('支持JPG、PNG') }}</small>
                    </div>
                    <div>
                      <h3>{{ page.display('AprilTag安装照片') }}</h3>
                      <div class="upload-box">
                        <img class="icon" src="/assets/ca5493d4262a3f90.svg" alt="" /><button
                          type="button"
                          class="small"
                          @click="page.act('上传照片', undefined, 'AprilTag安装照片')"
                          :aria-disabled="!page.isAvailable('上传照片')"
                          :title="page.actionTitle('上传照片')"
                        >
                          {{ page.display('上传照片') }}
                        </button>
                      </div>
                      <small>{{ page.display('支持JPG、PNG') }}</small>
                    </div>
                    <div>
                      <h3>{{ page.display('投放区域照片') }}</h3>
                      <div class="upload-box">
                        <img class="icon" src="/assets/ca5493d4262a3f90.svg" alt="" /><button
                          type="button"
                          class="small"
                          @click="page.act('上传照片', undefined, '投放区域照片')"
                          :aria-disabled="!page.isAvailable('上传照片')"
                          :title="page.actionTitle('上传照片')"
                        >
                          {{ page.display('上传照片') }}
                        </button>
                      </div>
                      <small>{{ page.display('支持JPG、PNG') }}</small>
                    </div>
                  </div>
                  <label class="textarea-field"
                    ><span>{{ page.display('检查说明') }}</span
                    ><PrototypeControl
                      maxlength="500"
                      placeholder="请填写现场环境、风险情况和检查结论……"
                      v-model="page.form['f13']"
                      mode="textarea"
                      data-field="f13"
                      :disabled="false || page.busy.value"
                      aria-label="请填写现场环境、风险情况和检查结论……"
                      class="prototype-textarea"
                    /><small class="character-count">{{ page.display('0 / 500') }}</small></label
                  >
                </div>
              </section>
              <div class="inspection-confirm">
                <label class="check-line"
                  ><PrototypeControl
                    v-model="page.form['f14']"
                    mode="checkbox"
                    data-field="f14"
                    type="checkbox"
                    :disabled="false || page.busy.value"
                    aria-label="我已核对节点位置、AprilTag、投放区域与现场安全条件，并确认检查记录。"
                    class=""
                  /><span>{{
                    page.display('我已核对节点位置、AprilTag、投放区域与现场安全条件，并确认检查记录。')
                  }}</span></label
                >
              </div>
            </div>
            <aside class="inspection-right">
              <section class="panel location-panel">
                <h2>{{ page.display('节点位置') }}</h2>
                <div class="map location-map inspection">
                  <img class="map-base" src="/assets/4b2e2a046550adb1.svg" alt="配送站与节点位置示意" />
                  <div class="service-circle"></div>
                  <svg class="routes" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true">
                    <path class="orange-route" d="M70 95 276 107"></path>
                  </svg>
                  <div class="map-marker origin">
                    <img class="icon" src="/assets/d2aca1e14547893b.svg" alt="" /><span
                      >{{ page.display('STATION-003') }}<br />{{ page.display('配送站') }}</span
                    >
                  </div>
                  <div class="map-marker destination">
                    <img class="icon" src="/assets/3cfba09c402a07cf.svg" alt="" /><span
                      >{{ page.display('NODE-007') }}<br />{{ page.display('收货节点') }}</span
                    >
                  </div>
                  <span class="service-label">{{ page.display('位于服务范围内') }}</span>
                </div>
                <div class="map-legend">
                  <span
                    ><img class="icon" src="/assets/d2aca1e14547893b.svg" alt="" />{{
                      page.display('配送站(STATION-003)')
                    }}</span
                  ><span
                    ><img class="icon" src="/assets/3cfba09c402a07cf.svg" alt="" />{{
                      page.display('收货节点(NODE-007)')
                    }}</span
                  ><span><i class="dash-orange"></i>{{ page.display('配送路线(约1.8km)') }}</span
                  ><span><i class="green-circle"></i>{{ page.display('服务范围(5km)') }}</span>
                </div>
              </section>
              <section class="panel config-summary">
                <h2>{{ page.display('节点配置摘要') }}</h2>
                <dl>
                  <div>
                    <dt>{{ page.display('地理位置') }}</dt>
                    <dd>
                      <span class="state green"
                        >{{ page.display('已配置')
                        }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
                      /></span>
                    </dd>
                  </div>
                  <div>
                    <dt>{{ page.display('AprilTag') }}</dt>
                    <dd>
                      <span class="state green"
                        >{{ page.display('已配置')
                        }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
                      /></span>
                    </dd>
                  </div>
                  <div>
                    <dt>{{ page.display('投放区域') }}</dt>
                    <dd>
                      <span class="state green"
                        >{{ page.display('已配置')
                        }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
                      /></span>
                    </dd>
                  </div>
                  <div>
                    <dt>{{ page.display('现场检查') }}</dt>
                    <dd>
                      <span class="state amber"
                        >{{ page.display('进行中')
                        }}<img class="icon" src="/assets/0d72863355cb842a.svg" alt=""
                      /></span>
                    </dd>
                  </div>
                  <div>
                    <dt>{{ page.display('通信验证') }}</dt>
                    <dd>
                      <span class="state gray"
                        >{{ page.checks.value ? '模拟通过' : '未开始'
                        }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                      /></span>
                    </dd>
                  </div>
                  <div>
                    <dt>{{ page.display('视觉验证') }}</dt>
                    <dd>
                      <span class="state amber"
                        >{{ page.display('未完成')
                        }}<img class="icon" src="/assets/0d72863355cb842a.svg" alt=""
                      /></span>
                    </dd>
                  </div>
                  <div>
                    <dt>{{ page.display('节点状态') }}</dt>
                    <dd>
                      <span class="state amber"
                        >{{ page.checks.value ? '模拟通过' : '待检查'
                        }}<img class="icon" src="/assets/0d72863355cb842a.svg" alt=""
                      /></span>
                    </dd>
                  </div>
                </dl>
              </section>
              <section class="panel requirements">
                <h2>{{ page.display('启用条件') }}</h2>
                <ul>
                  <li>
                    <span
                      ><img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt="" />{{
                        page.display('地理位置检查通过')
                      }}</span
                    ><span class="state green"
                      >{{ page.display('已完成')
                      }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
                    /></span>
                  </li>
                  <li>
                    <span
                      ><img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt="" />{{
                        page.display('AprilTag安装与识别验证通过')
                      }}</span
                    ><span class="state green"
                      >{{ page.display('已完成')
                      }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
                    /></span>
                  </li>
                  <li>
                    <span
                      ><img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt="" />{{
                        page.display('投放区域安全检查通过')
                      }}</span
                    ><span class="state amber"
                      >{{ page.display('部分完成')
                      }}<img class="icon" src="/assets/0d72863355cb842a.svg" alt=""
                    /></span>
                  </li>
                  <li>
                    <span
                      ><img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt="" />{{
                        page.display('通信和画面检查通过')
                      }}</span
                    ><span class="state gray"
                      >{{ page.display('未完成')
                      }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                    /></span>
                  </li>
                  <li>
                    <span
                      ><img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt="" />{{
                        page.display('必要的现场照片已上传')
                      }}</span
                    ><span class="state gray"
                      >{{ page.display('未完成')
                      }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                    /></span>
                  </li>
                  <li>
                    <span
                      ><img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt="" />{{
                        page.display('检查说明已填写')
                      }}</span
                    ><span class="state gray"
                      >{{ page.display('未完成')
                      }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                    /></span>
                  </li>
                  <li>
                    <span
                      ><img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt="" />{{
                        page.display('管理员确认安全规则')
                      }}</span
                    ><span class="state gray"
                      >{{ page.display('未完成')
                      }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                    /></span>
                  </li>
                  <li>
                    <span
                      ><img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt="" />{{
                        page.display('所有检查记录写入系统日志')
                      }}</span
                    ><span class="state gray"
                      >{{ page.display('未完成')
                      }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
                    /></span>
                  </li>
                </ul>
                <div class="note orange">
                  <img class="icon" src="/assets/9d7495a6b6b417c9.svg" alt="" /><span>{{
                    page.display('尚有5项未完成')
                  }}</span>
                </div>
              </section>
            </aside>
          </div>
        </main>
        <footer class="inspection-footer">
          <div>
            <button
              type="button"
              class=""
              @click="page.act('保存检查进度', undefined, '节点现场检查与启用')"
              :aria-disabled="!page.isAvailable('保存检查进度')"
              :title="page.actionTitle('保存检查进度')"
            >
              {{ page.display('保存检查进度') }}</button
            ><button
              type="button"
              class=""
              @click="page.act('取消并返回', undefined, '节点现场检查与启用')"
              :aria-disabled="!page.isAvailable('取消并返回')"
              :title="page.actionTitle('取消并返回')"
            >
              {{ page.display('取消并返回') }}
            </button>
          </div>
          <button
            type="button"
            class="muted"
            @click="page.act('提交检查结果', undefined, '节点现场检查与启用')"
            :aria-disabled="!page.isAvailable('提交检查结果')"
            :title="page.actionTitle('提交检查结果')"
          >
            {{ page.display('提交检查结果') }}
          </button>
        </footer>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
