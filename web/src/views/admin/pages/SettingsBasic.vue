<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'
const page = usePrototypePage('settings-basic')
</script>
<template>
  <div class="prototype-page theme-4b36146972 main-page basic-page" data-page="settings-basic">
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
          </div>
          <section class="config-notice">
            <img src="/assets/a5d2dc4cde8b1777.svg" class="" alt="" />
            <div>
              <strong>配置变更提醒</strong>
              <p>系统设置变更可能影响用户端、调度运营端及后续订单处理，请确认配置内容后再保存。</p>
            </div>
            <div class="change-meta">
              <span>最近修改：2026-09-02 16:28</span><span>操作人：系统管理员</span>
            </div>
          </section>
          <div class="basic-layout">
            <nav class="settings-tabs" aria-label="系统设置分类">
              <button type="button" class="button settings-tab active" @click="page.go('settings-basic')">
                <span>基础信息</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-delivery')">
                <span>配送业务规则</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-notifications')">
                <img src="/assets/4071070267b8a645.svg" class="" alt="" /><span>通知设置</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-security')">
                <img src="/assets/a5d2dc4cde8b1777.svg" class="" alt="" /><span>账号安全</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-data')">
                <img src="/assets/e7a3778e29cd7977.svg" class="" alt="" /><span>日志与数据</span></button
              ><button type="button" class="button settings-tab" @click="page.go('settings-status')">
                <img src="/assets/526fd0399692bfe1.svg" class="" alt="" /><span>系统状态</span>
              </button>
            </nav>
            <div class="basic-content">
              <div class="basic-top-grid">
                <section class="panel platform-info">
                  <div class="panel-title"><h2>平台基础信息</h2></div>
                  <p class="panel-description">配置三个业务端共同使用的平台名称和服务信息。</p>
                  <div class="basic-form">
                    <label class="form-field"
                      ><span>平台名称 <em>*</em></span
                      ><PrototypeControl
                        class="field prototype-input"
                        aria-label="云翼乡递"
                        v-model="page.form['f0']"
                        mode="text"
                        data-field="f0"
                        :disabled="false || page.busy.value" /></label
                    ><label class="form-field"
                      ><span>平台简称</span
                      ><PrototypeControl
                        class="field prototype-input"
                        aria-label="云翼乡递"
                        v-model="page.form['f1']"
                        mode="text"
                        data-field="f1"
                        :disabled="false || page.busy.value" /></label
                    ><label class="form-field description-field"
                      ><span>平台描述</span
                      ><PrototypeControl
                        class="field prototype-input"
                        aria-label="面向乡村末端物流的无人机智能配送平台"
                        v-model="page.form['f2']"
                        mode="text"
                        data-field="f2"
                        :disabled="false || page.busy.value" /></label
                    ><label class="form-field"
                      ><span>客服电话</span
                      ><PrototypeControl
                        class="field prototype-input"
                        aria-label="400-XXX-XXXX"
                        v-model="page.form['f3']"
                        mode="text"
                        data-field="f3"
                        :disabled="false || page.busy.value" /></label
                    ><label class="form-field"
                      ><span>客服工作时间</span
                      ><PrototypeControl
                        class="field prototype-input"
                        aria-label="08:00—18:00"
                        v-model="page.form['f4']"
                        mode="text"
                        data-field="f4"
                        :disabled="false || page.busy.value"
                    /></label>
                    <div class="form-field">
                      <span>默认语言</span
                      ><button
                        type="button"
                        class="button select"
                        @click="page.act('简体中文', undefined, '平台基础信息')"
                        :aria-disabled="!page.isAvailable('简体中文')"
                        :title="page.actionTitle('简体中文')"
                      >
                        <span>简体中文</span><img src="/assets/e6d3f267bde1732c.svg" class="" alt="" />
                      </button>
                    </div>
                    <div class="form-field">
                      <span>默认时区</span
                      ><button
                        type="button"
                        class="button select"
                        @click="page.act('Asia/Shanghai（UTC+8）', undefined, '平台基础信息')"
                        :aria-disabled="!page.isAvailable('Asia/Shanghai（UTC+8）')"
                        :title="page.actionTitle('Asia/Shanghai（UTC+8）')"
                      >
                        <span>Asia/Shanghai（UTC+8）</span
                        ><img src="/assets/e6d3f267bde1732c.svg" class="" alt="" />
                      </button>
                    </div>
                    <label class="form-field readonly-field"
                      ><span>系统版本</span
                      ><PrototypeControl
                        class="field prototype-input"
                        aria-label="v0.1.0"
                        v-model="page.form['f5']"
                        mode="text"
                        data-field="f5"
                        :disabled="true || page.busy.value"
                    /></label>
                  </div>
                </section>
                <section class="panel brand-panel">
                  <div class="panel-title"><h2>品牌显示</h2></div>
                  <div class="brand-settings">
                    <div class="logo-preview">
                      <span>Logo 预览</span>
                      <div>
                        <img src="/logo.png" class="app-logo" alt="云翼乡递" />
                      </div>
                    </div>
                    <div class="logo-file">
                      <span>Logo 文件</span>
                      <div>
                        <PrototypeControl
                          class="field prototype-input"
                          aria-label="logo.png"
                          model-value="logo.png"
                          mode="text"
                          data-field="f6"
                          :disabled="false || page.busy.value"
                        /><button
                          type="button"
                          class="button"
                          @click="page.act('更换 Logo', undefined, '')"
                          :aria-disabled="!page.isAvailable('更换 Logo')"
                          :title="page.actionTitle('更换 Logo')"
                        >
                          更换 Logo
                        </button>
                      </div>
                    </div>
                  </div>
                  <div class="brand-colors">
                    <div class="form-field">
                      <span>品牌主色</span>
                      <div class="color-field"><i style="background: #ff5a36"></i><span>#FF5A36</span></div>
                    </div>
                    <div class="form-field">
                      <span>辅助科技蓝</span>
                      <div class="color-field"><i style="background: #4a90e2"></i><span>#4A90E2</span></div>
                    </div>
                    <div class="form-field">
                      <span>页面背景色</span>
                      <div class="color-field"><i style="background: #f5f8fb"></i><span>#F5F8FB</span></div>
                    </div>
                  </div>
                  <div class="note blue">
                    <img src="/assets/1875d6924bff4f67.svg" class="" alt="" /><span
                      >用户端、调度运营端和系统管理后台应保持统一的品牌 Logo 与基础配色。</span
                    >
                  </div>
                </section>
                <section class="panel business-name">
                  <div class="panel-title"><h2>业务端显示名称</h2></div>
                  <div class="business-form">
                    <label class="form-field"
                      ><span>普通用户端</span
                      ><PrototypeControl
                        class="field prototype-input"
                        aria-label="用户配送服务"
                        v-model="page.form['f7']"
                        mode="text"
                        data-field="f7"
                        :disabled="false || page.busy.value" /></label
                    ><label class="form-field"
                      ><span>调度运营端</span
                      ><PrototypeControl
                        class="field prototype-input"
                        aria-label="调度运营中心"
                        v-model="page.form['f8']"
                        mode="text"
                        data-field="f8"
                        :disabled="false || page.busy.value" /></label
                    ><label class="form-field"
                      ><span>管理员端</span
                      ><PrototypeControl
                        class="field prototype-input"
                        aria-label="系统管理后台"
                        v-model="page.form['f9']"
                        mode="text"
                        data-field="f9"
                        :disabled="false || page.busy.value" /></label
                    ><label class="form-field"
                      ><span>登录页管理员入口名称</span
                      ><PrototypeControl
                        class="field prototype-input"
                        aria-label="管理专用通道"
                        v-model="page.form['f10']"
                        mode="text"
                        data-field="f10"
                        :disabled="false || page.busy.value"
                    /></label>
                  </div>
                  <div class="note blue">
                    <img src="/assets/1875d6924bff4f67.svg" class="" alt="" /><span
                      >名称修改只影响页面显示，不改变账号角色和权限。</span
                    >
                  </div>
                </section>
                <section class="panel announcement">
                  <div class="panel-title">
                    <h2>服务公告</h2>
                    <span class="announcement-status"
                      >公告状态
                      <span class="switch-group"
                        ><PrototypeControl
                          class=""
                          aria-label="公告状态"
                          v-model="page.form['f11']"
                          mode="switch"
                          data-field="f11"
                          :disabled="false || page.busy.value"
                        /><span>开启</span></span
                      ></span
                    >
                  </div>
                  <div class="announcement-form">
                    <div>
                      <label class="form-field"
                        ><span>公告标题</span
                        ><PrototypeControl
                          class="field prototype-input"
                          aria-label="无人机配送服务正常运行"
                          v-model="page.form['f12']"
                          mode="text"
                          data-field="f12"
                          :disabled="false || page.busy.value" /></label
                      ><label class="form-field"
                        ><span>公告内容</span
                        ><PrototypeControl
                          v-model="page.form['f13']"
                          mode="textarea"
                          data-field="f13"
                          :disabled="false || page.busy.value"
                          aria-label="公告内容当前学校配送服务站可正常接收配送订单，请选择已启用的固定收货节点。"
                          class="prototype-textarea"
                      /></label>
                    </div>
                    <div>
                      <div class="form-field">
                        <span>生效时间</span>
                        <div class="date-field">
                          <img src="/assets/0f6ed128bb4ad8ac.svg" class="" alt="" /><PrototypeControl
                            class="field prototype-input"
                            aria-label="2026-09-03 08:00"
                            v-model="page.form['f14']"
                            mode="text"
                            data-field="f14"
                            :disabled="false || page.busy.value"
                          />
                        </div>
                      </div>
                      <div class="form-field">
                        <span>失效时间</span>
                        <div class="date-field">
                          <img src="/assets/0f6ed128bb4ad8ac.svg" class="" alt="" /><PrototypeControl
                            class="field prototype-input"
                            aria-label="2026-09-03 18:00"
                            v-model="page.form['f15']"
                            mode="text"
                            data-field="f15"
                            :disabled="false || page.busy.value"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="announcement-scope">
                    <span>展示范围</span>
                    <div>
                      <span class="check-label"
                        ><PrototypeControl
                          class=""
                          aria-label="用户端首页"
                          v-model="page.form['f16']"
                          mode="checkbox"
                          data-field="f16"
                          type="checkbox"
                          :disabled="false || page.busy.value"
                        /><span>用户端首页</span></span
                      ><span class="check-label"
                        ><PrototypeControl
                          class=""
                          aria-label="用户个人中心"
                          v-model="page.form['f17']"
                          mode="checkbox"
                          data-field="f17"
                          type="checkbox"
                          :disabled="false || page.busy.value"
                        /><span>用户个人中心</span></span
                      ><span class="check-label"
                        ><PrototypeControl
                          class=""
                          aria-label="调度运营首页"
                          v-model="page.form['f18']"
                          mode="checkbox"
                          data-field="f18"
                          type="checkbox"
                          :disabled="false || page.busy.value"
                        /><span>调度运营首页</span></span
                      ><span class="check-label"
                        ><PrototypeControl
                          class=""
                          aria-label="管理员端"
                          v-model="page.form['f19']"
                          mode="checkbox"
                          data-field="f19"
                          type="checkbox"
                          :disabled="false || page.busy.value"
                        /><span>管理员端</span></span
                      ><button
                        type="button"
                        class="button"
                        @click="page.act('预览公告', undefined, '服务公告')"
                        :aria-disabled="!page.isAvailable('预览公告')"
                        :title="page.actionTitle('预览公告')"
                      >
                        预览公告
                      </button>
                    </div>
                  </div>
                </section>
              </div>
              <section class="panel rules-summary">
                <div class="panel-title">
                  <h2>当前配送业务规则（只读摘要）</h2>
                  <button
                    type="button"
                    class="button text-button"
                    @click="page.act('前往配送业务规则', undefined, '当前配送业务规则（只读摘要）')"
                    :aria-disabled="!page.isAvailable('前往配送业务规则')"
                    :title="page.actionTitle('前往配送业务规则')"
                  >
                    前往配送业务规则
                  </button>
                </div>
                <div class="rules-columns">
                  <dl>
                    <div>
                      <dt>配送模式</dt>
                      <dd>固定配送站 → 固定收货节点</dd>
                      <dd><span class="tag green">已启用</span></dd>
                    </div>
                    <div>
                      <dt>订单确认</dt>
                      <dd>必须由调度运营人员确认</dd>
                      <dd><span class="tag green">已启用</span></dd>
                    </div>
                    <div>
                      <dt>Mission 创建</dt>
                      <dd>仅授权调度运营人员</dd>
                      <dd><span class="tag green">已配置</span></dd>
                    </div>
                    <div>
                      <dt>最大包裹重量</dt>
                      <dd>3kg</dd>
                      <dd><span class="tag green">已配置</span></dd>
                    </div>
                  </dl>
                  <dl>
                    <div>
                      <dt>用户取消规则</dt>
                      <dd>Mission 创建前可直接申请取消</dd>
                      <dd><span class="tag green">已启用</span></dd>
                    </div>
                    <div>
                      <dt>视觉投件规则</dt>
                      <dd>识别目标 AprilTag 后方可进入投件流程</dd>
                      <dd><span class="tag green">已启用</span></dd>
                    </div>
                    <div>
                      <dt>投件失败规则</dt>
                      <dd>禁止自动重复释放</dd>
                      <dd><span class="tag green">已启用</span></dd>
                    </div>
                  </dl>
                </div>
              </section>
            </div>
          </div>
        </main>
        <footer class="page-footer">
          <div class="footer-meta">
            <span>上次保存：2026-09-02 16:28:06</span><span>保存人：系统管理员</span>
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
              class="button primary"
              @click="page.act('保存设置', undefined, '系统设置')"
              :aria-disabled="!page.isAvailable('保存设置')"
              :title="page.actionTitle('保存设置')"
              :disabled="page.busy.value"
            >
              保存设置
            </button>
          </div>
        </footer>
      </div>
    </div>
    <PrototypeDialogHost />
  </div>
</template>
