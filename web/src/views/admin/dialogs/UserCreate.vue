<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('user-create')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="a73a3f90e6"
    body-class="dialog-page create"
    outer-class=""
    width="554"
    ><section
      class="prototype-dialog user-dialog create-dialog"
      aria-labelledby="dialog-title"
      style="--dw: 554; --dh: 883; --dx: -2; --dy: 3"
    >
      <button
        type="button"
        class="dialog-close"
        data-close=""
        aria-label="关闭弹窗"
        @click="page.act('关闭弹窗', undefined, '新建普通用户账号 普通用户 USER')"
        :aria-disabled="!page.isAvailable('关闭弹窗')"
        :title="page.actionTitle('关闭弹窗')"
      >
        <img src="/assets/ff29b70f0a037d6f.svg" alt="" aria-hidden="true" class="icon" />
      </button>
      <header class="dialog-heading create-heading">
        <div>
          <h2 id="dialog-title">
            {{ page.display('新建普通用户账号 ')
            }}<span class="role-pill">{{ page.display('普通用户 USER') }}</span>
          </h2>
          <p>{{ page.display('为平台创建普通用户账号，并发送账号激活通知。') }}</p>
        </div>
      </header>
      <div class="create-form">
        <section class="form-section basic-fields">
          <h3>{{ page.display('基本信息') }}</h3>
          <div class="form-grid">
            <div class="form-field">
              <label for="user-name"
                ><em>{{ page.display('*') }}</em
                >{{ page.display(' 用户姓名') }}</label
              ><PrototypeControl
                id="user-name"
                autocomplete="off"
                v-model="page.form['f0']"
                mode="text"
                data-field="f0"
                :disabled="false || page.busy.value"
                aria-label="* 用户姓名"
                class="prototype-input"
              />
            </div>
            <div class="form-field">
              <label for="user-phone"
                ><em>{{ page.display('*') }}</em
                >{{ page.display(' 手机号码') }}</label
              >
              <div class="phone-input">
                <PrototypeControl
                  id="user-phone"
                  autocomplete="off"
                  v-model="page.form['f1']"
                  mode="text"
                  data-field="f1"
                  :disabled="false || page.busy.value"
                  aria-label="手机号格式正确"
                  class="prototype-input"
                /><span
                  ><img src="/assets/0743fccc20b818fc.svg" alt="" aria-hidden="true" class="icon" />{{
                    page.display('手机号格式正确')
                  }}</span
                >
              </div>
            </div>
            <div class="form-field">
              <label for="user-id">{{ page.display('用户编号') }}</label>
              <div class="id-input">
                <PrototypeControl
                  id="user-id"
                  v-model="page.form['f2']"
                  mode="text"
                  data-field="f2"
                  :disabled="true || page.busy.value"
                  aria-label="系统自动生成"
                  class="prototype-input"
                /><span>{{ page.display('系统自动生成') }}</span>
              </div>
            </div>
            <div class="form-field">
              <label for="user-role">{{ page.display('账号角色') }}</label
              ><PrototypeControl
                id="user-role"
                v-model="page.form['f3']"
                mode="text"
                data-field="f3"
                :disabled="true || page.busy.value"
                aria-label="账号角色"
                class="prototype-input"
              />
            </div>
          </div>
        </section>
        <section class="form-section account-settings">
          <h3>{{ page.display('账号设置') }}</h3>
          <div class="initial-status">
            <span>{{ page.display('初始状态') }}</span
            ><label class="choice"
              ><PrototypeControl
                v-model="page.form['radio-initial-status']"
                mode="radio"
                data-field="radio-initial-status"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="正常"
                class=""
                option-value="正常"
              /><span>{{ page.display('正常') }}</span></label
            ><label class="choice"
              ><PrototypeControl
                v-model="page.form['radio-initial-status']"
                mode="radio"
                data-field="radio-initial-status"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="暂不启用"
                class=""
                option-value="暂不启用"
              /><span>{{ page.display('暂不启用') }}</span></label
            >
          </div>
          <p class="hint indented">
            {{ page.display('账号处于正常状态且完成激活后，用户可以登录普通用户端。') }}
          </p>
        </section>
        <section class="form-section delivery-preference">
          <h3>{{ page.display('默认配送偏好') }}</h3>
          <div class="form-grid">
            <div class="form-field">
              <label for="station">{{ page.display('常用配送站') }}</label>
              <div class="select-field">
                <PrototypeControl
                  id="station"
                  v-model="page.form['f6']"
                  mode="select"
                  data-field="f6"
                  :disabled="false || page.busy.value"
                  aria-label="暂不设置"
                  class="prototype-select"
                  :options="page.fieldOptions('f6', ['暂不设置'])"
                /><img src="/assets/3e3dd2583ae9113e.svg" alt="" aria-hidden="true" class="icon" />
              </div>
            </div>
            <div class="form-field">
              <label class="muted" for="node">{{ page.display('常用收货节点') }}</label>
              <div class="select-field">
                <PrototypeControl
                  id="node"
                  v-model="page.form['f7']"
                  mode="select"
                  data-field="f7"
                  :disabled="page.busy.value"
                  aria-label="请先选择配送站"
                  class="prototype-select"
                  :options="page.fieldOptions('f7', ['请先选择配送站'])"
                /><img src="/assets/3e3dd2583ae9113e.svg" alt="" aria-hidden="true" class="icon" />
              </div>
            </div>
          </div>
          <p class="hint">
            {{
              page.display(
                '收货节点仅可选择所选配送站下已启用的固定节点（如NODE-001宿舍区智能收货垫、NODE-002教学楼智能收货点、NODE-003体育馆智能收货点），不支持填写任意地址或坐标。',
              )
            }}
          </p>
        </section>
        <section class="form-section activation-section">
          <h3>{{ page.display('账号激活方式') }}</h3>
          <div class="activation-choices">
            <label class="choice"
              ><PrototypeControl
                v-model="page.form['radio-activation']"
                mode="radio"
                data-field="radio-activation"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="发送短信激活通知"
                class=""
                option-value="发送短信激活通知"
              /><span>{{ page.display('发送短信激活通知') }}</span></label
            ><label class="choice"
              ><PrototypeControl
                v-model="page.form['radio-activation']"
                mode="radio"
                data-field="radio-activation"
                type="radio"
                :disabled="false || page.busy.value"
                aria-label="暂不发送，稍后由管理员通知"
                class=""
                option-value="暂不发送，稍后由管理员通知"
              /><span>{{ page.display('暂不发送，稍后由管理员通知') }}</span></label
            >
          </div>
          <div class="inline-info">
            <img src="/assets/2a6462589f108f4a.svg" alt="" aria-hidden="true" class="icon" />
            <p>
              {{ page.display('账号创建成功后，系统将向用户手机发送激活入口，由用户本人设置登录密码。')
              }}<br />{{ page.display('不生成或展示明文初始密码，不允许管理员查看用户密码。') }}
            </p>
          </div>
        </section>
        <section class="form-section notification-preferences">
          <h3>{{ page.display('通知偏好') }}</h3>
          <div class="preference-choices">
            <label class="choice"
              ><PrototypeControl
                v-model="page.form['f10']"
                mode="checkbox"
                data-field="f10"
                type="checkbox"
                :disabled="false || page.busy.value"
                aria-label="接收订单状态通知"
                class=""
              /><span>{{ page.display('接收订单状态通知') }}</span></label
            ><label class="choice"
              ><PrototypeControl
                v-model="page.form['f11']"
                mode="checkbox"
                data-field="f11"
                type="checkbox"
                :disabled="false || page.busy.value"
                aria-label="接收配送进度通知"
                class=""
              /><span>{{ page.display('接收配送进度通知') }}</span></label
            ><label class="choice"
              ><PrototypeControl
                v-model="page.form['f12']"
                mode="checkbox"
                data-field="f12"
                type="checkbox"
                :disabled="false || page.busy.value"
                aria-label="接收服务公告"
                class=""
              /><span>{{ page.display('接收服务公告') }}</span></label
            >
          </div>
          <p class="hint">{{ page.display('用户可以在个人中心修改通知偏好，账号安全通知不可关闭。') }}</p>
        </section>
        <section class="form-section admin-note">
          <h3>
            <label for="admin-note">{{ page.display('管理员备注') }}</label>
          </h3>
          <div class="textarea-wrap">
            <PrototypeControl
              id="admin-note"
              maxlength="200"
              placeholder="请输入账号创建原因或其他说明，非必填……"
              data-count=""
              v-model="page.form['f13']"
              mode="textarea"
              data-field="f13"
              :disabled="false || page.busy.value"
              aria-label="请输入账号创建原因或其他说明，非必填……"
              class="prototype-textarea"
            /><span class="character-count" data-for="admin-note">{{ page.display('0 / 200') }}</span>
          </div>
          <p class="hint">{{ page.display('备注仅供后台管理和审计使用，不在普通用户端展示。') }}</p>
        </section>
        <section class="form-section create-bottom">
          <section class="message-card orange privacy-warning">
            <img src="/assets/a68f48b1d34d2de9.svg" alt="" aria-hidden="true" class="icon" />
            <div class="message-copy">
              <h3>{{ page.display('隐私与账号安全') }}</h3>
              <p>
                {{
                  page.display(
                    '请确认已获得用户授权并正确填写手机号。管理员不能查看或设置用户的明文登录密码。',
                  )
                }}
              </p>
            </div>
          </section>
          <div class="acknowledgement">
            <label class="choice"
              ><PrototypeControl
                data-ack=""
                v-model="page.form['f14']"
                mode="checkbox"
                data-field="f14"
                type="checkbox"
                :disabled="false || page.busy.value"
                aria-label="我已确认用户信息和账号用途，并同意本次操作写入系统日志。"
                class=""
              /><span>{{
                page.display('我已确认用户信息和账号用途，并同意本次操作写入系统日志。')
              }}</span></label
            >
          </div>
          <p class="hint">
            {{ page.display('普通用户仅可登录普通用户端、查看本人订单并选择已启用的配送站与固定收货节点；')
            }}<br />{{
              page.display(
                '不能进入调度运营端或系统管理后台，不能创建或执行 Mission，不能操作无人机、Agent或飞控功能。',
              )
            }}
          </p>
        </section>
      </div>
      <footer class="dialog-actions create-actions">
        <button
          type="button"
          class="button"
          data-close=""
          @click="page.act('取消', undefined, '新建普通用户账号 普通用户 USER')"
          :aria-disabled="!page.isAvailable('取消')"
          :title="page.actionTitle('取消')"
        >
          {{ page.display('取消') }}</button
        ><button
          type="button"
          class="button"
          @click="page.act('保存为暂不启用', undefined, '新建普通用户账号 普通用户 USER')"
          :aria-disabled="!page.isAvailable('保存为暂不启用')"
          :title="page.actionTitle('保存为暂不启用')"
        >
          {{ page.display('保存为暂不启用') }}</button
        ><button
          type="button"
          class="button primary disabled-warm"
          @click="page.act('创建账号', undefined, '新建普通用户账号 普通用户 USER')"
          :aria-disabled="!page.isAvailable('创建账号')"
          :title="page.actionTitle('创建账号')"
          :disabled="page.busy.value"
        >
          {{ page.display('创建账号') }}
        </button>
      </footer>
    </section></PrototypeDialog
  >
</template>
