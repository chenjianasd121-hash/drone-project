<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { RefreshRight } from '@element-plus/icons-vue'
import { authenticationApi } from '@/api/auth'
import { useSessionStore } from '@/stores/session'
import type { components } from '@/generated/api'
import RegistrationAgreement from '@/modules/delivery/components/auth/RegistrationAgreement.vue'
import './register-view.css'
type RegisterRole = 'user' | 'operator'
const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const role = ref<RegisterRole>(route.query.role === 'operator' ? 'operator' : 'user')
const options = ref<components['schemas']['RegistrationOptions'] | null>(null)
const optionsLoading = ref(false)
const optionsError = ref('')
const enabled = computed(() =>
  Boolean(
    options.value?.registration_enabled &&
      (role.value === 'user' || options.value.operator_registration_enabled),
  ),
)
const loading = ref(false)
const agreed = ref(false)
const agreementOpen = ref(false)
const agreementDocument = ref<'terms' | 'privacy'>('terms')
const visible = reactive({
  userPassword: false,
  userConfirm: false,
  operatorPassword: false,
  operatorConfirm: false,
})
const userForm = reactive({ phone: '', code: '', password: '', confirm: '', name: '', node: '' })
const operatorForm = reactive({
  name: '',
  phone: '',
  code: '',
  password: '',
  confirm: '',
  station: '',
  authorization: '',
})
let disposed = false
let succeeded = false
async function loadOptions() {
  if (optionsLoading.value) return
  optionsLoading.value = true
  optionsError.value = ''
  try {
    const result = await authenticationApi.registrationOptions()
    if (!disposed) options.value = result
  } catch {
    if (!disposed) optionsError.value = '暂时无法读取注册配置，请稍后重试'
  } finally {
    if (!disposed) optionsLoading.value = false
  }
}
function syncBodyRole() {
  document.body.dataset.role = role.value
}
onMounted(() => {
  syncBodyRole()
  void loadOptions()
})
onBeforeUnmount(() => {
  disposed = true
  if (loading.value && !succeeded) session.logout()
  delete document.body.dataset.role
})
watch(
  () => route.query.role,
  (value) => {
    role.value = value === 'operator' ? 'operator' : 'user'
    syncBodyRole()
  },
)
function chooseRole(next: RegisterRole) {
  if (loading.value) return
  role.value = next
  syncBodyRole()
  void router.replace({ path: '/register', query: next === 'operator' ? { role: 'operator' } : {} })
}
function requestCode(target: RegisterRole) {
  const form = target === 'user' ? userForm : operatorForm
  if (!/^1[3-9]\d{9}$/.test(form.phone)) return void ElMessage.warning('请输入正确的11位手机号码')
  form.code = '1234'
  ElMessage.info('当前测试验证码为 1234，未发送短信')
}
async function submit(target: RegisterRole) {
  if (loading.value) return
  if (!enabled.value || !options.value) return void ElMessage.warning('当前暂未开放注册')
  if (!agreed.value) return void ElMessage.warning('请先阅读并同意用户服务协议和隐私说明')
  const form = target === 'user' ? userForm : operatorForm
  if (!/^1[3-9]\d{9}$/.test(form.phone)) return void ElMessage.warning('请输入正确的11位手机号码')
  if (form.code !== '1234') return void ElMessage.warning('短信验证码不正确')
  if (!/^(?=.*[A-Za-z])(?=.*\d).{8,18}$/.test(form.password))
    return void ElMessage.warning('密码需为8-18位，并同时包含字母和数字')
  if (form.password !== form.confirm) return void ElMessage.warning('两次输入的密码不一致')
  if (!form.name.trim()) return void ElMessage.warning('请输入姓名或常用称呼')
  if (target === 'operator' && (!operatorForm.station || !operatorForm.authorization.trim()))
    return void ElMessage.warning('请选择所属配送站点并填写运营邀请码或授权码')
  const input: components['schemas']['RegistrationRequest'] = {
    phone: form.phone,
    sms_code: form.code,
    password: form.password,
    display_name: form.name.trim(),
    role: target === 'operator' ? 'OPERATOR' : 'USER',
    agreed: agreed.value,
    terms_version: options.value.terms_version,
    privacy_version: options.value.privacy_version,
    ...(target === 'operator'
      ? { station_id: operatorForm.station, invitation_code: operatorForm.authorization.trim() }
      : userForm.node
        ? { preferred_node_id: userForm.node }
        : {}),
  }
  loading.value = true
  try {
    await session.register(input)
    if (disposed) return
    succeeded = true
    await router.replace(target === 'operator' ? '/ops' : '/')
    ElMessage.success('注册成功')
  } catch (error) {
    if (!disposed && !(error instanceof DOMException && error.name === 'AbortError'))
      ElMessage.error(error instanceof Error ? error.message : '注册失败，请稍后重试')
  } finally {
    loading.value = false
  }
}
function showAgreement(document: 'terms' | 'privacy') {
  agreementDocument.value = document
  agreementOpen.value = true
}
</script>

<template>
  <div class="register-page" :data-role="role">
    <header class="site-header">
      <img
        class="brand-logo app-logo"
        src="/logo.png"
        alt="云翼乡递 · 让物流飞进乡村"
        width="1056"
        height="318"
      />
      <nav class="header-links" aria-label="顶部导航">
        <RouterLink class="home-link appearance-only" to="/"
          ><img
            src="/delivery-assets/auth-register/home.svg"
            alt=""
            width="23"
            height="23"
          />返回首页</RouterLink
        >
        <span class="header-divider" aria-hidden="true"></span>
        <span class="login-prompt"
          >已有账号？
          <RouterLink class="login-link appearance-only" :to="role === 'operator' ? '/ops/login' : '/login'"
            >去登录</RouterLink
          ></span
        >
      </nav>
    </header>
    <main class="registration-scene">
      <section class="registration-card" aria-labelledby="page-title">
        <h1 id="page-title">注册云翼乡递账号</h1>
        <p class="intro">请选择身份，完善信息后创建账号。</p>
        <p v-if="optionsError" class="registration-error" role="alert">
          {{ optionsError
          }}<button type="button" title="重新加载注册选项" aria-label="重新加载注册选项" @click="loadOptions">
            <RefreshRight />
          </button>
        </p>
        <p v-else-if="options && !enabled" class="registration-error" role="status">
          当前暂未开放此类账号注册
        </p>
        <div class="role-options" role="group" aria-label="选择注册身份">
          <button
            id="choose-user"
            class="role-option"
            :class="{ 'is-selected': role === 'user' }"
            type="button"
            :aria-pressed="role === 'user'"
            aria-controls="user-form"
            @click="chooseRole('user')"
            :disabled="loading"
          >
            <span class="role-icon"
              ><img
                class="person-role-icon"
                :src="
                  role === 'user'
                    ? '/delivery-assets/auth-register/role-person-orange.svg'
                    : '/delivery-assets/auth-register/role-person-blue.svg'
                "
                width="64"
                height="64"
                alt=""
            /></span>
            <span class="role-copy"
              ><strong>普通用户</strong><span>下单寄件、查看个人订单<br />与配送进度</span></span
            >
            <img
              class="selection-check"
              src="/delivery-assets/auth-register/selected-check.svg"
              width="32"
              height="32"
              alt=""
            />
          </button>
          <button
            id="choose-operator"
            class="role-option"
            :class="{ 'is-selected': role === 'operator' }"
            type="button"
            :aria-pressed="role === 'operator'"
            aria-controls="operator-form"
            @click="chooseRole('operator')"
            :disabled="loading"
          >
            <span class="role-icon"
              ><img src="/delivery-assets/auth-register/role-dispatch.svg" width="64" height="64" alt=""
            /></span>
            <span class="role-copy"
              ><strong>调度运营</strong><span>处理订单、分配无人机、<br />监控配送任务</span></span
            >
            <img
              class="selection-check"
              src="/delivery-assets/auth-register/selected-check.svg"
              width="32"
              height="32"
              alt=""
            />
          </button>
        </div>

        <form
          v-show="role === 'user'"
          id="user-form"
          class="registration-form"
          aria-label="普通用户注册"
          autocomplete="off"
          @submit.prevent="submit('user')"
        >
          <div class="fields">
            <div class="field-row">
              <label class="field-label" for="user-phone"
                ><img src="/delivery-assets/auth-register/field-phone.svg" alt="" />手机号</label
              ><input
                id="user-phone"
                v-model="userForm.phone"
                name="phone"
                type="tel"
                inputmode="tel"
                maxlength="11"
                autocomplete="tel"
                placeholder="请输入11位手机号码"
              />
            </div>
            <div class="field-row code-row">
              <label class="field-label" for="user-code"
                ><img src="/delivery-assets/auth-register/field-shield.svg" alt="" />短信验证码</label
              ><input
                id="user-code"
                v-model="userForm.code"
                name="code"
                type="text"
                inputmode="numeric"
                autocomplete="one-time-code"
                maxlength="4"
                placeholder="请输入短信验证码"
              /><button class="code-button appearance-only" type="button" @click="requestCode('user')">
                获取验证码
              </button>
            </div>
            <div class="field-row">
              <label class="field-label" for="user-password"
                ><img src="/delivery-assets/auth-register/field-lock.svg" alt="" />设置密码</label
              ><input
                id="user-password"
                v-model="userForm.password"
                name="password"
                :type="visible.userPassword ? 'text' : 'password'"
                maxlength="18"
                autocomplete="new-password"
                placeholder="请设置8-18位密码，含字母+数字"
              /><button
                class="eye-button"
                type="button"
                :aria-label="visible.userPassword ? '隐藏设置密码' : '显示设置密码'"
                :aria-pressed="visible.userPassword"
                @click="visible.userPassword = !visible.userPassword"
              >
                <img
                  :src="
                    visible.userPassword
                      ? '/delivery-assets/auth-register/eye-visible.svg'
                      : '/delivery-assets/auth-register/eye-hidden.svg'
                  "
                  alt=""
                />
              </button>
            </div>
            <div class="field-row">
              <label class="field-label" for="user-confirm"
                ><img src="/delivery-assets/auth-register/field-lock.svg" alt="" />确认密码</label
              ><input
                id="user-confirm"
                v-model="userForm.confirm"
                name="confirm"
                :type="visible.userConfirm ? 'text' : 'password'"
                maxlength="18"
                autocomplete="new-password"
                placeholder="请再次输入密码"
              /><button
                class="eye-button"
                type="button"
                :aria-label="visible.userConfirm ? '隐藏确认密码' : '显示确认密码'"
                :aria-pressed="visible.userConfirm"
                @click="visible.userConfirm = !visible.userConfirm"
              >
                <img
                  :src="
                    visible.userConfirm
                      ? '/delivery-assets/auth-register/eye-visible.svg'
                      : '/delivery-assets/auth-register/eye-hidden.svg'
                  "
                  alt=""
                />
              </button>
            </div>
            <div class="field-row">
              <label class="field-label" for="user-name"
                ><img src="/delivery-assets/auth-register/field-person.svg" alt="" />姓名 / 称呼</label
              ><input
                id="user-name"
                v-model="userForm.name"
                name="name"
                type="text"
                autocomplete="name"
                maxlength="100"
                placeholder="请输入您的姓名或常用称呼"
              />
            </div>
            <div class="field-row select-row">
              <label class="field-label" for="user-node"
                ><img src="/delivery-assets/auth-register/field-pin.svg" alt="" /><span
                  >常用收货节点<small>（选填）</small></span
                ></label
              ><el-select
                id="user-node"
                v-model="userForm.node"
                class="registration-select"
                popper-class="registration-select-dropdown"
                aria-label="常用收货节点（选填）"
                placeholder="请选择常用收货节点（仅可选择固定节点）"
                filterable
                clearable
                :disabled="loading || optionsLoading"
              >
                <el-option
                  v-for="node in options?.locations.nodes || []"
                  :key="node.node_id"
                  :label="node.node_name"
                  :value="node.node_id"
                />
              </el-select>
            </div>
          </div>
          <button
            class="submit-button appearance-only"
            type="submit"
            :disabled="!enabled || loading || !agreed"
            :aria-disabled="!enabled || loading || !agreed"
          >
            {{ loading ? '正在提交…' : '注册并进入用户端' }}
          </button>
        </form>

        <form
          v-show="role === 'operator'"
          id="operator-form"
          class="registration-form"
          aria-label="调度运营注册"
          autocomplete="off"
          @submit.prevent="submit('operator')"
        >
          <div class="fields">
            <div class="field-row">
              <label class="field-label" for="operator-name"
                ><img src="/delivery-assets/auth-register/field-person.svg" alt="" />姓名</label
              ><input
                id="operator-name"
                v-model="operatorForm.name"
                name="name"
                type="text"
                autocomplete="name"
                maxlength="100"
                placeholder="请输入您的姓名"
              />
            </div>
            <div class="field-row">
              <label class="field-label" for="operator-phone"
                ><img src="/delivery-assets/auth-register/field-phone.svg" alt="" />手机号</label
              ><input
                id="operator-phone"
                v-model="operatorForm.phone"
                name="phone"
                type="tel"
                inputmode="tel"
                maxlength="11"
                autocomplete="tel"
                placeholder="请输入11位手机号码"
              />
            </div>
            <div class="field-row code-row">
              <label class="field-label" for="operator-code"
                ><img src="/delivery-assets/auth-register/field-shield.svg" alt="" />短信验证码</label
              ><input
                id="operator-code"
                v-model="operatorForm.code"
                name="code"
                type="text"
                inputmode="numeric"
                autocomplete="one-time-code"
                maxlength="4"
                placeholder="请输入短信验证码"
              /><button class="code-button appearance-only" type="button" @click="requestCode('operator')">
                获取验证码
              </button>
            </div>
            <div class="field-row">
              <label class="field-label" for="operator-password"
                ><img src="/delivery-assets/auth-register/field-lock.svg" alt="" />设置密码</label
              ><input
                id="operator-password"
                v-model="operatorForm.password"
                name="password"
                :type="visible.operatorPassword ? 'text' : 'password'"
                maxlength="18"
                autocomplete="new-password"
                placeholder="请设置8-18位密码，含字母+数字"
              /><button
                class="eye-button"
                type="button"
                :aria-label="visible.operatorPassword ? '隐藏设置密码' : '显示设置密码'"
                :aria-pressed="visible.operatorPassword"
                @click="visible.operatorPassword = !visible.operatorPassword"
              >
                <img
                  :src="
                    visible.operatorPassword
                      ? '/delivery-assets/auth-register/eye-visible.svg'
                      : '/delivery-assets/auth-register/eye-hidden.svg'
                  "
                  alt=""
                />
              </button>
            </div>
            <div class="field-row">
              <label class="field-label" for="operator-confirm"
                ><img src="/delivery-assets/auth-register/field-lock.svg" alt="" />确认密码</label
              ><input
                id="operator-confirm"
                v-model="operatorForm.confirm"
                name="confirm"
                :type="visible.operatorConfirm ? 'text' : 'password'"
                maxlength="18"
                autocomplete="new-password"
                placeholder="请再次输入密码"
              /><button
                class="eye-button"
                type="button"
                :aria-label="visible.operatorConfirm ? '隐藏确认密码' : '显示确认密码'"
                :aria-pressed="visible.operatorConfirm"
                @click="visible.operatorConfirm = !visible.operatorConfirm"
              >
                <img
                  :src="
                    visible.operatorConfirm
                      ? '/delivery-assets/auth-register/eye-visible.svg'
                      : '/delivery-assets/auth-register/eye-hidden.svg'
                  "
                  alt=""
                />
              </button>
            </div>
            <div class="field-row select-row">
              <label class="field-label" for="operator-station"
                ><img src="/delivery-assets/auth-register/field-pin.svg" alt="" />所属配送站点</label
              ><el-select
                id="operator-station"
                v-model="operatorForm.station"
                class="registration-select"
                popper-class="registration-select-dropdown"
                aria-label="所属配送站点"
                placeholder="请选择所属配送站点"
                filterable
                :disabled="loading || optionsLoading"
              >
                <el-option
                  v-for="station in options?.locations.stations || []"
                  :key="station.station_id"
                  :label="station.station_name"
                  :value="station.station_id"
                />
              </el-select>
            </div>
            <div class="field-row authorization-row">
              <label class="field-label" for="operator-authorization"
                ><img src="/delivery-assets/auth-register/field-key.svg" alt="" /><span
                  >运营邀请码 / 授权码 <b aria-hidden="true">*</b></span
                ></label
              ><input
                id="operator-authorization"
                v-model="operatorForm.authorization"
                name="authorization"
                type="text"
                aria-required="true"
                placeholder="请输入运营邀请码或授权码（必填）"
              />
            </div>
          </div>
          <button
            class="submit-button appearance-only"
            type="submit"
            :disabled="!enabled || loading || !agreed"
            :aria-disabled="!enabled || loading || !agreed"
          >
            {{ loading ? '正在提交…' : '注册并进入运营端' }}
          </button>
          <p class="operator-note">运营账号需通过邀请码验证后方可创建。</p>
        </form>

        <div class="agreement">
          <label class="agreement-checkbox"
            ><input id="agreement" v-model="agreed" type="checkbox" /><span
              class="checkbox-art"
              aria-hidden="true"
            ></span
            ><span>我已阅读并同意</span></label
          >
          <span class="agreement-links"
            ><button type="button" class="text-link appearance-only" @click="showAgreement('terms')">
              《用户服务协议》</button
            ><button type="button" class="text-link appearance-only" @click="showAgreement('privacy')">
              《隐私说明》
            </button></span
          >
        </div>
      </section>
    </main>
    <RegistrationAgreement v-model="agreementOpen" :document="agreementDocument" />
  </div>
</template>
