<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeControl from '@/components/PrototypeControl.vue'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('application-review')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="true"
    @close="page.closeDialog()"
    theme="6609a2a9c4"
    body-class="drawer-page"
    outer-class=""
    width="760"
    ><section class="prototype-dialog review-drawer" aria-labelledby="review-title">
      <header class="drawer-header">
        <div>
          <h1 id="review-title">{{ page.display('运营注册申请审核') }}</h1>
          <button
            type="button"
            class="button close-button"
            aria-label="关闭审核抽屉"
            @click="page.act('关闭审核抽屉', undefined, '运营注册申请审核')"
            :aria-disabled="!page.isAvailable('关闭审核抽屉')"
            :title="page.actionTitle('关闭审核抽屉')"
          >
            <img src="/assets/1fe5e8d3225bba70.svg" class="" alt="" />
          </button>
        </div>
        <p>{{ page.display('请核实申请人身份、所属配送站与授权范围。') }}</p>
        <div class="review-meta">
          <span class="tag amber">{{ page.display('待审核') }}</span
          ><span>{{ page.display('申请编号  APP-20260903-001') }}</span
          ><span>{{ page.display('申请时间  2026-09-03 09:20:18') }}</span>
        </div>
      </header>
      <form class="review-form" @submit.prevent="page.submit()">
        <section class="drawer-card applicant-info">
          <h2>{{ page.display('申请人信息') }}</h2>
          <div class="info-columns">
            <dl>
              <div>
                <dt>{{ page.display('申请人：') }}</dt>
                <dd>{{ page.display('王运营') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('手机号：') }}</dt>
                <dd>{{ page.display('139****7654') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('申请身份：') }}</dt>
                <dd>{{ page.display('调度运营') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('申请配送站：') }}</dt>
                <dd>{{ page.display('乡村综合服务站') }}</dd>
              </div>
            </dl>
            <dl>
              <div>
                <dt>{{ page.display('邀请码：') }}</dt>
                <dd>
                  {{ page.display('YXSD-OP-20260903 ')
                  }}<span class="tag green">{{ page.display('已验证') }}</span>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('申请时间：') }}</dt>
                <dd>{{ page.display('2026-09-03 09:20:18') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('申请来源：') }}</dt>
                <dd>{{ page.display('Web 注册页面') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('来源 IP：') }}</dt>
                <dd>{{ page.display('10.10.2.35') }}</dd>
              </div>
            </dl>
          </div>
        </section>
        <section class="drawer-card application-explanation">
          <h2>{{ page.display('申请说明') }}</h2>
          <p>{{ page.display('申请人填写') }}</p>
          <div class="readonly-text">
            {{
              page.display('本人负责乡村综合服务站日常配送运营，希望获得订单调度、任务监控与异常处置权限。')
            }}
          </div>
        </section>
        <div class="review-guidance">
          <section class="drawer-card validation">
            <h2>{{ page.display('系统验证结果') }}</h2>
            <ul>
              <li>
                <img src="/assets/5fbbcbe9a9f769a7.svg" class="" alt="" /><span>{{
                  page.display('手机号码验证通过')
                }}</span>
              </li>
              <li>
                <img src="/assets/5fbbcbe9a9f769a7.svg" class="" alt="" /><span>{{
                  page.display('运营邀请码验证通过')
                }}</span>
              </li>
              <li>
                <img src="/assets/5fbbcbe9a9f769a7.svg" class="" alt="" /><span>{{
                  page.display('申请配送站已启用')
                }}</span>
              </li>
              <li>
                <img src="/assets/0f2368c5b224110c.svg" class="" alt="" /><span>{{
                  page.display('申请人运营资质需管理员人工确认')
                }}</span>
              </li>
            </ul>
            <p class="validation-note">
              {{ page.display('系统验证结果仅供审核参考，不代表申请自动通过。') }}
            </p>
          </section>
          <section class="drawer-card permission-info">
            <h2><img src="/assets/2e07d9acfffc200a.svg" class="" alt="" />{{ page.display('权限说明') }}</h2>
            <p>
              {{
                page.display(
                  '审核通过后，该账号可以进入调度运营端，并根据授权范围处理所属配送站的订单、Mission、任务监控与异常处置；不能进入系统管理后台。',
                )
              }}
            </p>
            <ul>
              <li>{{ page.display('不能创建或管理系统管理员') }}</li>
              <li>{{ page.display('不能修改无人机飞控参数') }}</li>
              <li>{{ page.display('不能直接控制电机') }}</li>
              <li>{{ page.display('不能删除 Mission 与系统日志') }}</li>
              <li>{{ page.display('不能查看其他未授权配送站的数据') }}</li>
            </ul>
          </section>
        </div>
        <section class="drawer-card configuration">
          <h2>{{ page.display('审核配置') }}</h2>
          <div class="config-fields">
            <label
              ><span>{{ page.display('运营账号') }}</span
              ><PrototypeControl
                v-model="page.form['f0']"
                mode="text"
                data-field="f0"
                :disabled="false || page.busy.value"
                aria-label="运营账号账号可用"
                class="prototype-input"
              /><small>{{ page.display('账号可用') }}</small></label
            >
            <div>
              <span>{{ page.display('分配运营角色') }}</span
              ><button
                type="button"
                class="button dropdown"
                @click="page.act('调度运营', undefined, '审核配置')"
                :aria-disabled="!page.isAvailable('调度运营')"
                :title="page.actionTitle('调度运营')"
              >
                <span>{{ page.display('调度运营') }}</span
                ><img src="/assets/cfeaaf40ef379b25.svg" class="" alt="" />
              </button>
            </div>
            <div>
              <span>{{ page.display('确认所属配送站') }}</span
              ><button
                type="button"
                class="button dropdown"
                @click="page.act('乡村综合服务站', undefined, '审核配置')"
                :aria-disabled="!page.isAvailable('乡村综合服务站')"
                :title="page.actionTitle('乡村综合服务站')"
              >
                <span>{{ page.display('乡村综合服务站') }}</span
                ><img src="/assets/cfeaaf40ef379b25.svg" class="" alt="" />
              </button>
            </div>
            <fieldset>
              <legend>{{ page.display('账号有效期') }}</legend>
              <label
                ><PrototypeControl
                  v-model="page.form['radio-validity']"
                  mode="radio"
                  data-field="radio-validity"
                  type="radio"
                  :disabled="false || page.busy.value"
                  aria-label="长期有效"
                  class=""
                  option-value="permanent"
                />{{ page.display('长期有效') }}</label
              ><label
                ><PrototypeControl
                  v-model="page.form['radio-validity']"
                  mode="radio"
                  data-field="radio-validity"
                  type="radio"
                  :disabled="false || page.busy.value"
                  aria-label="指定有效期"
                  class=""
                  option-value="specified"
                />{{ page.display('指定有效期') }}</label
              >
            </fieldset>
          </div>
          <div class="permissions">
            <h2>{{ page.display('运营权限范围') }}</h2>
            <div class="permission-rows">
              <div>
                <span>{{ page.display('订单权限：') }}</span>
                <div>
                  <label
                    ><PrototypeControl
                      aria-label="查看所属站点订单"
                      class=""
                      v-model="page.form['f3']"
                      mode="checkbox"
                      data-field="f3"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                    />{{ page.display('查看所属站点订单') }}</label
                  ><label
                    ><PrototypeControl
                      aria-label="确认待处理订单"
                      class=""
                      v-model="page.form['f4']"
                      mode="checkbox"
                      data-field="f4"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                    />{{ page.display('确认待处理订单') }}</label
                  ><label
                    ><PrototypeControl
                      aria-label="分配可用无人机"
                      class=""
                      v-model="page.form['f5']"
                      mode="checkbox"
                      data-field="f5"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                    />{{ page.display('分配可用无人机') }}</label
                  ><label
                    ><PrototypeControl
                      aria-label="创建 Mission"
                      class=""
                      v-model="page.form['f6']"
                      mode="checkbox"
                      data-field="f6"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                    />{{ page.display('创建 Mission') }}</label
                  >
                </div>
              </div>
              <div>
                <span>{{ page.display('任务权限：') }}</span>
                <div>
                  <label
                    ><PrototypeControl
                      aria-label="查看任务监控"
                      class=""
                      v-model="page.form['f7']"
                      mode="checkbox"
                      data-field="f7"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                    />{{ page.display('查看任务监控') }}</label
                  ><label
                    ><PrototypeControl
                      aria-label="查看实时遥测"
                      class=""
                      v-model="page.form['f8']"
                      mode="checkbox"
                      data-field="f8"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                    />{{ page.display('查看实时遥测') }}</label
                  ><label
                    ><PrototypeControl
                      aria-label="查看机载实时画面"
                      class=""
                      v-model="page.form['f9']"
                      mode="checkbox"
                      data-field="f9"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                    />{{ page.display('查看机载实时画面') }}</label
                  >
                </div>
              </div>
              <div>
                <span>{{ page.display('异常权限：') }}</span>
                <div>
                  <label
                    ><PrototypeControl
                      aria-label="查看异常告警"
                      class=""
                      v-model="page.form['f10']"
                      mode="checkbox"
                      data-field="f10"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                    />{{ page.display('查看异常告警') }}</label
                  ><label
                    ><PrototypeControl
                      aria-label="记录处置结果"
                      class=""
                      v-model="page.form['f11']"
                      mode="checkbox"
                      data-field="f11"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                    />{{ page.display('记录处置结果') }}</label
                  ><label
                    ><PrototypeControl
                      aria-label="申请人工中止 Mission"
                      class=""
                      v-model="page.form['f12']"
                      mode="checkbox"
                      data-field="f12"
                      type="checkbox"
                      :disabled="false || page.busy.value"
                    />{{ page.display('申请人工中止 Mission') }}</label
                  >
                </div>
              </div>
            </div>
            <p class="restricted-note">
              {{
                page.display(
                  '底层飞控、电机控制、管理员账号管理、系统配置和日志删除权限不对调度运营账号开放。',
                )
              }}
            </p>
          </div>
        </section>
        <section class="drawer-card review-remarks">
          <h2>
            <label for="remarks">{{ page.display('审核备注') }}</label>
          </h2>
          <div class="textarea-wrap">
            <PrototypeControl
              id="remarks"
              maxlength="200"
              placeholder="请填写身份核验情况、权限配置依据或拒绝原因……"
              v-model="page.form['f13']"
              mode="textarea"
              data-field="f13"
              :disabled="false || page.busy.value"
              aria-label="请填写身份核验情况、权限配置依据或拒绝原因……"
              class="prototype-textarea"
            /><span
              ><b id="remark-count">{{ page.display('0') }}</b
              >{{ page.display(' / 200') }}</span
            >
          </div>
        </section>
        <label class="agreement"
          ><PrototypeControl
            aria-label="我已核实申请信息"
            class=""
            v-model="page.form['f14']"
            mode="checkbox"
            data-field="f14"
            type="checkbox"
            :disabled="false || page.busy.value"
          /><span>{{
            page.display('我已核实申请信息、所属配送站及权限范围，并了解本次审核结果的影响。')
          }}</span></label
        >
        <footer class="drawer-actions">
          <button
            type="button"
            class="button"
            @click="page.act('取消', undefined, '申请人信息')"
            :aria-disabled="!page.isAvailable('取消')"
            :title="page.actionTitle('取消')"
          >
            {{ page.display('取消') }}</button
          ><button
            type="button"
            class="button outline-orange"
            @click="page.act('拒绝申请', undefined, '申请人信息')"
            :aria-disabled="!page.isAvailable('拒绝申请')"
            :title="page.actionTitle('拒绝申请')"
          >
            {{ page.display('拒绝申请') }}</button
          ><button
            type="button"
            class="button primary"
            @click="page.act('审核通过', undefined, '申请人信息')"
            :aria-disabled="!page.isAvailable('审核通过')"
            :title="page.actionTitle('审核通过')"
            :disabled="page.busy.value"
          >
            {{ page.display('审核通过') }}
          </button>
        </footer>
      </form>
    </section></PrototypeDialog
  >
</template>
