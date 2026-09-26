<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('settings-security')
</script>
<template>
  <div class="prototype-page theme-4b36146972 main-page security-page" data-page="settings-security">
    <div class="app-shell admin-page-frame">
      <div class="main-shell admin-page-frame">
        <main class="workspace admin-page-main">
          <div class="page-heading">
            <div>
              <h1>系统设置</h1>
              <p>配置平台基础信息、配送业务规则、通知方式与系统安全策略。</p>
            </div>
            <div class="page-actions">
              <button
                type="button"
                class="button"
                @click="page.act('查看安全日志', undefined, '系统设置')"
                :aria-disabled="!page.isAvailable('查看安全日志')"
                :title="page.actionTitle('查看安全日志')"
              >
                查看安全日志</button
              ><button
                type="button"
                class="button primary"
                @click="page.act('保存账号安全设置', undefined, '系统设置')"
                :aria-disabled="!page.isAvailable('保存账号安全设置')"
                :title="page.actionTitle('保存账号安全设置')"
                :disabled="page.busy.value"
              >
                保存账号安全设置
              </button>
            </div>
          </div>
          <section class="config-notice">
            <img src="/assets/a5d2dc4cde8b1777.svg" class="" alt="" />
            <div>
              <strong>账号安全配置提醒</strong>
              <p>登录、密码、会话和权限保护规则会影响三端账号访问，请谨慎修改并保留完整审计记录。</p>
            </div>
            <div class="change-meta">
              <span>最近修改：2026-09-06 14:46</span><span>操作人：系统管理员</span>
            </div>
          </section>
          <div class="security-upper">
            <nav class="settings-tabs" aria-label="系统设置分类">
              <button type="button" class="button settings-tab" @click="page.go('settings-basic')">
                <span>基础信息</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-delivery')">
                <span>配送业务规则</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-notifications')">
                <img src="/assets/4071070267b8a645.svg" class="" alt="" /><span>通知设置</span></button
              ><button type="button" class="button settings-tab active" @click="page.go('settings-security')">
                <img src="/assets/a5d2dc4cde8b1777.svg" class="" alt="" /><span>账号安全</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-data')">
                <img src="/assets/e7a3778e29cd7977.svg" class="" alt="" /><span>日志与数据</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-status')">
                <img src="/assets/526fd0399692bfe1.svg" class="" alt="" /><span>系统状态</span>
              </button>
            </nav>
            <div class="security-top-panels">
              <div class="security-row-one">
                <section class="panel identities">
                  <div class="panel-title"><h2>账号与身份体系</h2></div>
                  <div class="identity-cards">
                    <article class="identity-card">
                      <div class="identity-title">
                        <img src="/assets/a5eeb22c952cba5b.svg" class="" alt="" />
                        <div>
                          <strong>普通用户</strong>
                          <p>USER</p>
                        </div>
                      </div>
                      <div class="kv-list">
                        <div class="kv-row">
                          <span>登录方式：</span><span>手机号或账号 +<br />密码 + 图形验证码</span>
                        </div>
                        <div class="kv-row">
                          <span>公开注册：</span
                          ><PrototypeControl
                            v-model="page.form.registrationAllowed"
                            mode="switch"
                            aria-label="允许普通用户注册"
                          />
                        </div>
                        <div class="kv-row"><span>账号审核：</span><span>不需要管理员逐条审核</span></div>
                        <div class="kv-row"><span>数据范围：</span><span>仅本人数据</span></div>
                      </div>
                    </article>
                    <article class="identity-card">
                      <div class="identity-title">
                        <img src="/assets/5e23ecd948eafaa3.svg" class="" alt="" />
                        <div>
                          <strong>调度运营</strong>
                          <p>OPERATOR</p>
                        </div>
                      </div>
                      <div class="kv-list">
                        <div class="kv-row">
                          <span>登录方式：</span><span>运营账号 + 密码 +<br />图形验证码</span>
                        </div>
                        <div class="kv-row"><span>公开注册：</span><span>仅允许提交申请</span></div>
                        <div class="kv-row"><span>账号审核：</span><span>必须由管理员审核</span></div>
                        <div class="kv-row"><span>数据范围：</span><span>所属配送站</span></div>
                      </div>
                    </article>
                    <article class="identity-card">
                      <div class="identity-title">
                        <img src="/assets/a5d2dc4cde8b1777.svg" class="" alt="" />
                        <div>
                          <strong>系统管理员</strong>
                          <p>ADMIN</p>
                        </div>
                      </div>
                      <div class="kv-list">
                        <div class="kv-row">
                          <span>登录方式：</span><span>管理员账号 +<br />密码 + 图形验证码</span>
                        </div>
                        <div class="kv-row"><span>公开注册：</span><span>禁止</span></div>
                        <div class="kv-row"><span>账号创建：</span><span>由系统负责人统一创建</span></div>
                        <div class="kv-row"><span>数据范围：</span><span>全平台配置与审计</span></div>
                      </div>
                    </article>
                  </div>
                </section>
                <section class="panel password-panel">
                  <div class="panel-title"><h2>密码安全策略</h2></div>
                  <div class="split password-split">
                    <div class="kv-list">
                      <div class="kv-row">
                        <span>密码最小长度：</span
                        ><span
                          ><span class="number-field"
                            ><PrototypeControl
                              class="field prototype-input"
                              aria-label="配置数值 8"
                              v-model="page.form['f1']"
                              mode="text"
                              data-field="f1"
                              :disabled="false || page.busy.value" /></span
                        ></span>
                      </div>
                      <div class="kv-row">
                        <span>密码最大长度：</span
                        ><span
                          ><span class="number-field"
                            ><PrototypeControl
                              class="field prototype-input"
                              aria-label="配置数值 20"
                              v-model="page.form['f2']"
                              mode="text"
                              data-field="f2"
                              :disabled="false || page.busy.value" /></span
                        ></span>
                      </div>
                      <div class="kv-row">
                        <span>必须包含英文字母：</span
                        ><span
                          >开启
                          <span class="switch-group"
                            ><PrototypeControl
                              class=""
                              aria-label="配置状态"
                              v-model="page.form['f3']"
                              mode="switch"
                              data-field="f3"
                              :disabled="false || page.busy.value" /></span
                        ></span>
                      </div>
                      <div class="kv-row">
                        <span>必须包含数字：</span
                        ><span
                          >开启
                          <span class="switch-group"
                            ><PrototypeControl
                              class=""
                              aria-label="配置状态"
                              v-model="page.form['f4']"
                              mode="switch"
                              data-field="f4"
                              :disabled="false || page.busy.value" /></span
                        ></span>
                      </div>
                      <div class="kv-row">
                        <span>必须包含特殊字符：</span
                        ><span
                          >关闭
                          <span class="switch-group"
                            ><PrototypeControl
                              class=""
                              aria-label="配置状态"
                              v-model="page.form['f5']"
                              mode="switch"
                              data-field="f5"
                              :disabled="false || page.busy.value" /></span
                        ></span>
                      </div>
                    </div>
                    <div class="kv-list">
                      <div class="kv-row">
                        <span>禁止使用常见弱密码：</span
                        ><span
                          ><span class="switch-group"
                            ><PrototypeControl
                              class=""
                              aria-label="禁止常见弱密码"
                              v-model="page.form['f6']"
                              mode="switch"
                              data-field="f6"
                              :disabled="false || page.busy.value"
                            /><span>开启</span></span
                          ></span
                        >
                      </div>
                      <div class="kv-row">
                        <span>禁止最近3次密码相同：</span
                        ><span
                          ><span class="switch-group"
                            ><PrototypeControl
                              class=""
                              aria-label="禁止近期密码重复"
                              v-model="page.form['f7']"
                              mode="switch"
                              data-field="f7"
                              :disabled="false || page.busy.value"
                            /><span>开启</span></span
                          ></span
                        >
                      </div>
                      <div class="kv-row">
                        <span>密码有效期：</span
                        ><span
                          ><span class="number-field"
                            ><PrototypeControl
                              class="field prototype-input"
                              aria-label="配置数值 180天"
                              v-model="page.form['f8']"
                              mode="text"
                              data-field="f8"
                              :disabled="false || page.busy.value"
                            /><span>天</span></span
                          ></span
                        >
                      </div>
                      <div class="kv-row">
                        <span>到期前提醒：</span
                        ><span
                          ><span class="number-field"
                            ><PrototypeControl
                              class="field prototype-input"
                              aria-label="配置数值 7天"
                              v-model="page.form['f9']"
                              mode="text"
                              data-field="f9"
                              :disabled="false || page.busy.value"
                            /><span>天</span></span
                          ></span
                        >
                      </div>
                    </div>
                  </div>
                  <div class="strength">
                    <span>密码强度等级：</span
                    ><span class="radio-label"
                      ><PrototypeControl
                        class=""
                        v-model="page.form['f10']"
                        mode="radio"
                        data-field="f10"
                        type="radio"
                        :disabled="false || page.busy.value"
                        aria-label="弱"
                        option-value="弱"
                      />弱</span
                    ><span class="radio-label"
                      ><PrototypeControl
                        class=""
                        v-model="page.form['f11']"
                        mode="radio"
                        data-field="f11"
                        type="radio"
                        :disabled="false || page.busy.value"
                        aria-label="一般"
                        option-value="一般"
                      />一般</span
                    ><span class="radio-label"
                      ><PrototypeControl
                        class=""
                        v-model="page.form['f12']"
                        mode="radio"
                        data-field="f12"
                        type="radio"
                        :disabled="false || page.busy.value"
                        aria-label="较强"
                        option-value="较强"
                      />较强</span
                    ><span class="radio-label"
                      ><PrototypeControl
                        class=""
                        v-model="page.form['f13']"
                        mode="radio"
                        data-field="f13"
                        type="radio"
                        :disabled="false || page.busy.value"
                        aria-label="强"
                        option-value="强"
                      />强</span
                    >
                  </div>
                  <div class="note blue">
                    <img src="/assets/1875d6924bff4f67.svg" class="" alt="" /><span
                      >系统不会在管理页面展示或导出任何账号的明文密码。</span
                    >
                  </div>
                </section>
                <section class="panel login-fail">
                  <div class="panel-title"><h2>登录失败保护</h2></div>
                  <div class="kv-list">
                    <div class="kv-row"><span>连续失败次数：</span><span>5 次</span></div>
                    <div class="kv-row"><span>统计时间范围：</span><span>10 分钟</span></div>
                    <div class="kv-row"><span>账号锁定时间：</span><span>30 分钟</span></div>
                    <div class="kv-row">
                      <span>记录来源IP：</span
                      ><span
                        ><span class="switch-group"
                          ><PrototypeControl
                            class=""
                            aria-label="记录来源IP"
                            v-model="page.form['f14']"
                            mode="switch"
                            data-field="f14"
                            :disabled="false || page.busy.value"
                          /><span>开启</span></span
                        ></span
                      >
                    </div>
                    <div class="kv-row">
                      <span>发送安全通知：</span
                      ><span
                        ><span class="switch-group"
                          ><PrototypeControl
                            class=""
                            aria-label="安全通知"
                            v-model="page.form['f15']"
                            mode="switch"
                            data-field="f15"
                            :disabled="false || page.busy.value"
                          /><span>开启</span></span
                        ></span
                      >
                    </div>
                    <div class="kv-row">
                      <span>高风险管理员登录告警：</span
                      ><span
                        >开启并锁定
                        <span class="switch-group"
                          ><PrototypeControl
                            class=""
                            aria-label="配置状态"
                            v-model="page.form['f16']"
                            mode="switch"
                            data-field="f16"
                            :disabled="false || page.busy.value" /></span
                      ></span>
                    </div>
                    <div class="kv-row">
                      <span>锁定后允许短信解锁：</span
                      ><span
                        ><button
                          type="button"
                          class="button select"
                          @click="page.act('仅普通用户', undefined, '')"
                          :aria-disabled="!page.isAvailable('仅普通用户')"
                          :title="page.actionTitle('仅普通用户')"
                        >
                          <span>仅普通用户</span
                          ><img src="/assets/e6d3f267bde1732c.svg" class="" alt="" /></button
                      ></span>
                    </div>
                    <div class="kv-row">
                      <span>运营和管理员自动解锁：</span
                      ><span
                        >关闭并锁定
                        <span class="switch-group"
                          ><PrototypeControl
                            class=""
                            aria-label="配置状态"
                            v-model="page.form['f17']"
                            mode="switch"
                            data-field="f17"
                            :disabled="false || page.busy.value" /></span
                      ></span>
                    </div>
                  </div>
                  <div class="note blue">
                    <img src="/assets/1875d6924bff4f67.svg" class="" alt="" /><span
                      >调度运营和系统管理员账号被锁定，需由授权人员核查并处理。</span
                    >
                  </div>
                </section>
              </div>
              <div class="security-row-two">
                <section class="panel captcha-panel">
                  <div class="panel-title"><h2>图形验证码</h2></div>
                  <div class="kv-list">
                    <div class="kv-row">
                      <span>普通用户密码登录：</span
                      ><span
                        ><span class="switch-group"
                          ><PrototypeControl
                            class=""
                            aria-label="普通用户验证码"
                            v-model="page.form['f18']"
                            mode="switch"
                            data-field="f18"
                            :disabled="false || page.busy.value"
                          /><span>开启</span></span
                        ></span
                      >
                    </div>
                    <div class="kv-row">
                      <span>调度运营登录：</span
                      ><span
                        ><span class="switch-group"
                          ><PrototypeControl
                            class=""
                            aria-label="调度运营验证码"
                            v-model="page.form['f19']"
                            mode="switch"
                            data-field="f19"
                            :disabled="true || page.busy.value"
                          /><span>开启并锁定</span></span
                        ></span
                      >
                    </div>
                    <div class="kv-row">
                      <span>系统管理员登录：</span
                      ><span
                        ><span class="switch-group"
                          ><PrototypeControl
                            class=""
                            aria-label="管理员验证码"
                            v-model="page.form['f20']"
                            mode="switch"
                            data-field="f20"
                            :disabled="true || page.busy.value"
                          /><span>开启并锁定</span></span
                        ></span
                      >
                    </div>
                    <div class="kv-row">
                      <span>连续失败后提高验证强度：</span
                      ><span
                        ><span class="switch-group"
                          ><PrototypeControl
                            class=""
                            aria-label="失败后提高验证强度"
                            v-model="page.form['f21']"
                            mode="switch"
                            data-field="f21"
                            :disabled="false || page.busy.value"
                          /><span>开启</span></span
                        ></span
                      >
                    </div>
                    <div class="kv-row">
                      <span>验证码有效期：</span
                      ><span
                        ><span class="number-field"
                          ><PrototypeControl
                            class="field prototype-input"
                            aria-label="配置数值 5分钟"
                            v-model="page.form['f22']"
                            mode="text"
                            data-field="f22"
                            :disabled="false || page.busy.value"
                          /><span>分钟</span></span
                        ></span
                      >
                    </div>
                    <div class="kv-row">
                      <span>验证码错误次数上限：</span
                      ><span
                        ><span class="number-field"
                          ><PrototypeControl
                            class="field prototype-input"
                            aria-label="配置数值 5次"
                            v-model="page.form['f23']"
                            mode="text"
                            data-field="f23"
                            :disabled="false || page.busy.value"
                          /><span>次</span></span
                        ></span
                      >
                    </div>
                  </div>
                </section>
                <section class="panel session-panel">
                  <div class="panel-title"><h2>登录会话管理</h2></div>
                  <div class="split session-split">
                    <div class="kv-list">
                      <div class="kv-row">
                        <span>普通用户会话有效期：</span
                        ><span
                          ><span class="number-field"
                            ><PrototypeControl
                              class="field prototype-input"
                              aria-label="配置数值 7天"
                              v-model="page.form['f24']"
                              mode="text"
                              data-field="f24"
                              :disabled="false || page.busy.value"
                            /><span>天</span></span
                          ></span
                        >
                      </div>
                      <div class="kv-row">
                        <span>调度运营会话有效期：</span
                        ><span
                          ><span class="number-field"
                            ><PrototypeControl
                              class="field prototype-input"
                              aria-label="配置数值 8小时"
                              v-model="page.form['f25']"
                              mode="text"
                              data-field="f25"
                              :disabled="false || page.busy.value"
                            /><span>小时</span></span
                          ></span
                        >
                      </div>
                      <div class="kv-row">
                        <span>系统管理员会话有效期：</span
                        ><span
                          ><span class="number-field"
                            ><PrototypeControl
                              class="field prototype-input"
                              aria-label="配置数值 4小时"
                              v-model="page.form['f26']"
                              mode="text"
                              data-field="f26"
                              :disabled="false || page.busy.value"
                            /><span>小时</span></span
                          ></span
                        >
                      </div>
                      <div class="kv-row">
                        <span>无操作自动退出：</span
                        ><span
                          ><span class="number-field"
                            ><PrototypeControl
                              class="field prototype-input"
                              aria-label="配置数值 30分钟"
                              v-model="page.form['f27']"
                              mode="text"
                              data-field="f27"
                              :disabled="false || page.busy.value"
                            /><span>分钟</span></span
                          ></span
                        >
                      </div>
                    </div>
                    <div class="kv-list">
                      <div class="kv-row">
                        <span>敏感操作重新验证：</span
                        ><span
                          ><span class="switch-group"
                            ><PrototypeControl
                              class=""
                              aria-label="敏感操作重新验证"
                              v-model="page.form['f28']"
                              mode="switch"
                              data-field="f28"
                              :disabled="false || page.busy.value"
                            /><span>开启</span></span
                          ></span
                        >
                      </div>
                      <div class="kv-row">
                        <span>密码修改后旧会话处理：</span
                        ><span
                          ><button
                            type="button"
                            class="button select"
                            @click="page.act('要求重新登录', undefined, '')"
                            :aria-disabled="!page.isAvailable('要求重新登录')"
                            :title="page.actionTitle('要求重新登录')"
                          >
                            <span>要求重新登录</span
                            ><img src="/assets/e6d3f267bde1732c.svg" class="" alt="" /></button
                        ></span>
                      </div>
                      <div class="kv-row">
                        <span>同账号最大在线设备数：</span
                        ><span
                          ><span class="number-field"
                            ><PrototypeControl
                              class="field prototype-input"
                              aria-label="配置数值 3"
                              v-model="page.form['f29']"
                              mode="text"
                              data-field="f29"
                              :disabled="false || page.busy.value" /></span
                        ></span>
                      </div>
                      <div class="kv-row">
                        <span>管理员同账号最大在线设备数：</span
                        ><span
                          ><span class="number-field"
                            ><PrototypeControl
                              class="field prototype-input"
                              aria-label="配置数值 1"
                              v-model="page.form['f30']"
                              mode="text"
                              data-field="f30"
                              :disabled="false || page.busy.value" /></span
                        ></span>
                      </div>
                    </div>
                  </div>
                  <div class="note orange">
                    <img src="/assets/43eef05222c858d8.svg" class="" alt="" /><span
                      >Mission监控过程中发生会话过期时，只停止页面操作权限，不直接改变无人机或Mission状态。</span
                    >
                  </div>
                </section>
                <section class="panel sensitive-panel">
                  <div class="panel-title"><h2>敏感操作二次确认</h2></div>
                  <div class="sensitive-grid">
                    <div>
                      <p>以下操作必须二次确认：</p>
                      <ul class="sensitive-list">
                        <li>审核调度运营注册申请</li>
                        <li>修改配送业务规则</li>
                        <li>修改角色权限</li>
                        <li>修改账号安全策略</li>
                        <li>停用账号</li>
                        <li>人工中止Mission</li>
                        <li>停用无人机或Agent</li>
                        <li>导出风险日志</li>
                        <li>启用收货节点</li>
                      </ul>
                    </div>
                    <div class="verify-method">
                      <p>验证方式：</p>
                      <ul>
                        <li>重新输入当前管理员密码</li>
                        <li>确认操作对象</li>
                        <li>填写操作原因</li>
                        <li>勾选风险确认</li>
                      </ul>
                    </div>
                  </div>
                  <div class="note orange">
                    <img src="/assets/43eef05222c858d8.svg" class="" alt="" /><span
                      >人工中止Mission仍由调度运营侧安全流程执行，管理员不能在系统设置中直接中止任务。</span
                    >
                  </div>
                </section>
              </div>
            </div>
          </div>
          <div class="security-row-three">
            <section class="panel isolation-panel">
              <div class="panel-title"><h2>角色访问隔离</h2></div>
              <div
                class="table-scroll"
                tabindex="0"
                aria-label="功能范围、普通用户、调度运营、系统管理员表格，可横向滚动"
              >
                <el-table
                  class="isolation-table prototype-table"
                  :data="page.tables.value[0] || []"
                  row-key="id"
                  empty-text="暂无符合条件的记录"
                  :row-class-name="page.rowClass"
                  ><el-table-column label="功能范围" min-width="85"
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
                  ><el-table-column label="普通用户" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/69580f9125294fe4.svg" class="" alt="" />{{
                              row.values[1]
                            }}</span
                          >
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/6833abefb54b03d5.svg" class="" alt="" />{{
                              row.values[1]
                            }}</span
                          >
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/6833abefb54b03d5.svg" class="" alt="" />{{
                              row.values[1]
                            }}</span
                          >
                        </div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/69580f9125294fe4.svg" class="" alt="" />{{
                              row.values[1]
                            }}</span
                          >
                        </div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/6833abefb54b03d5.svg" class="" alt="" />{{
                              row.values[1]
                            }}</span
                          >
                        </div></template
                      ><template v-if="row.variant === 5"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/6833abefb54b03d5.svg" class="" alt="" />{{
                              row.values[1]
                            }}</span
                          >
                        </div></template
                      ><template v-if="row.variant === 6"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/6833abefb54b03d5.svg" class="" alt="" />{{
                              row.values[1]
                            }}</span
                          >
                        </div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="调度运营" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/69580f9125294fe4.svg" class="" alt="" />{{
                              row.values[2]
                            }}</span
                          >
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/6833abefb54b03d5.svg" class="" alt="" />{{
                              row.values[2]
                            }}</span
                          >
                        </div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/69580f9125294fe4.svg" class="" alt="" />{{
                              row.values[2]
                            }}</span
                          >
                        </div></template
                      ><template v-if="row.variant === 4"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ><template v-if="row.variant === 5"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/6833abefb54b03d5.svg" class="" alt="" />{{
                              row.values[2]
                            }}</span
                          >
                        </div></template
                      ><template v-if="row.variant === 6"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/6833abefb54b03d5.svg" class="" alt="" />{{
                              row.values[2]
                            }}</span
                          >
                        </div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="系统管理员" min-width="85"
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
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/6833abefb54b03d5.svg" class="" alt="" />{{
                              row.values[3]
                            }}</span
                          >
                        </div></template
                      ><template v-if="row.variant === 5"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/6833abefb54b03d5.svg" class="" alt="" />{{
                              row.values[3]
                            }}</span
                          >
                        </div></template
                      ><template v-if="row.variant === 6"
                        ><div class="prototype-cell">
                          <span class="permission"
                            ><img src="/assets/69580f9125294fe4.svg" class="" alt="" />{{
                              row.values[3]
                            }}</span
                          >
                        </div></template
                      ></template
                    ></el-table-column
                  ></el-table
                >
              </div>
            </section>
            <section class="panel protection-panel">
              <div class="panel-title"><h2>系统管理员保护</h2></div>
              <div class="protection-grid">
                <span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span
                    >管理员账号禁止公开注册</span
                  ></span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span
                    >管理员不能查看任何用户的明文密码</span
                  ></span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span
                    >禁止在普通用户注册页面选择管理员身份</span
                  ></span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span
                    >管理员安全日志不能直接删除</span
                  ></span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span
                    >管理员账号不由调度运营人员创建</span
                  ></span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span
                    >创建或修改管理员账号必须由更高授权级别处理</span
                  ></span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span
                    >系统管理员核心审计权限不能关闭</span
                  ></span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span
                    >管理员连续登录失败需触发安全告警</span
                  ></span
                >
              </div>
            </section>
            <section class="panel recovery-panel">
              <div class="panel-title"><h2>账号找回与恢复</h2></div>
              <div class="split recovery-split">
                <div class="recovery-copy">
                  <p><strong>普通用户：</strong><br />可以通过绑定手机号和短信验证码自助找回密码。</p>
                  <p><strong>调度运营：</strong><br />由管理员核实身份后发起受控密码重置。</p>
                  <p><strong>系统管理员：</strong><br />由系统负责人通过线下授权流程处理。</p>
                </div>
                <div class="kv-list">
                  <div class="kv-row">
                    <span>普通用户自助找回：</span
                    ><span
                      ><span class="switch-group"
                        ><PrototypeControl
                          class=""
                          aria-label="普通用户自助找回"
                          v-model="page.form['f31']"
                          mode="switch"
                          data-field="f31"
                          :disabled="false || page.busy.value"
                        /><span>开启</span></span
                      ></span
                    >
                  </div>
                  <div class="kv-row">
                    <span>调度运营公开自助找回：</span
                    ><span
                      >关闭并锁定
                      <span class="switch-group"
                        ><PrototypeControl
                          class=""
                          aria-label="配置状态"
                          v-model="page.form['f32']"
                          mode="switch"
                          data-field="f32"
                          :disabled="false || page.busy.value" /></span
                    ></span>
                  </div>
                  <div class="kv-row">
                    <span>管理员公开自助找回：</span
                    ><span
                      >关闭并锁定
                      <span class="switch-group"
                        ><PrototypeControl
                          class=""
                          aria-label="配置状态"
                          v-model="page.form['f33']"
                          mode="switch"
                          data-field="f33"
                          :disabled="false || page.busy.value" /></span
                    ></span>
                  </div>
                  <div class="kv-row">
                    <span>密码重置记录日志：</span
                    ><span
                      >开启并锁定
                      <span class="switch-group"
                        ><PrototypeControl
                          class=""
                          aria-label="配置状态"
                          v-model="page.form['f34']"
                          mode="switch"
                          data-field="f34"
                          :disabled="false || page.busy.value" /></span
                    ></span>
                  </div>
                  <div class="kv-row">
                    <span>密码重置成功发送通知：</span
                    ><span
                      ><span class="switch-group"
                        ><PrototypeControl
                          class=""
                          aria-label="重置密码通知"
                          v-model="page.form['f35']"
                          mode="switch"
                          data-field="f35"
                          :disabled="false || page.busy.value"
                        /><span>开启</span></span
                      ></span
                    >
                  </div>
                </div>
              </div>
            </section>
          </div>
          <div class="security-row-four">
            <section class="panel current-session">
              <div class="panel-title"><h2>当前管理员会话</h2></div>
              <div class="current-session-details">
                <div class="kv-list">
                  <div class="kv-row"><span>账号：</span><span>ADMIN-01</span></div>
                  <div class="kv-row"><span>来源IP：</span><span>10.10.2.35</span></div>
                  <div class="kv-row">
                    <span>当前状态：</span><span><span class="tag green">在线</span></span>
                  </div>
                </div>
                <div class="kv-list">
                  <div class="kv-row"><span>姓名：</span><span>系统管理员</span></div>
                  <div class="kv-row"><span>浏览器：</span><span>Chrome</span></div>
                  <div class="kv-row"><span>最后操作：</span><span>2026-09-06 14:48:26</span></div>
                </div>
                <div class="kv-list">
                  <div class="kv-row"><span>登录时间：</span><span>2026-09-06 13:58:16</span></div>
                  <div class="kv-row"><span>设备：</span><span>Windows桌面设备</span></div>
                </div>
              </div>
              <div class="session-actions">
                <button
                  type="button"
                  class="button"
                  @click="page.act('查看全部会话', undefined, '当前管理员会话')"
                  :aria-disabled="!page.isAvailable('查看全部会话')"
                  :title="page.actionTitle('查看全部会话')"
                >
                  查看全部会话</button
                ><button
                  type="button"
                  class="button outline-orange"
                  @click="page.act('退出其他设备', undefined, '当前管理员会话')"
                  :aria-disabled="!page.isAvailable('退出其他设备')"
                  :title="page.actionTitle('退出其他设备')"
                >
                  退出其他设备
                </button>
              </div>
            </section>
            <section class="panel security-events">
              <div class="panel-title">
                <h2>近期账号安全事件</h2>
                <button
                  type="button"
                  class="button text-button"
                  @click="page.act('查看全部安全日志', undefined, '近期账号安全事件')"
                  :aria-disabled="!page.isAvailable('查看全部安全日志')"
                  :title="page.actionTitle('查看全部安全日志')"
                >
                  查看全部安全日志
                </button>
              </div>
              <div
                class="table-scroll"
                tabindex="0"
                aria-label="时间、账号、事件、来源IP、结果、风险等级表格，可横向滚动"
              >
                <el-table
                  class="events-table prototype-table"
                  :data="page.tables.value[1] || []"
                  row-key="id"
                  empty-text="暂无符合条件的记录"
                  :row-class-name="page.rowClass"
                  ><el-table-column label="时间" min-width="140"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[0] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[0] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[0] }}</div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">{{ row.values[0] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="账号" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">{{ row.values[1] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="事件" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">{{ row.values[2] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="来源IP" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[3] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[3] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[3] }}</div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">{{ row.values[3] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="结果" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">{{ row.values[4] }}</div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">{{ row.values[4] }}</div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">{{ row.values[4] }}</div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">{{ row.values[4] }}</div></template
                      ></template
                    ></el-table-column
                  ><el-table-column label="风险等级" min-width="85"
                    ><template #default="{ row }"
                      ><template v-if="row.variant === 0"
                        ><div class="prototype-cell">
                          <span class="tag red">{{ row.values[5] }}</span>
                        </div></template
                      ><template v-if="row.variant === 1"
                        ><div class="prototype-cell">
                          <span class="tag green">{{ row.values[5] }}</span>
                        </div></template
                      ><template v-if="row.variant === 2"
                        ><div class="prototype-cell">
                          <span class="tag amber">{{ row.values[5] }}</span>
                        </div></template
                      ><template v-if="row.variant === 3"
                        ><div class="prototype-cell">
                          <span class="tag amber">{{ row.values[5] }}</span>
                        </div></template
                      ></template
                    ></el-table-column
                  ></el-table
                >
              </div>
            </section>
            <section class="panel security-summary">
              <div class="panel-title"><h2>安全状态摘要</h2></div>
              <div class="security-summary-grid">
                <article>
                  <img src="/assets/e0f065ae17a94701.svg" class="" alt="" />
                  <p>密码策略：<br />正常</p>
                </article>
                <article>
                  <img src="/assets/e0f065ae17a94701.svg" class="" alt="" />
                  <p>登录保护：<br />已启用</p>
                </article>
                <article>
                  <img src="/assets/e0f065ae17a94701.svg" class="" alt="" />
                  <p>角色隔离：<br />正常</p>
                </article>
                <article>
                  <img src="/assets/e0f065ae17a94701.svg" class="" alt="" />
                  <p>管理员保护：<br />已启用</p>
                </article>
              </div>
              <div class="summary-ok">
                <span class="good-item"
                  ><img src="/assets/69580f9125294fe4.svg" class="" alt="" /><span
                    >当前未检测到需要立即处理的账号安全配置风险。</span
                  ></span
                >
              </div>
            </section>
          </div>
        </main>
        <footer class="page-footer">
          <span class="save-state">当前无未保存修改</span>
          <div class="footer-meta">
            <span>上次保存：2026-09-06 14:46:18</span><span>保存人：系统管理员</span>
          </div>
          <div class="footer-actions">
            <button
              type="button"
              class="button disabled"
              @click="page.act('恢复未保存内容', undefined, '系统设置')"
              :aria-disabled="!page.isAvailable('恢复未保存内容')"
              :title="page.actionTitle('恢复未保存内容')"
            >
              恢复未保存内容</button
            ><button
              type="button"
              class="button disabled"
              @click="page.act('保存账号安全设置', undefined, '系统设置')"
              :aria-disabled="!page.isAvailable('保存账号安全设置')"
              :title="page.actionTitle('保存账号安全设置')"
            >
              保存账号安全设置
            </button>
          </div>
        </footer>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
