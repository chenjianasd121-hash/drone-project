<script setup lang="ts">
import { ref } from 'vue'
import ComputerMap from '@/modules/delivery/components/ComputerMap.vue'
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
const page = useFidelityPage('ops-exception-confirm')
const computerMap = ref<InstanceType<typeof ComputerMap>>()
</script>
<template>
  <div class="fidelity-page fidelity-ops-exception-confirm" data-fidelity="ops-exception-confirm">
    <WorkspaceHeader role="OPERATOR" />

    <main class="page-shell">
      <div class="page-heading">
        <div>
          <h1>异常处置中心</h1>
          <p>及时识别配送风险，记录人工判断与处置结果，保障任务安全运行。</p>
        </div>
        <div class="refresh-controls">
          <span>最后更新：<time datetime="2026-09-03T10:28:36">2026-09-03 10:28:36</time></span>
          <div>
            <span id="refresh-label">自动刷新</span
            ><button
              class="switch"
              type="button"
              role="switch"
              aria-checked="true"
              aria-labelledby="refresh-label"
              @click="page.act('', undefined, 'switch')"
            ></button>
          </div>
        </div>
      </div>

      <section class="summary-cards" aria-label="异常状态统计">
        <div class="summary-card surface">
          <span class="summary-icon red"
            ><img src="/delivery-assets/ops-exceptions/warning-red.svg" alt="" width="37" height="37"
          /></span>
          <div>
            <h2>待处理异常</h2>
            <strong>3</strong>
          </div>
        </div>
        <div class="summary-card surface">
          <span class="summary-icon red"
            ><img src="/delivery-assets/ops-exceptions/priority-shield.svg" alt="" width="37" height="37"
          /></span>
          <div>
            <h2>高优先级</h2>
            <strong>1</strong>
          </div>
        </div>
        <div class="summary-card surface">
          <span class="summary-icon orange"
            ><img src="/delivery-assets/ops-exceptions/processing-clock.svg" alt="" width="39" height="39"
          /></span>
          <div>
            <h2>处理中</h2>
            <strong>1</strong>
          </div>
        </div>
        <div class="summary-card surface">
          <span class="summary-icon green"
            ><img src="/delivery-assets/ops-exceptions/success-check.svg" alt="" width="39" height="39"
          /></span>
          <div>
            <h2>今日已关闭</h2>
            <strong>8</strong>
          </div>
        </div>
      </section>

      <div class="workspace-grid">
        <section class="exception-list surface" aria-labelledby="list-title">
          <div class="list-heading">
            <h2 id="list-title">异常列表</h2>
            <span>共 12 条</span>
          </div>
          <div class="list-toolbar">
            <nav class="list-tabs" aria-label="异常状态">
              <button type="button" @click="page.act('全部', undefined, '')">全部</button
              ><button
                class="current"
                type="button"
                aria-current="true"
                @click="page.act('待处理', undefined, 'current')"
              >
                待处理</button
              ><button type="button" @click="page.act('处理中', undefined, '')">处理中</button
              ><button type="button" @click="page.act('已关闭', undefined, '')">已关闭</button>
            </nav>
            <button
              class="filter-button"
              type="button"
              aria-label="筛选异常"
              @click="page.act('筛选异常', undefined, 'filter-button')"
            >
              <img src="/delivery-assets/ops-exceptions/filter.svg" alt="" width="20" height="20" />
            </button>
          </div>
          <div class="exception-items">
            <template v-for="row in page.rows('g0')" :key="row.key"
              ><template v-if="row.variant === 0"
                ><button
                  type="button"
                  aria-current="true"
                  :class="page.recordClass(row)"
                  @click="
                    page.act(
                      'UAV-01 电量偏低当前电量 28%，Mission 正在配送中10:24:18待处理',
                      row.key,
                      'exception-item selected',
                    )
                  "
                >
                  <div class="exception-copy">
                    <img
                      src="/delivery-assets/ops-exceptions/warning-red.svg"
                      alt=""
                      width="39"
                      height="39"
                    />
                    <div>
                      <h3>{{ row.texts[0] }}</h3>
                      <p>{{ row.texts[1] }}</p>
                    </div>
                  </div>
                  <div class="exception-meta">
                    <time datetime="2026-09-03T10:24:18">{{ row.texts[2] }}</time
                    ><span class="status pending">{{ row.texts[3] }}</span>
                  </div>
                </button></template
              ><template v-if="row.variant === 1"
                ><button
                  type="button"
                  :class="page.recordClass(row)"
                  @click="
                    page.act(
                      'NODE-001 视觉识别超时连续 15 秒未识别目标 AprilTag10:18:42待处理',
                      row.key,
                      'exception-item',
                    )
                  "
                >
                  <div class="exception-copy">
                    <img
                      src="/delivery-assets/ops-exceptions/warning-orange.svg"
                      alt=""
                      width="39"
                      height="39"
                    />
                    <div>
                      <h3>{{ row.texts[0] }}</h3>
                      <p>{{ row.texts[1] }}</p>
                    </div>
                  </div>
                  <div class="exception-meta">
                    <time datetime="2026-09-03T10:18:42">{{ row.texts[2] }}</time
                    ><span class="status pending">{{ row.texts[3] }}</span>
                  </div>
                </button></template
              ><template v-if="row.variant === 2"
                ><button
                  type="button"
                  :class="page.recordClass(row)"
                  @click="
                    page.act(
                      'AGENT-01 心跳超时最近一次心跳已超过安全阈值10:10:06处理中',
                      row.key,
                      'exception-item',
                    )
                  "
                >
                  <div class="exception-copy">
                    <img
                      src="/delivery-assets/ops-exceptions/warning-orange.svg"
                      alt=""
                      width="39"
                      height="39"
                    />
                    <div>
                      <h3>{{ row.texts[0] }}</h3>
                      <p>{{ row.texts[1] }}</p>
                    </div>
                  </div>
                  <div class="exception-meta">
                    <time datetime="2026-09-03T10:10:06">{{ row.texts[2] }}</time
                    ><span class="status processing">{{ row.texts[3] }}</span>
                  </div>
                </button></template
              ><template v-if="row.variant === 3"
                ><button
                  type="button"
                  :class="page.recordClass(row)"
                  @click="
                    page.act('机载画面传输延迟当前视频延迟 1350ms09:56:31待处理', row.key, 'exception-item')
                  "
                >
                  <div class="exception-copy">
                    <img
                      src="/delivery-assets/ops-exceptions/information-blue.svg"
                      alt=""
                      width="36"
                      height="36"
                    />
                    <div>
                      <h3>{{ row.texts[0] }}</h3>
                      <p>{{ row.texts[1] }}</p>
                    </div>
                  </div>
                  <div class="exception-meta">
                    <time datetime="2026-09-03T09:56:31">{{ row.texts[2] }}</time
                    ><span class="status pending">{{ row.texts[3] }}</span>
                  </div>
                </button></template
              ><template v-if="row.variant === 4"
                ><button
                  type="button"
                  :class="page.recordClass(row)"
                  @click="
                    page.act(
                      'UAV-01 摄像头连接恢复视频数据流已经恢复正常09:42:20已关闭',
                      row.key,
                      'exception-item',
                    )
                  "
                >
                  <div class="exception-copy">
                    <img
                      src="/delivery-assets/ops-exceptions/success-check.svg"
                      alt=""
                      width="36"
                      height="36"
                    />
                    <div>
                      <h3>{{ row.texts[0] }}</h3>
                      <p>{{ row.texts[1] }}</p>
                    </div>
                  </div>
                  <div class="exception-meta">
                    <time datetime="2026-09-03T09:42:20">{{ row.texts[2] }}</time
                    ><span class="status closed">{{ row.texts[3] }}</span>
                  </div>
                </button></template
              ></template
            >
          </div>
        </section>

        <section class="detail-panel surface" aria-labelledby="detail-title">
          <div class="detail-heading">
            <span class="priority-badge">高优先级</span>
            <h2 id="detail-title">UAV-01 电量偏低</h2>
            <span class="pending-badge">待处理</span
            ><button
              class="source-button"
              type="button"
              @click="page.act('查看原始事件', undefined, 'source-button')"
            >
              查看原始事件<img
                src="/delivery-assets/ops-exceptions/external-link.svg"
                alt=""
                width="16"
                height="16"
              />
            </button>
          </div>
          <div class="detail-data">
            <dl>
              <div>
                <dt>异常编号</dt>
                <dd>ALM-20260903-002</dd>
              </div>
              <div>
                <dt>关联 Mission</dt>
                <dd>
                  <button
                    class="text-link"
                    type="button"
                    @click="page.act('MIS-20260903-008', undefined, 'text-link')"
                  >
                    {{ page.display('MIS-20260903-008') }}
                  </button>
                </dd>
              </div>
              <div>
                <dt>关联无人机</dt>
                <dd>
                  <button class="text-link" type="button" @click="page.act('UAV-01', undefined, 'text-link')">
                    UAV-01
                  </button>
                </dd>
              </div>
              <div>
                <dt>发生时间</dt>
                <dd><time datetime="2026-09-03T10:24:18">2026-09-03 10:24:18</time></dd>
              </div>
              <div>
                <dt>无人机状态</dt>
                <dd>配送中</dd>
              </div>
              <div>
                <dt>当前位置</dt>
                <dd>距 NODE-001 约 1.2km</dd>
              </div>
            </dl>
            <dl>
              <div>
                <dt>异常类型</dt>
                <dd>低电量告警</dd>
              </div>
              <div>
                <dt>关联订单</dt>
                <dd>
                  <button
                    class="text-link"
                    type="button"
                    @click="page.act('CYXD202609030008', undefined, 'text-link')"
                  >
                    {{ page.display('CYXD202609030008') }}
                  </button>
                </dd>
              </div>
              <div>
                <dt>关联 Agent</dt>
                <dd>
                  <button
                    class="text-link"
                    type="button"
                    @click="page.act('AGENT-01', undefined, 'text-link')"
                  >
                    AGENT-01
                  </button>
                </dd>
              </div>
              <div>
                <dt>当前电量</dt>
                <dd>28%</dd>
              </div>
              <div>
                <dt>Agent 状态</dt>
                <dd>在线</dd>
              </div>
              <div>
                <dt>最近遥测</dt>
                <dd>3 秒前</dd>
              </div>
            </dl>
          </div>
          <section class="risk-notice" aria-labelledby="risk-title">
            <h3 id="risk-title">风险说明</h3>
            <p>
              当前电量低于任务安全预警阈值。继续推进任务可能增加返航或安全降落风险，请结合实时遥测、任务阶段和现场情况进行人工判断。
            </p>
          </section>
          <section class="suggested-flow outlined" aria-labelledby="flow-title">
            <h3 id="flow-title">建议处置流程</h3>
            <ol>
              <li>
                <img
                  src="/delivery-assets/ops-exceptions/success-check.svg"
                  alt="已完成"
                  width="24"
                  height="24"
                /><span>核对任务状态</span>
              </li>
              <li>
                <img
                  src="/delivery-assets/ops-exceptions/success-check.svg"
                  alt="已完成"
                  width="24"
                  height="24"
                /><span>查看任务监控</span>
              </li>
              <li class="flow-current"><strong>3</strong><span>联系现场安全员</span></li>
              <li class="flow-next"><strong>4</strong><span>记录处置结果</span></li>
            </ol>
          </section>

          <form
            class="disposal-form outlined"
            aria-labelledby="record-title"
            novalidate="true"
            autocomplete="off"
            @submit.prevent="page.submit()"
          >
            <h3 id="record-title">人工处置记录</h3>
            <div class="form-row method-row">
              <span class="field-label">处置方式 <span class="required">*</span></span
              ><button
                class="select-look"
                type="button"
                aria-label="处置方式：请选择处置方式"
                @click="page.act('请选择处置方式', undefined, 'select-look')"
              >
                <span>请选择处置方式</span
                ><img src="/delivery-assets/ops-exceptions/chevron-down.svg" alt="" width="16" height="16" />
              </button>
            </div>
            <div class="form-row description-row">
              <label for="disposal-description">处置说明 <span class="required">*</span></label
              ><textarea
                id="disposal-description"
                rows="3"
                placeholder="请填写判断依据、已采取的措施和后续观察要求……"
                aria-required="true"
                v-model="page.textField('disposal-description').value"
                data-field="disposal-description"
              ></textarea>
            </div>
            <div class="form-row operator-row">
              <label for="operator">处置人</label
              ><input
                id="operator"
                type="text"
                readonly="true"
                v-model="page.form['operator']"
                data-field="operator"
              />
            </div>
            <label class="checkbox-line record-agreement"
              ><input
                type="checkbox"
                id="record-confirm"
                v-model="page.form['record-confirm']"
                data-field="record-confirm"
              /><span>我已核对异常详情，并了解本次处置可能产生的影响。</span></label
            >
            <div class="record-actions">
              <button
                class="secondary-button"
                type="button"
                @click="page.act('暂存记录', undefined, 'secondary-button')"
              >
                暂存记录</button
              ><button
                class="primary-button"
                type="button"
                @click="page.act('保存处置记录', undefined, 'primary-button')"
                :disabled="false || page.busy.value"
              >
                保存处置记录
              </button>
            </div>
          </form>
          <section class="danger-zone">
            <div>
              <h3>高风险操作</h3>
              <p>仅当任务存在明确风险并完成状态核对后，才可申请人工中止。</p>
            </div>
            <button
              id="open-termination"
              type="button"
              aria-haspopup="dialog"
              aria-controls="termination-dialog"
              aria-expanded="true"
              @click="page.act('人工中止 Mission', undefined, '')"
            >
              人工中止 Mission
            </button>
          </section>

          <section
            class="termination-dialog"
            id="termination-dialog"
            role="dialog"
            aria-modal="false"
            aria-labelledby="termination-title"
          >
            <div class="dialog-heading">
              <img src="/delivery-assets/ops-exceptions/warning-action.svg" alt="" width="26" height="26" />
              <h2 id="termination-title">确认人工中止任务？</h2>
              <button
                class="close-dialog"
                type="button"
                aria-label="关闭人工中止确认弹窗"
                @click="page.act('关闭人工中止确认弹窗', undefined, 'close-dialog')"
              >
                <img src="/delivery-assets/ops-exception-full/close.svg" alt="" width="18" height="18" />
              </button>
            </div>
            <dl class="dialog-data">
              <div>
                <dt>Mission</dt>
                <dd>{{ page.display('MIS-20260903-008') }}</dd>
              </div>
              <div>
                <dt>无人机</dt>
                <dd>UAV-01</dd>
              </div>
              <div>
                <dt>当前阶段</dt>
                <dd>正在前往收货节点</dd>
              </div>
              <div>
                <dt>当前位置</dt>
                <dd>距 NODE-001 约 1.2km</dd>
              </div>
              <div>
                <dt>当前电量</dt>
                <dd>28%</dd>
              </div>
            </dl>
            <div class="termination-reason">
              <span>中止原因 <span class="required">*</span></span
              ><button
                class="select-look"
                type="button"
                aria-label="中止原因：请选择中止原因"
                @click="page.act('请选择中止原因', undefined, 'select-look')"
              >
                <span>请选择中止原因</span
                ><img src="/delivery-assets/ops-exceptions/chevron-down.svg" alt="" width="16" height="16" />
              </button>
            </div>
            <textarea
              id="termination-description"
              rows="2"
              aria-label="中止依据"
              placeholder="请详细说明中止依据……"
              v-model="page.textField('termination-description').value"
              data-field="termination-description"
            ></textarea>
            <div class="termination-notice">
              <img
                src="/delivery-assets/ops-exception-full/notice-orange.svg"
                alt=""
                width="17"
                height="17"
              />
              <p>
                确认中止后，系统将停止发起新的业务动作，后续返航、安全降落或人工接管将由已配置的安全策略和现场人员决定。
              </p>
            </div>
            <label class="checkbox-line termination-agreement"
              ><input
                id="termination-confirm"
                type="checkbox"
                v-model="page.form['termination-confirm']"
                data-field="termination-confirm"
              /><span>我已确认当前 Mission 状态及中止影响。</span></label
            >
            <div class="dialog-actions">
              <button
                id="cancel-termination"
                class="secondary-button"
                type="button"
                @click="page.act('取消', undefined, 'secondary-button')"
              >
                取消</button
              ><button
                class="confirm-termination"
                type="button"
                @click="page.act('确认中止', undefined, 'confirm-termination')"
                :disabled="true || page.busy.value"
              >
                确认中止
              </button>
            </div>
          </section>
        </section>

        <div class="context-column">
          <section class="mission-panel surface" aria-labelledby="mission-title">
            <h2 id="mission-title">关联任务摘要</h2>
            <dl class="mission-data">
              <div>
                <dt>Mission</dt>
                <dd>
                  <button
                    class="text-link"
                    type="button"
                    @click="page.act('MIS-20260903-008', undefined, 'text-link')"
                  >
                    {{ page.display('MIS-20260903-008') }}
                  </button>
                </dd>
              </div>
              <div>
                <dt>无人机</dt>
                <dd>UAV-01</dd>
              </div>
              <div>
                <dt>配送路线</dt>
                <dd>学校配送服务站 → NODE-001</dd>
              </div>
              <div>
                <dt>当前阶段</dt>
                <dd>正在前往收货节点</dd>
              </div>
              <div>
                <dt>任务进度</dt>
                <dd class="mission-progress">
                  <span
                    role="progressbar"
                    aria-label="任务进度"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow="48"
                    ><i></i></span
                  ><span>48%</span>
                </dd>
              </div>
              <div>
                <dt>当前速度</dt>
                <dd>6.2m/s</dd>
              </div>
              <div>
                <dt>飞行高度</dt>
                <dd>28m</dd>
              </div>
              <div>
                <dt>最新遥测</dt>
                <dd><time datetime="2026-09-03T10:28:33">10:28:33</time></dd>
              </div>
            </dl>
            <button
              class="monitor-button"
              type="button"
              @click="page.act('进入任务监控', undefined, 'monitor-button')"
            >
              进入任务监控
            </button>
            <div class="mini-map" role="group" aria-label="真实地图与任务图标示意">
              <ComputerMap
                ref="computerMap"
                compact
                :scene="{ markers: [], paths: [], emptyLabel: '未关联真实任务' }"
                status-text="未关联真实任务"
              />
            </div>
          </section>
          <section class="safety-panel surface" aria-labelledby="safety-title">
            <h2 id="safety-title">
              <img
                src="/delivery-assets/ops-exceptions/safety-shield.svg"
                alt=""
                width="20"
                height="23"
              />安全处置原则
            </h2>
            <ol>
              <li>以人身安全与设备安全为最高优先级。</li>
              <li>核实信息，避免基于单一告警做出结论。</li>
              <li>处置前确认任务阶段与周边环境情况。</li>
              <li>与现场人员充分沟通，确保信息同步。</li>
              <li>完整记录处置过程与结果，便于追溯。</li>
            </ol>
          </section>
          <section class="activity-panel surface" aria-labelledby="activity-title">
            <h2 id="activity-title">最近处置动态</h2>
            <ol class="activity-list">
              <li>
                <time datetime="2026-09-03T10:20:15">10:20:15</time>
                <p>AGENT-02 心跳超时 <span>已恢复</span></p>
              </li>
              <li>
                <time datetime="2026-09-03T10:05:42">10:05:42</time>
                <p>NODE-002 视觉识别超时 <span class="processing">处理中</span></p>
              </li>
              <li>
                <time datetime="2026-09-03T09:50:18">09:50:18</time>
                <p>UAV-02 电量偏低 <span class="closed">已关闭</span></p>
              </li>
              <li>
                <time datetime="2026-09-03T09:32:07">09:32:07</time>
                <p>机载画面传输延迟 <span class="closed">已关闭</span></p>
              </li>
              <li>
                <time datetime="2026-09-03T09:15:33">09:15:33</time>
                <p>AGENT-01 心跳超时 <span class="processing">处理中</span></p>
              </li>
            </ol>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>
<style scoped src="./ops-exception-confirm.css"></style>
<style scoped>
.mini-map > img,
.mini-map > span {
  pointer-events: none;
}
</style>
