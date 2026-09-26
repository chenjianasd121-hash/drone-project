<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('settings-delivery')
</script>
<template>
  <div class="prototype-page theme-17949b2f8c delivery base" data-page="settings-delivery">
    <div class="page-shell admin-page-frame">
      <div class="workspace admin-page-frame">
        <main class="admin-page-main">
          <header class="page-heading">
            <div>
              <h1 tabindex="-1" id="page-title">系统设置</h1>
              <p>配置平台基础信息、配送业务规则、通知方式与系统安全策略。</p>
            </div>
            <div class="heading-actions">
              <button
                type="button"
                class="button"
                @click="page.act('查看变更记录', undefined, '系统设置')"
                :aria-disabled="!page.isAvailable('查看变更记录')"
                :title="page.actionTitle('查看变更记录')"
              >
                查看变更记录</button
              ><button
                type="button"
                class="button primary"
                @click="page.act('保存全部设置', undefined, '系统设置')"
                :aria-disabled="!page.isAvailable('保存全部设置')"
                :title="page.actionTitle('保存全部设置')"
                :disabled="page.busy.value"
              >
                保存全部设置
              </button>
            </div>
          </header>
          <section class="change-alert">
            <div>
              <img class="icon" src="/assets/43eef05222c858d8.svg" alt="" aria-hidden="true" />
              <div>
                <h2>配置变更提醒</h2>
                <p>
                  配送业务规则变更可能影响普通用户下单、订单调度和后续Mission创建，请确认配置内容后再保存。
                </p>
              </div>
            </div>
            <div class="updated">
              <span>最近修改： 2026-09-06 13:28</span><span>操作人： 系统管理员</span>
            </div>
          </section>
          <div class="delivery-top">
            <nav class="settings-tabs" aria-label="系统设置分类">
              <button
                type="button"
                class="button"
                @click="page.act('基础信息', undefined, '基础配送模式')"
                :aria-disabled="!page.isAvailable('基础信息')"
                :title="page.actionTitle('基础信息')"
              >
                基础信息</button
              ><button
                type="button"
                class="button active"
                aria-current="page"
                @click="page.act('配送业务规则', undefined, '基础配送模式')"
                :aria-disabled="!page.isAvailable('配送业务规则')"
                :title="page.actionTitle('配送业务规则')"
              >
                配送业务规则</button
              ><button
                type="button"
                class="button"
                @click="page.act('通知设置', undefined, '基础配送模式')"
                :aria-disabled="!page.isAvailable('通知设置')"
                :title="page.actionTitle('通知设置')"
              >
                通知设置</button
              ><button
                type="button"
                class="button"
                @click="page.act('账号安全', undefined, '基础配送模式')"
                :aria-disabled="!page.isAvailable('账号安全')"
                :title="page.actionTitle('账号安全')"
              >
                账号安全</button
              ><button
                type="button"
                class="button"
                @click="page.act('日志与数据', undefined, '基础配送模式')"
                :aria-disabled="!page.isAvailable('日志与数据')"
                :title="page.actionTitle('日志与数据')"
              >
                日志与数据</button
              ><button
                type="button"
                class="button"
                @click="page.act('系统状态', undefined, '基础配送模式')"
                :aria-disabled="!page.isAvailable('系统状态')"
                :title="page.actionTitle('系统状态')"
              >
                系统状态
              </button>
            </nav>
            <section class="panel delivery-mode">
              <h2>基础配送模式</h2>
              <p>配置普通用户下单和调度运营人员创建Mission的必须遵循的基础业务规则。</p>
              <h3>配送模式</h3>
              <div class="mode-field">
                <span>固定配送站 → 固定收货节点</span><span class="tag green">已启用</span
                ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true" />
              </div>
              <div class="note blue">
                <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" />
                <div>
                  普通用户只能选择系统已启用的配送站和固定收货节点，不得填写任意地址或自定义投放位置。
                </div>
              </div>
            </section>
            <section class="panel order-rules">
              <h2>订单创建规则</h2>
              <div class="rule">
                <span>仅登录用户可以创建订单</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>仅登录用户可以查看配送追踪</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>仅允许选择已启用配送站</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>仅允许选择已启用收货节点</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>下单时验证手机号</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>下单时确认配送安全须知</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>允许用户填写任意配送地址</span
                ><span class="rule-state"
                  ><span class="switch" role="img" aria-label="已关闭"></span
                  ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                /></span>
              </div>
            </section>
            <section class="panel package-rules">
              <h2>包裹限制</h2>
              <label class="quantity"
                ><span>平台默认最大包裹重量</span
                ><PrototypeControl
                  aria-label="平台默认最大包裹重量"
                  v-model="page.form['f0']"
                  mode="text"
                  data-field="f0"
                  :disabled="false || page.busy.value"
                  class="prototype-input"
                /><span>kg</span></label
              ><label class="quantity"
                ><span>默认最大包裹数量</span
                ><PrototypeControl
                  aria-label="默认最大包裹数量"
                  v-model="page.form['f1']"
                  mode="text"
                  data-field="f1"
                  :disabled="false || page.busy.value"
                  class="prototype-input"
                /><span>件</span></label
              >
              <h3>允许包裹类型</h3>
              <div class="package-types">
                <label class="choice"
                  ><PrototypeControl
                    v-model="page.form['f2']"
                    mode="checkbox"
                    data-field="f2"
                    type="checkbox"
                    :disabled="false || page.busy.value"
                    aria-label="生活用品"
                    class=""
                  /><span>生活用品</span></label
                ><label class="choice"
                  ><PrototypeControl
                    v-model="page.form['f3']"
                    mode="checkbox"
                    data-field="f3"
                    type="checkbox"
                    :disabled="false || page.busy.value"
                    aria-label="文件资料"
                    class=""
                  /><span>文件资料</span></label
                ><label class="choice"
                  ><PrototypeControl
                    v-model="page.form['f4']"
                    mode="checkbox"
                    data-field="f4"
                    type="checkbox"
                    :disabled="false || page.busy.value"
                    aria-label="小型农产品"
                    class=""
                  /><span>小型农产品</span></label
                ><label class="choice"
                  ><PrototypeControl
                    v-model="page.form['f5']"
                    mode="checkbox"
                    data-field="f5"
                    type="checkbox"
                    :disabled="false || page.busy.value"
                    aria-label="医疗应急小件"
                    class=""
                  /><span>医疗应急小件</span></label
                ><label class="choice"
                  ><PrototypeControl
                    v-model="page.form['f6']"
                    mode="checkbox"
                    data-field="f6"
                    type="checkbox"
                    :disabled="false || page.busy.value"
                    aria-label="其他审核通过的轻小件"
                    class=""
                  /><span>其他审核通过的轻小件</span></label
                >
              </div>
              <h3>禁止配送物品</h3>
              <div class="prohibited">
                <span class="tag gray">易燃易爆物</span><span class="tag gray">腐蚀性物品</span
                ><span class="tag gray">违禁品</span><span class="tag gray">活体动物</span
                ><span class="tag gray">超过设备载重的物品</span
                ><span class="tag gray">无法安全固定的物品</span>
              </div>
              <div class="note amber">
                <img class="icon" src="/assets/e4101c6ac543a6b9.svg" alt="" aria-hidden="true" />
                <div>具体订单还需同时满足配送站、无人机和收货节点的能力限制。</div>
              </div>
            </section>
            <section class="panel dispatch-rules">
              <h2>订单确认与调度</h2>
              <div class="rule">
                <span>订单提交后必须由调度运营人员确认</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>系统自动创建Mission</span
                ><span class="rule-state"
                  ><span class="switch" role="img" aria-label="已关闭"></span
                  ><img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>仅授权调度运营人员可以创建Mission</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>创建Mission前必须分配无人机和Agent</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>创建Mission前必须完成业务检查</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/d394b4ecf62c54a1.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>管理员可以直接创建配送Mission</span
                ><span class="rule-state"
                  ><span class="switch" role="img" aria-label="已关闭"></span
                  ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="note blue">
                <img class="icon" src="/assets/1875d6924bff4f67.svg" alt="" aria-hidden="true" />
                <div>管理员负责配置和审计，不代替调度运营人员执行日常任务调度。</div>
              </div>
            </section>
          </div>
          <div class="delivery-mid">
            <section class="panel cancel-rules">
              <h2>订单取消规则</h2>
              <div class="cancel-fields">
                <div>
                  <span>Mission创建前</span>
                  <div class="select-display">
                    用户可以直接申请取消<img
                      class="icon"
                      src="/assets/e6d3f267bde1732c.svg"
                      alt=""
                      aria-hidden="true"
                    />
                  </div>
                  <span class="tag green">已启用</span>
                </div>
                <div>
                  <span>Mission创建后、<br />无人机起飞前</span>
                  <div class="select-display">
                    由调度运营人员审核取消申请<img
                      class="icon"
                      src="/assets/e6d3f267bde1732c.svg"
                      alt=""
                      aria-hidden="true"
                    />
                  </div>
                  <span class="tag blue">已配置</span>
                </div>
                <div>
                  <span>无人机起飞后</span>
                  <div class="select-display">
                    用户只能提交服务请求，<br />不能直接中止Mission<img
                      class="icon"
                      src="/assets/e6d3f267bde1732c.svg"
                      alt=""
                      aria-hidden="true"
                    />
                  </div>
                  <span class="tag gray">已锁定</span>
                </div>
              </div>
              <div class="note amber">
                <img class="icon" src="/assets/e4101c6ac543a6b9.svg" alt="" aria-hidden="true" />
                <div>用户端取消操作不能直接触发返航、降落、电机控制或Mission中止。</div>
              </div>
            </section>
            <section class="panel mission-rules">
              <h2>Mission执行安全规则</h2>
              <div class="check-list">
                <p class="checked">
                  <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span
                    >Mission启动前必须完成起飞前检查</span
                  >
                </p>
                <p class="checked">
                  <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span
                    >无人机和Agent必须在线且绑定关系有效</span
                  >
                </p>
                <p class="checked">
                  <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span
                    >任务数据必须包含有效配送站和收货节点</span
                  >
                </p>
                <p class="checked">
                  <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span
                    >目标节点必须配置唯一AprilTag</span
                  >
                </p>
                <p class="checked">
                  <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span
                    >异常状态下禁止新的高风险业务动作</span
                  >
                </p>
                <p class="checked">
                  <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span
                    >人工中止必须填写原因并二次确认</span
                  >
                </p>
                <p class="checked">
                  <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span
                    >所有指令必须具有唯一命令ID</span
                  >
                </p>
                <p class="checked">
                  <img class="icon" src="/assets/e0f065ae17a94701.svg" alt="" aria-hidden="true" /><span
                    >所有状态变化必须记录事件日志</span
                  >
                </p>
              </div>
            </section>
            <section class="panel visual-rules">
              <h2>视觉识别与受控投件</h2>
              <div class="rule">
                <span>识别正确目标AprilTag后才能进入投件流程</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>允许未识别目标时人工强制投件</span
                ><span class="rule-state"
                  ><span class="switch" role="img" aria-label="已关闭"></span
                  ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>投件前检查目标区域状态</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>投件失败后自动重复释放</span
                ><span class="rule-state"
                  ><span class="switch" role="img" aria-label="已关闭"></span
                  ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>记录识别结果与投件事件</span
                ><span class="rule-state"
                  ><span class="switch on" role="img" aria-label="已开启"></span
                  ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="rule">
                <span>普通用户可以控制投件</span
                ><span class="rule-state"
                  ><span class="switch" role="img" aria-label="已关闭"></span
                  ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                /></span>
              </div>
              <div class="note amber">
                <img class="icon" src="/assets/e4101c6ac543a6b9.svg" alt="" aria-hidden="true" />
                <div>禁止自动重复释放。投件失败后必须停止新的释放动作，并进入异常处置流程。</div>
              </div>
            </section>
            <section class="panel exception-rules">
              <h2>异常与人工处置</h2>
              <div class="exception-grid">
                <div>
                  <div class="exception-head">异常类型 <span>生成异常告警</span></div>
                  <div class="exception-line">
                    <span>无人机低电量</span
                    ><img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" />
                  </div>
                  <div class="exception-line">
                    <span>Agent离线</span
                    ><img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" />
                  </div>
                  <div class="exception-line">
                    <span>通信中断</span
                    ><img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" />
                  </div>
                  <div class="exception-line">
                    <span>视觉识别超时</span
                    ><img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" />
                  </div>
                  <div class="exception-line">
                    <span>AprilTag不匹配</span
                    ><img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" />
                  </div>
                  <div class="exception-line">
                    <span>机舱面罩异常</span
                    ><img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" />
                  </div>
                  <div class="exception-line">
                    <span>投件机构异常</span
                    ><img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" />
                  </div>
                  <div class="exception-line">
                    <span>任务状态超时</span
                    ><img class="icon" src="/assets/69580f9125294fe4.svg" alt="" aria-hidden="true" />
                  </div>
                </div>
                <div>
                  <div class="rule">
                    <span>高优先级异常立即通知调度运营人员</span
                    ><span class="rule-state"
                      ><span class="switch on" role="img" aria-label="已开启"></span
                      ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                    /></span>
                  </div>
                  <div class="rule">
                    <span>Agent离线即禁止创建新Mission</span
                    ><span class="rule-state"
                      ><span class="switch on" role="img" aria-label="已开启"></span
                      ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                    /></span>
                  </div>
                  <div class="rule">
                    <span>视觉识别失败时禁止投件</span
                    ><span class="rule-state"
                      ><span class="switch on" role="img" aria-label="已开启"></span
                      ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                    /></span>
                  </div>
                  <div class="rule">
                    <span>异常可以在通知应用中直接处理</span
                    ><span class="rule-state"
                      ><span class="switch" role="img" aria-label="已关闭"></span
                      ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                    /></span>
                  </div>
                  <div class="rule">
                    <span>人工处置必须填写业务处理记录</span
                    ><span class="rule-state"
                      ><span class="switch on" role="img" aria-label="已开启"></span
                      ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                    /></span>
                  </div>
                  <div class="rule">
                    <span>任务状态允许删除</span
                    ><span class="rule-state"
                      ><span class="switch" role="img" aria-label="已关闭"></span
                      ><img class="icon" src="/assets/5f9d2ac8a2ef77b9.svg" alt="" aria-hidden="true"
                    /></span>
                  </div>
                </div>
              </div>
            </section>
          </div>
          <div class="delivery-bottom">
            <section class="panel permissions">
              <h2>数据与权限范围</h2>
              <div class="permission-cards">
                <article>
                  <img class="icon" src="/assets/ff65c50e030dc7c9.svg" alt="" aria-hidden="true" />
                  <h3>普通用户</h3>
                  <p>只能查看本人订单和配送状态</p>
                </article>
                <article>
                  <img class="icon" src="/assets/ff65c50e030dc7c9.svg" alt="" aria-hidden="true" />
                  <h3>调度运营</h3>
                  <p>只能查看所属配送站及授权范围内的数据</p>
                </article>
                <article>
                  <img class="icon" src="/assets/ff65c50e030dc7c9.svg" alt="" aria-hidden="true" />
                  <h3>系统管理员</h3>
                  <p>可以查看平台配置和审计数据，但不直接执行飞行任务</p>
                </article>
              </div>
            </section>
            <section class="panel effective-range">
              <h2>规则生效范围</h2>
              <div class="scope-grid">
                <div class="scope-roles">
                  <article>
                    <h3>普通用户端</h3>
                    <p>影响下单、取消和配送追踪</p>
                  </article>
                  <article>
                    <h3>调度运营端</h3>
                    <p>影响订单确认、Mission创建和异常处置</p>
                  </article>
                  <article>
                    <h3>系统管理后台</h3>
                    <p>影响设备、站点、节点与权限校验</p>
                  </article>
                  <article>
                    <h3>Agent服务</h3>
                    <p>接收规则结果，但不能绕过平台安全限制</p>
                  </article>
                </div>
                <div class="scope-method">
                  <h3>生效方式</h3>
                  <p>保存后对新创建的订单和Mission生效</p>
                  <h3>历史已完成任务</h3>
                  <p>不追溯修改</p>
                  <h3>执行中Mission</h3>
                  <p>保持创建时规则，不自动覆盖</p>
                </div>
              </div>
            </section>
            <section class="panel current-changes">
              <h2>当前修改</h2>
              <p class="empty-changes">暂无未保存的修改</p>
            </section>
          </div>
        </main>
        <footer class="save-footer">
          <div>
            <span>上次保存： <time>2026-09-06 13:28:06</time></span
            ><span>保存人： 系统管理员</span>
          </div>
          <div>
            <button
              type="button"
              class="button"
              @click="page.act('恢复未保存内容', undefined, '系统设置')"
              :aria-disabled="!page.isAvailable('恢复未保存内容')"
              :title="page.actionTitle('恢复未保存内容')"
            >
              恢复未保存内容</button
            ><button
              type="button"
              class="button primary"
              @click="page.act('保存配送业务规则', undefined, '系统设置')"
              :aria-disabled="!page.isAvailable('保存配送业务规则')"
              :title="page.actionTitle('保存配送业务规则')"
              :disabled="page.busy.value"
            >
              保存配送业务规则
            </button>
          </div>
        </footer>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
