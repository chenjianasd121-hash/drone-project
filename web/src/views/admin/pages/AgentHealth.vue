<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('agent-health')
</script>
<template>
  <div class="prototype-page theme-15a7671f56 health-page" data-page="agent-health">
    <div class="app-shell health-app admin-page-frame">
      <div class="work-area admin-page-frame">
        <main class="admin-page-main">
          <div class="page-heading health-heading">
            <div>
              <div class="title-with-status">
                <h1>{{ page.display('Agent连接与服务健康检查') }}</h1>
                <span class="tag amber">{{ page.checks.value ? '模拟通过' : '待检查' }}</span>
              </div>
              <p>{{ page.display('验证Agent身份、无人机绑定、心跳通信、服务模块和业务能力。') }}</p>
            </div>
            <div class="page-actions">
              <button
                type="button"
                class="button"
                @click="page.act('返回Agent列表', undefined, 'Agent连接与服务健康检查')"
                :aria-disabled="!page.isAvailable('返回Agent列表')"
                :title="page.actionTitle('返回Agent列表')"
              >
                {{ page.display('返回Agent列表') }}</button
              ><button
                type="button"
                class="button primary"
                @click="page.act('开始全部检查', undefined, 'Agent连接与服务健康检查')"
                :aria-disabled="!page.isAvailable('开始全部检查')"
                :title="page.actionTitle('开始全部检查')"
                :disabled="page.busy.value"
              >
                {{ page.display('开始全部检查') }}
              </button>
            </div>
          </div>
          <div class="health-layout">
            <div class="health-primary">
              <section class="panel health-summary">
                <div class="agent-summary">
                  <div class="summary-top">
                    <div class="cell-kv">
                      <div>
                        <span>{{ page.display('Agent编号') }}</span
                        ><strong>{{ page.display('AGENT-05') }}</strong>
                      </div>
                      <div>
                        <span>{{ page.display('Agent名称') }}</span
                        ><strong>{{ page.display('学校站机载Agent-02') }}</strong>
                      </div>
                      <div>
                        <span>{{ page.display('Agent类型') }}</span
                        ><strong
                          ><span class="tag blue">{{ page.display('模拟Agent') }}</span></strong
                        >
                      </div>
                      <div>
                        <span>{{ page.display('绑定无人机') }}</span
                        ><strong>{{ page.display('UAV-05') }}</strong>
                      </div>
                      <div>
                        <span>{{ page.display('所属配送站') }}</span
                        ><strong>{{ page.display('学校配送服务站') }}</strong>
                      </div>
                      <div>
                        <span>{{ page.display('部署环境') }}</span
                        ><strong>{{ page.display('演示环境') }}</strong>
                      </div>
                      <div>
                        <span>{{ page.display('Agent版本') }}</span
                        ><strong>{{ page.display('v0.1.0') }}</strong>
                      </div>
                    </div>
                  </div>
                  <div class="summary-bottom">
                    <div class="cell-kv">
                      <div>
                        <span>{{ page.display('设备管理状态') }}</span
                        ><strong
                          ><span class="tag green">{{ page.display('已启用') }}</span></strong
                        >
                      </div>
                      <div>
                        <span>{{ page.display('业务可用状态') }}</span
                        ><strong
                          ><span class="tag amber">{{
                            page.checks.value ? '模拟通过' : '待检查'
                          }}</span></strong
                        >
                      </div>
                      <div>
                        <span>{{ page.display('在线状态') }}</span
                        ><strong
                          ><span class="tag gray">{{
                            page.checks.value ? '模拟通过' : '未连接'
                          }}</span></strong
                        >
                      </div>
                      <div>
                        <span>{{ page.display('最近心跳') }}</span
                        ><strong>{{ page.display('暂无') }}</strong>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="inspection-progress">
                  <span>{{ page.display('整体检查进度') }}</span>
                  <p>
                    <strong>{{ page.display('2') }}</strong
                    >{{ page.display(' / 8 项已完成') }}
                  </p>
                  <div>
                    <i class="meter"><i style="width: 25%; color: #ffa300"></i></i
                    ><span>{{ page.display('25%') }}</span>
                  </div>
                </div>
              </section>
              <div class="mode-identity-row">
                <section class="panel inspection-mode">
                  <h2>{{ page.display('检查模式') }}</h2>
                  <div class="mode-buttons">
                    <button
                      type="button"
                      class="button mode active"
                      @click="page.act('模拟连接检查', undefined, '检查模式')"
                      :aria-disabled="!page.isAvailable('模拟连接检查')"
                      :title="page.actionTitle('模拟连接检查')"
                    >
                      <i class="radio-mark"></i>{{ page.display('模拟连接检查') }}</button
                    ><button
                      type="button"
                      class="button mode locked"
                      @click="page.act('实机连接检查', undefined, '检查模式')"
                      :aria-disabled="!page.isAvailable('实机连接检查')"
                      :title="page.actionTitle('实机连接检查')"
                    >
                      <i class="radio-mark"></i>{{ page.display('实机连接检查')
                      }}<img src="/assets/596bc79a999ffc3d.svg" alt="" />
                    </button>
                  </div>
                  <p class="small-note">
                    {{
                      page.display(
                        '模拟检查仅验证平台流程、状态上报和模块响应，不连接真实飞控，也不执行真实飞行动作。',
                      )
                    }}
                  </p>
                </section>
                <section class="panel identity-panel">
                  <h2>{{ page.display('1. Agent身份验证') }}</h2>
                  <div class="identity-content">
                    <div>
                      <div class="cell-kv identity-kv">
                        <div>
                          <span>{{ page.display('Agent编号') }}</span
                          ><strong>{{ page.display('AGENT-05') }}</strong>
                        </div>
                        <div>
                          <span>{{ page.display('设备标识') }}</span
                          ><strong>{{ page.display('DEVICE-YXSD-20260906-005') }}</strong>
                        </div>
                        <div>
                          <span>{{ page.display('注册状态') }}</span
                          ><strong>{{ page.display('已注册') }}</strong>
                        </div>
                        <div>
                          <span>{{ page.display('激活状态') }}</span
                          ><strong>{{ page.display('已激活') }}</strong>
                        </div>
                        <div>
                          <span>{{ page.display('凭证状态') }}</span
                          ><strong>{{ page.display('有效') }}</strong>
                        </div>
                        <div>
                          <span>{{ page.display('凭证状态') }}</span
                          ><strong>{{ page.display('有效') }}</strong>
                        </div>
                        <div>
                          <span>{{ page.display('环境匹配') }}</span
                          ><strong>{{ page.display('演示环境') }}</strong>
                        </div>
                      </div>
                    </div>
                    <div class="identity-results">
                      <div class="pass-row">
                        <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                          page.display('Agent注册信息完整')
                        }}</span
                        ><em>{{ page.display('已通过') }}</em>
                      </div>
                      <div class="pass-row">
                        <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                          page.display('设备身份与平台记录一致')
                        }}</span
                        ><em>{{ page.display('已通过') }}</em>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
              <section class="panel binding-panel">
                <h2>{{ page.display('2. 无人机绑定关系 ') }}</h2>
                <div class="health-binding">
                  <div class="binding-cards">
                    <div>
                      <strong>{{ page.display('UAV-05') }}</strong
                      ><span>{{ page.display('无人机编号') }}</span>
                    </div>
                    <img src="/assets/0883f2311a1b9626.svg" alt="" />
                    <div>
                      <strong>{{ page.display('AGENT-05') }}</strong
                      ><span>{{ page.display('Agent编号') }}</span>
                    </div>
                  </div>
                  <dl class="kv">
                    <div>
                      <dt>{{ page.display('无人机编号') }}</dt>
                      <dd>{{ page.display('UAV-05') }}</dd>
                    </div>
                    <div>
                      <dt>{{ page.display('无人机类型') }}</dt>
                      <dd>{{ page.display('模拟设备') }}</dd>
                    </div>
                    <div>
                      <dt>{{ page.display('Agent编号') }}</dt>
                      <dd>{{ page.display('AGENT-05') }}</dd>
                    </div>
                  </dl>
                  <dl class="kv">
                    <div>
                      <dt>{{ page.display('Agent类型') }}</dt>
                      <dd>{{ page.display('模拟Agent') }}</dd>
                    </div>
                    <div>
                      <dt>{{ page.display('绑定关系') }}</dt>
                      <dd>{{ page.display('唯一绑定') }}</dd>
                    </div>
                    <div>
                      <dt>{{ page.display('所属配送站') }}</dt>
                      <dd>{{ page.display('学校配送服务站') }}</dd>
                    </div>
                  </dl>
                  <div class="binding-config">
                    <span>{{ page.display('配置状态') }}</span
                    ><strong>{{ page.display('一致') }}</strong>
                  </div>
                  <div class="binding-valid">
                    <div class="pass-row">
                      <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                        page.display('无人机与Agent绑定关系有效')
                      }}</span
                      ><em>{{ page.display('已通过') }}</em>
                    </div>
                  </div>
                </div>
              </section>
              <div class="health-detail-columns">
                <div>
                  <section class="panel connection-panel">
                    <h2>{{ page.display('3. 连接与心跳 ') }}</h2>
                    <div class="connection-details">
                      <dl class="kv">
                        <div>
                          <dt>{{ page.display('WebSocket连接') }}</dt>
                          <dd>{{ page.checks.value ? '模拟通过' : '未检查' }}</dd>
                        </div>
                        <div>
                          <dt>{{ page.display('Agent在线状态') }}</dt>
                          <dd>{{ page.checks.value ? '模拟通过' : '未连接' }}</dd>
                        </div>
                        <div>
                          <dt>{{ page.display('心跳状态') }}</dt>
                          <dd>{{ page.display('未知') }}</dd>
                        </div>
                      </dl>
                      <dl class="kv">
                        <div>
                          <dt>{{ page.display('最后心跳') }}</dt>
                          <dd>{{ page.display('暂无') }}</dd>
                        </div>
                        <div>
                          <dt>{{ page.display('心跳周期') }}</dt>
                          <dd>{{ page.display('5秒') }}</dd>
                        </div>
                        <div>
                          <dt>{{ page.display('离线判定') }}</dt>
                          <dd>{{ page.display('15秒') }}</dd>
                        </div>
                      </dl>
                      <div class="connection-action">
                        <button
                          type="button"
                          class="button outline-orange"
                          @click="page.act('开始连接测试', undefined, '3. 连接与心跳')"
                          :aria-disabled="!page.isAvailable('开始连接测试')"
                          :title="page.actionTitle('开始连接测试')"
                        >
                          {{ page.display('开始连接测试') }}
                        </button>
                      </div>
                    </div>
                    <div class="connection-steps">
                      <div class="current">
                        <i></i><span>{{ page.checks.value ? '模拟通过' : '等待连接' }}</span>
                      </div>
                      <div class="">
                        <i></i><span>{{ page.display('身份验证') }}</span>
                      </div>
                      <div class="">
                        <i></i><span>{{ page.display('建立通信') }}</span>
                      </div>
                      <div class="">
                        <i></i><span>{{ page.display('接收心跳') }}</span>
                      </div>
                      <div class="">
                        <i></i><span>{{ page.display('连续心跳验证') }}</span>
                      </div>
                    </div>
                  </section>
                  <section class="panel report-panel">
                    <h2>{{ page.display('4. 状态与通信上报 ') }}</h2>
                    <p class="subtle-caption">{{ page.display('需要验证项：') }}</p>
                    <div class="reporting-content">
                      <div class="reporting-items">
                        <div>
                          <span>{{ page.display('基础设备状态上报') }}</span
                          ><span class="tag gray"
                            ><span class="with-dot gray"
                              ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                            ></span
                          >
                        </div>
                        <div>
                          <span>{{ page.display('Agent服务状态上报') }}</span
                          ><span class="tag gray"
                            ><span class="with-dot gray"
                              ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                            ></span
                          >
                        </div>
                        <div>
                          <span>{{ page.display('绑定无人机状态上报') }}</span
                          ><span class="tag gray"
                            ><span class="with-dot gray"
                              ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                            ></span
                          >
                        </div>
                        <div>
                          <span>{{ page.display('任务状态与阻止上报') }}</span
                          ><span class="tag gray"
                            ><span class="with-dot gray"
                              ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                            ></span
                          >
                        </div>
                        <div>
                          <span>{{ page.display('异常状态上报') }}</span
                          ><span class="tag gray"
                            ><span class="with-dot gray"
                              ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                            ></span
                          >
                        </div>
                        <div>
                          <span>{{ page.display('时间戳和数据新鲜度') }}</span
                          ><span class="tag gray"
                            ><span class="with-dot gray"
                              ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                            ></span
                          >
                        </div>
                      </div>
                      <div class="vertical-actions">
                        <button
                          type="button"
                          class="button"
                          @click="page.act('测试模拟上报', undefined, '4. 状态与通信上报')"
                          :aria-disabled="!page.isAvailable('测试模拟上报')"
                          :title="page.actionTitle('测试模拟上报')"
                        >
                          {{ page.display('测试模拟上报') }}
                        </button>
                        <p>{{ page.display('测试仅使用 模拟数据') }}</p>
                      </div>
                    </div>
                  </section>
                  <section class="panel telemetry-panel">
                    <h2>
                      {{ page.display('6. 模拟遥测上报 ')
                      }}<span class="tag blue">{{ page.display('模拟数据') }}</span>
                    </h2>
                    <div class="telemetry-content">
                      <div class="telemetry-values">
                        <div>
                          <span>{{ page.display('高度') }}</span
                          ><strong>{{ page.display('0m') }}</strong>
                        </div>
                        <div>
                          <span>{{ page.display('速度') }}</span
                          ><strong>{{ page.display('0m/s') }}</strong>
                        </div>
                        <div>
                          <span>{{ page.display('电量') }}</span
                          ><strong>{{ page.display('85%') }}</strong>
                        </div>
                        <div>
                          <span>{{ page.display('GPS/RTK状态') }}</span
                          ><strong>{{ page.display('模拟固定解') }}</strong>
                        </div>
                        <div>
                          <span>{{ page.display('数据延迟') }}</span
                          ><strong>{{ page.checks.value ? '模拟通过' : '待检测' }}</strong>
                        </div>
                        <div>
                          <span>{{ page.display('数据新鲜度') }}</span
                          ><strong>{{ page.checks.value ? '模拟通过' : '待检测' }}</strong>
                        </div>
                      </div>
                      <div class="vertical-actions">
                        <button
                          type="button"
                          class="button"
                          @click="page.act('发送模拟遥测', undefined, '6. 模拟遥测上报 模拟数据')"
                          :aria-disabled="!page.isAvailable('发送模拟遥测')"
                          :title="page.actionTitle('发送模拟遥测')"
                        >
                          {{ page.display('发送模拟遥测') }}
                        </button>
                        <p>{{ page.display('不连接真实无人机') }}</p>
                      </div>
                    </div>
                    <div class="vision-module">
                      <h2>{{ page.display('7. 画面与视觉模块 ') }}</h2>
                      <div class="vision-content">
                        <div class="video-placeholder">
                          <span>{{ page.display('16:9') }}</span
                          ><img src="/assets/1dba6af5110a012d.svg" alt="" />
                          <p>{{ page.display('等待模拟画面检查') }}</p>
                        </div>
                        <dl class="kv">
                          <div>
                            <dt>{{ page.display('画面服务') }}</dt>
                            <dd>{{ page.checks.value ? '模拟通过' : '未检查' }}</dd>
                          </div>
                          <div>
                            <dt>{{ page.display('分辨率配置') }}</dt>
                            <dd>{{ page.display('1280×720') }}</dd>
                          </div>
                          <div>
                            <dt>{{ page.display('目标Tag ID') }}</dt>
                            <dd>{{ page.display('TAG-NODE-007') }}</dd>
                          </div>
                          <div>
                            <dt>{{ page.display('视觉模块') }}</dt>
                            <dd>{{ page.display('vision-v0.1.0') }}</dd>
                          </div>
                          <div>
                            <dt>{{ page.display('识别状态') }}</dt>
                            <dd>{{ page.checks.value ? '模拟通过' : '未开始' }}</dd>
                          </div>
                        </dl>
                        <div class="vertical-actions">
                          <button
                            type="button"
                            class="button"
                            @click="page.act('测试模拟画面', undefined, '7. 画面与视觉模块')"
                            :aria-disabled="!page.isAvailable('测试模拟画面')"
                            :title="page.actionTitle('测试模拟画面')"
                          >
                            {{ page.display('测试模拟画面') }}</button
                          ><button
                            type="button"
                            class="button"
                            @click="page.act('测试AprilTag识别', undefined, '7. 画面与视觉模块')"
                            :aria-disabled="!page.isAvailable('测试AprilTag识别')"
                            :title="page.actionTitle('测试AprilTag识别')"
                          >
                            {{ page.display('测试AprilTag识别') }}
                          </button>
                        </div>
                      </div>
                      <p class="vision-note">
                        <img src="/assets/d0541702a72b817f.svg" alt="" />{{
                          page.display('本检查使用预设演示素材，不连接真实摄像头，也不执行投件。')
                        }}
                      </p>
                    </div>
                  </section>
                </div>
                <div>
                  <section class="panel service-check-panel">
                    <h2>{{ page.display('5. 服务模块健康') }}</h2>
                    <div class="table-scroll">
                      <el-table
                        class="service-check-table prototype-table"
                        :data="page.tables.value[0] || []"
                        row-key="id"
                        empty-text="暂无符合条件的记录"
                        :row-class-name="page.rowClass"
                        ><el-table-column label="服务模块" min-width="85"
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
                            ></template
                          ></el-table-column
                        ><el-table-column label="配置版本" min-width="85"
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
                            ><template v-if="row.variant === 6"
                              ><div class="prototype-cell">{{ row.values[1] }}</div></template
                            ></template
                          ></el-table-column
                        ><el-table-column label="当前状态" min-width="85"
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
                            ><template v-if="row.variant === 6"
                              ><div class="prototype-cell">{{ row.values[2] }}</div></template
                            ></template
                          ></el-table-column
                        ><el-table-column label="最近检查" min-width="85"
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
                            ><template v-if="row.variant === 6"
                              ><div class="prototype-cell">{{ row.values[3] }}</div></template
                            ></template
                          ></el-table-column
                        ><el-table-column label="操作" min-width="135"
                          ><template #default="{ row }"
                            ><template v-if="row.variant === 0"
                              ><div class="prototype-cell">
                                <button
                                  type="button"
                                  class="button"
                                  @click="page.act('检查', row.id, '')"
                                  :aria-disabled="!page.isAvailable('检查')"
                                  :title="page.actionTitle('检查')"
                                >
                                  {{ row.values[4] }}
                                </button>
                              </div></template
                            ><template v-if="row.variant === 1"
                              ><div class="prototype-cell">
                                <button
                                  type="button"
                                  class="button"
                                  @click="page.act('检查', row.id, '')"
                                  :aria-disabled="!page.isAvailable('检查')"
                                  :title="page.actionTitle('检查')"
                                >
                                  {{ row.values[4] }}
                                </button>
                              </div></template
                            ><template v-if="row.variant === 2"
                              ><div class="prototype-cell">
                                <button
                                  type="button"
                                  class="button"
                                  @click="page.act('检查', row.id, '')"
                                  :aria-disabled="!page.isAvailable('检查')"
                                  :title="page.actionTitle('检查')"
                                >
                                  {{ row.values[4] }}
                                </button>
                              </div></template
                            ><template v-if="row.variant === 3"
                              ><div class="prototype-cell">
                                <button
                                  type="button"
                                  class="button"
                                  @click="page.act('检查', row.id, '')"
                                  :aria-disabled="!page.isAvailable('检查')"
                                  :title="page.actionTitle('检查')"
                                >
                                  {{ row.values[4] }}
                                </button>
                              </div></template
                            ><template v-if="row.variant === 4"
                              ><div class="prototype-cell">
                                <button
                                  type="button"
                                  class="button"
                                  @click="page.act('检查', row.id, '')"
                                  :aria-disabled="!page.isAvailable('检查')"
                                  :title="page.actionTitle('检查')"
                                >
                                  {{ row.values[4] }}
                                </button>
                              </div></template
                            ><template v-if="row.variant === 5"
                              ><div class="prototype-cell">
                                <button
                                  type="button"
                                  class="button"
                                  @click="page.act('检查', row.id, '')"
                                  :aria-disabled="!page.isAvailable('检查')"
                                  :title="page.actionTitle('检查')"
                                >
                                  {{ row.values[4] }}
                                </button>
                              </div></template
                            ><template v-if="row.variant === 6"
                              ><div class="prototype-cell">
                                <button
                                  type="button"
                                  class="button"
                                  @click="page.act('检查', row.id, '')"
                                  :aria-disabled="!page.isAvailable('检查')"
                                  :title="page.actionTitle('检查')"
                                >
                                  {{ row.values[4] }}<img src="/assets/596bc79a999ffc3d.svg" alt="" />
                                </button></div></template></template></el-table-column
                      ></el-table>
                    </div>
                  </section>
                  <section class="panel auxiliary-panel">
                    <h2>{{ page.display('6. 业务模块健康') }}</h2>
                    <div class="auxiliary-grid">
                      <div>
                        <span>{{ page.display('Mission接收服务') }}</span
                        ><span class="with-dot gray"
                          ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                        ><span>{{ page.display('模拟设备验证') }}</span
                        ><span class="with-dot gray"
                          ><i></i>{{ page.checks.value ? '模拟通过' : '未检查' }}</span
                        ><span class="with-dot gray"
                          ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                        >
                      </div>
                      <div>
                        <span>{{ page.display('心跳上报') }}</span
                        ><span class="with-dot gray"
                          ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                        ><span>{{ page.display('学校配送服务站') }}</span
                        ><span class="with-dot gray"
                          ><i></i>{{ page.checks.value ? '模拟通过' : '未检查' }}</span
                        ><span class="with-dot gray"
                          ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                        >
                      </div>
                      <div>
                        <span>{{ page.display('TagongTag ID') }}</span
                        ><span class="with-dot gray"
                          ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                        ><span></span
                        ><span class="with-dot gray"
                          ><i></i>{{ page.checks.value ? '模拟通过' : '未检查' }}</span
                        ><span class="with-dot gray"
                          ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                        >
                      </div>
                    </div>
                  </section>
                  <section class="panel business-panel">
                    <h2>{{ page.display('8. 业务能力验证') }}</h2>
                    <p class="mission-test-id">
                      {{ page.display('测试Mission编号：TEST-MIS-20260906-001 ')
                      }}<span class="tag amber">{{ page.display('测试任务，不进入正式Mission列表') }}</span>
                    </p>
                    <p class="subtle-caption">{{ page.display('检查项目：') }}</p>
                    <div class="business-content">
                      <div class="business-items">
                        <div>
                          <span>{{ page.display('接收测试Mission') }}</span
                          ><span class="with-dot gray"
                            ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                          >
                        </div>
                        <div>
                          <span>{{ page.display('解析配送站与固定收货节点') }}</span
                          ><span class="with-dot gray"
                            ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                          >
                        </div>
                        <div>
                          <span>{{ page.display('上报任务阶段') }}</span
                          ><span class="with-dot gray"
                            ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                          >
                        </div>
                        <div>
                          <span>{{ page.display('上报模拟遥测') }}</span
                          ><span class="with-dot gray"
                            ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                          >
                        </div>
                        <div>
                          <span>{{ page.display('上报模拟画面状态') }}</span
                          ><span class="with-dot gray"
                            ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                          >
                        </div>
                        <div>
                          <span>{{ page.display('识别演示AprilTag') }}</span
                          ><span class="with-dot gray"
                            ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                          >
                        </div>
                        <div>
                          <span>{{ page.display('拒绝未授权的控制请求') }}</span
                          ><span class="with-dot gray"
                            ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                          >
                        </div>
                        <div>
                          <span>{{ page.display('禁止自动重复投件') }}</span
                          ><span class="with-dot gray"
                            ><i></i>{{ page.checks.value ? '模拟通过' : '未开始' }}</span
                          >
                        </div>
                      </div>
                      <div class="vertical-actions">
                        <button
                          type="button"
                          class="button"
                          @click="page.act('运行模拟业务检查', undefined, '8. 业务能力验证')"
                          :aria-disabled="!page.isAvailable('运行模拟业务检查')"
                          :title="page.actionTitle('运行模拟业务检查')"
                        >
                          {{ page.display('运行模拟业务检查') }}
                        </button>
                        <p>{{ page.display('仅使用模拟数据') }}<br />{{ page.display('验证业务流程') }}</p>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </div>
            <aside class="health-aside">
              <section class="panel device-panel">
                <h2>{{ page.display('设备绑定') }}</h2>
                <div class="device-pair">
                  <div>
                    <img src="/assets/c62c1edb27844228.svg" alt="" /><strong>{{
                      page.display('UAV-05')
                    }}</strong>
                  </div>
                  <img src="/assets/0883f2311a1b9626.svg" alt="" />
                  <div>
                    <img src="/assets/c62c1edb27844228.svg" alt="" /><strong>{{
                      page.display('AGENT-05')
                    }}</strong>
                  </div>
                </div>
                <p>
                  {{ page.display('状态：') }}<span class="tag green">{{ page.display('配置有效') }}</span>
                </p>
                <p>
                  {{ page.display('所属配送站：学校配送服务站 ')
                  }}<span class="tag blue">{{ page.display('模拟') }}</span>
                </p>
              </section>
              <section class="panel check-status-panel">
                <h2>{{ page.display('检查状态') }}</h2>
                <ul class="check-status-list">
                  <li>
                    <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                      page.display('身份验证')
                    }}</span
                    ><span class="with-dot green"><i></i>{{ page.display('通过') }}</span>
                  </li>
                  <li>
                    <img src="/assets/16a5e28470e4a1f2.svg" alt="" /><span>{{
                      page.display('绑定关系')
                    }}</span
                    ><span class="with-dot green"><i></i>{{ page.display('通过') }}</span>
                  </li>
                  <li>
                    <img src="/assets/4f3c67f2ce3f6ce0.svg" alt="" /><span>{{
                      page.display('通信连接')
                    }}</span
                    ><span class="tag amber">{{ page.checks.value ? '模拟通过' : '待检查' }}</span>
                  </li>
                  <li>
                    <img src="/assets/578adb53c42cdeaa.svg" alt="" /><span>{{
                      page.display('心跳状态')
                    }}</span
                    ><span class="tag amber">{{ page.checks.value ? '模拟通过' : '待检查' }}</span>
                  </li>
                  <li>
                    <img src="/assets/578adb53c42cdeaa.svg" alt="" /><span>{{
                      page.display('服务健康')
                    }}</span
                    ><span class="tag amber">{{ page.checks.value ? '模拟通过' : '待检查' }}</span>
                  </li>
                  <li>
                    <img src="/assets/578adb53c42cdeaa.svg" alt="" /><span>{{
                      page.display('模拟遥测')
                    }}</span
                    ><span class="tag amber">{{ page.checks.value ? '模拟通过' : '待检查' }}</span>
                  </li>
                  <li>
                    <img src="/assets/578adb53c42cdeaa.svg" alt="" /><span>{{
                      page.display('画面与视觉')
                    }}</span
                    ><span class="tag amber">{{ page.checks.value ? '模拟通过' : '待检查' }}</span>
                  </li>
                  <li>
                    <img src="/assets/578adb53c42cdeaa.svg" alt="" /><span>{{
                      page.display('业务能力')
                    }}</span
                    ><span class="tag amber">{{ page.checks.value ? '模拟通过' : '待检查' }}</span>
                  </li>
                </ul>
                <p class="check-status-count">{{ page.display('2 项通过 丨 6 项待检查') }}</p>
              </section>
              <section class="panel safety-rules">
                <h2><img src="/assets/2e07d9acfffc200a.svg" alt="" />{{ page.display('检查安全规则 ') }}</h2>
                <ul>
                  <li>
                    <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                      page.display('模拟Agent不连接真实飞控')
                    }}</span>
                  </li>
                  <li>
                    <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                      page.display('检查过程不启动电机')
                    }}</span>
                  </li>
                  <li>
                    <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                      page.display('检查过程不执行起飞、巡航或降落')
                    }}</span>
                  </li>
                  <li>
                    <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                      page.display('测试Mission不进入正式任务列表')
                    }}</span>
                  </li>
                  <li>
                    <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                      page.display('视频测试不触发实际投件')
                    }}</span>
                  </li>
                  <li>
                    <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                      page.display('完整凭证不在页面展示')
                    }}</span>
                  </li>
                  <li>
                    <img src="/assets/64bde54f05b63156.svg" alt="" /><span>{{
                      page.display('所有检查结果记录至系统日志')
                    }}</span>
                  </li>
                </ul>
              </section>
              <section class="panel history-panel">
                <h2>{{ page.display('最近检查记录 ') }}</h2>
                <div class="history-items">
                  <article>
                    <div>
                      <time>{{ page.display('2026-09-06 12:46') }}</time
                      ><span class="tag green">{{ page.display('已完成') }}</span>
                    </div>
                    <p>{{ page.display('设备管理状态检查') }}</p>
                    <p>{{ page.display('操作人：系统管理员') }}</p>
                  </article>
                  <article>
                    <div>
                      <time>{{ page.display('2026-09-06 12:48') }}</time
                      ><span class="tag green">{{ page.display('通过') }}</span>
                    </div>
                    <p>{{ page.display('Agent绑定关系检查') }}</p>
                  </article>
                  <article>
                    <div>
                      <time>{{ page.display('2026-09-06 12:50') }}</time
                      ><span class="tag amber">{{ page.display('待执行') }}</span>
                    </div>
                    <p>{{ page.display('等待连接检查') }}</p>
                  </article>
                </div>
              </section>
            </aside>
          </div>
          <section class="panel inspection-conclusion">
            <h2>{{ page.display('检查结论') }}</h2>
            <span class="tag amber">{{ page.checks.value ? '模拟通过' : '检查尚未完成' }}</span
            ><span>{{ page.display('全部必检项目通过后，才能将UAV-05和AGENT-05设置为业务可用。') }}</span
            ><button
              type="button"
              class="button"
              @click="page.act('⊘ 检查通过并设为业务可用', undefined, '检查结论')"
              :aria-disabled="!page.isAvailable('⊘ 检查通过并设为业务可用')"
              :title="page.actionTitle('⊘ 检查通过并设为业务可用')"
            >
              {{ page.display('⊘ 检查通过并设为业务可用') }}</button
            ><button
              type="button"
              class="button"
              @click="page.act('⊘ 检查未通过，保持待检查状态', undefined, '检查结论')"
              :aria-disabled="!page.isAvailable('⊘ 检查未通过，保持待检查状态')"
              :title="page.actionTitle('⊘ 检查未通过，保持待检查状态')"
            >
              {{ page.display('⊘ 检查未通过，保持待检查状态') }}
            </button>
          </section>
          <div class="health-footer">
            <span class="tag amber">{{ page.display('尚有 6 项必检项目未完成') }}</span>
            <div>
              <button
                type="button"
                class="button"
                @click="page.act('保存检查进度', undefined, 'Agent连接与服务健康检查')"
                :aria-disabled="!page.isAvailable('保存检查进度')"
                :title="page.actionTitle('保存检查进度')"
              >
                {{ page.display('保存检查进度') }}</button
              ><button
                type="button"
                class="button"
                @click="page.act('取消并返回', undefined, 'Agent连接与服务健康检查')"
                :aria-disabled="!page.isAvailable('取消并返回')"
                :title="page.actionTitle('取消并返回')"
              >
                {{ page.display('取消并返回') }}</button
              ><button
                type="button"
                class="button submit-check"
                @click="page.act('提交检查结果', undefined, 'Agent连接与服务健康检查')"
                :aria-disabled="!page.isAvailable('提交检查结果')"
                :title="page.actionTitle('提交检查结果')"
                :disabled="page.busy.value"
              >
                {{ page.display('提交检查结果') }}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
