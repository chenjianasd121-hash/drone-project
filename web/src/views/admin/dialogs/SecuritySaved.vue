<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('security-saved')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="4b36146972"
    body-class="dialog-page success-page security-page"
    outer-class="success-wrap modal-layer success-layer"
    width="760"
    ><section class="prototype-dialog settings-dialog success-dialog" aria-labelledby="success-title">
      <header class="success-heading">
        <img src="/assets/4f4bb1ff9db90fff.svg" class="" alt="" />
        <h2 id="success-title">{{ page.display('账号安全设置保存成功') }}</h2>
        <p>{{ page.display('新的登录与会话安全策略已经保存。') }}</p>
        <div>
          <span class="tag green">{{ page.display('保存成功') }}</span
          ><span class="tag amber">{{ page.display('3项策略更新') }}</span>
        </div>
      </header>
      <div class="saved-overview">
        <section class="panel saved-meta">
          <div class="kv-list">
            <div class="kv-row">
              <span>{{ page.display('变更编号：') }}</span
              ><span>{{ page.display('SEC-20260907-001') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('配置分类：') }}</span
              ><span>{{ page.display('账号安全') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('变更数量：') }}</span
              ><span>{{ page.display('3项') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('生效范围：') }}</span
              ><span>{{ page.display('普通用户、调度运营、系统管理员') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('生效方式：') }}</span
              ><span>{{ page.display('仅对新登录会话生效') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('保存时间：') }}</span
              ><span>{{ page.display('2026-09-07 09:18:36') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('操作人：') }}</span
              ><span>{{ page.display('系统管理员') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('管理员账号：') }}</span
              ><span>{{ page.display('ADMIN-01') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('风险等级：') }}</span
              ><span
                ><span class="tag amber">{{ page.display('中等') }}</span></span
              >
            </div>
            <div class="kv-row">
              <span>{{ page.display('审计日志：') }}</span
              ><span
                ><span class="tag green">{{ page.display('已记录') }}</span></span
              >
            </div>
          </div>
        </section>
        <section class="panel saved-changes">
          <div class="panel-title">
            <h2>{{ page.display('已保存的安全策略') }}</h2>
          </div>
          <div class="table-scroll" tabindex="0" aria-label="安全配置、原配置、新配置、状态表格，可横向滚动">
            <el-table
              class="saved-changes-table prototype-table"
              :data="page.tables.value[0] || []"
              row-key="id"
              empty-text="暂无符合条件的记录"
              :row-class-name="page.rowClass"
              ><el-table-column label="安全配置" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">{{ row.values[0] }}</div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">{{ row.values[0] }}</div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">{{ row.values[0] }}</div></template
                  ></template
                ></el-table-column
              ><el-table-column label="原配置" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">{{ row.values[1] }}</div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">{{ row.values[1] }}</div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">{{ row.values[1] }}</div></template
                  ></template
                ></el-table-column
              ><el-table-column label="新配置" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <span class="orange-text">{{ row.values[2] }}</span>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <span class="orange-text">{{ row.values[2] }}</span>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <span class="orange-text">{{ row.values[2] }}</span>
                    </div></template
                  ></template
                ></el-table-column
              ><el-table-column label="状态" min-width="85"
                ><template #default="{ row }"
                  ><template v-if="row.variant === 0"
                    ><div class="prototype-cell">
                      <span class="tag green">{{ row.values[3] }}</span>
                    </div></template
                  ><template v-if="row.variant === 1"
                    ><div class="prototype-cell">
                      <span class="tag green">{{ row.values[3] }}</span>
                    </div></template
                  ><template v-if="row.variant === 2"
                    ><div class="prototype-cell">
                      <span class="tag green">{{ row.values[3] }}</span>
                    </div></template
                  ></template
                ></el-table-column
              ></el-table
            >
          </div>
        </section>
      </div>
      <div class="success-detail-grid">
        <section class="panel saved-session">
          <div class="panel-title">
            <h2>{{ page.display('会话策略生效说明') }}</h2>
          </div>
          <p class="small-copy">
            {{ page.display('新设置仅对保存后创建的登录会话生效。') }}<br />{{
              page.display('当前已登录账号不会被强制退出。')
            }}
          </p>
          <div class="kv-list">
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/5e23ecd948eafaa3.svg" class="" alt="" /><span>{{
                    page.display('当前管理员会话：')
                  }}</span></span
                ></span
              ><span>{{ page.display('保留原策略') }}</span>
            </div>
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/5e23ecd948eafaa3.svg" class="" alt="" /><span>{{
                    page.display('现存普通用户会话：')
                  }}</span></span
                ></span
              ><span>{{ page.display('保留原策略') }}</span>
            </div>
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/5e23ecd948eafaa3.svg" class="" alt="" /><span>{{
                    page.display('现存调度运营会话：')
                  }}</span></span
                ></span
              ><span>{{ page.display('保留原策略') }}</span>
            </div>
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/1875d6924bff4f67.svg" class="" alt="" /><span>{{
                    page.display('后续新登录会话：')
                  }}</span></span
                ></span
              ><span
                ><span class="blue-text">{{ page.display('使用新策略') }}</span></span
              >
            </div>
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/526fd0399692bfe1.svg" class="" alt="" /><span>{{
                    page.display('执行中Mission：')
                  }}</span></span
                ></span
              ><span>{{ page.display('不受直接影响') }}</span>
            </div>
          </div>
        </section>
        <section class="panel saved-core">
          <div class="panel-title">
            <h2>{{ page.display('核心安全保护保持有效') }}</h2>
          </div>
          <div class="kv-list">
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                    page.display('管理员会话有效期：')
                  }}</span></span
                ></span
              ><span>{{ page.display('4 小时') }}</span>
            </div>
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                    page.display('管理员最大在线设备数：')
                  }}</span></span
                ></span
              ><span>{{ page.display('1') }}</span>
            </div>
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                    page.display('管理员图形验证码：')
                  }}</span></span
                ></span
              ><span>{{ page.display('已启用') }}</span>
            </div>
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                    page.display('连续登录失败保护：')
                  }}</span></span
                ></span
              ><span>{{ page.display('已启用') }}</span>
            </div>
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                    page.display('敏感操作二次确认：')
                  }}</span></span
                ></span
              ><span>{{ page.display('已启用') }}</span>
            </div>
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                    page.display('角色访问隔离：')
                  }}</span></span
                ></span
              ><span>{{ page.display('正常') }}</span>
            </div>
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                    page.display('管理员核心审计权限：')
                  }}</span></span
                ></span
              ><span>{{ page.display('已启用') }}</span>
            </div>
            <div class="kv-row">
              <span
                ><span class="good-item"
                  ><img src="/assets/e0f065ae17a94701.svg" class="" alt="" /><span>{{
                    page.display('安全日志直接删除：')
                  }}</span></span
                ></span
              ><span>{{ page.display('禁止') }}</span>
            </div>
          </div>
        </section>
        <section class="panel saved-roles">
          <div class="panel-title">
            <h2>{{ page.display('角色影响') }}</h2>
          </div>
          <div class="role-impact-cards">
            <article>
              <img src="/assets/5e23ecd948eafaa3.svg" class="" alt="" />
              <div>
                <h3>{{ page.display('普通用户') }}</h3>
                <p>{{ page.display('新登录会话无操作60分钟后自动退出。') }}</p>
              </div>
            </article>
            <article>
              <img src="/assets/a5eeb22c952cba5b.svg" class="" alt="" />
              <div>
                <h3>{{ page.display('调度运营') }}</h3>
                <p>{{ page.display('新登录会话有效期调整为6小时，敏感操作仍需重新验证。') }}</p>
              </div>
            </article>
            <article>
              <img src="/assets/5e23ecd948eafaa3.svg" class="" alt="" />
              <div>
                <h3>{{ page.display('系统管理员') }}</h3>
                <p>{{ page.display('密码到期前14天开始提醒，实际密码有效期仍为180天。') }}</p>
              </div>
            </article>
          </div>
        </section>
        <section class="panel sent-notifications">
          <div class="panel-title">
            <h2>{{ page.display('安全配置变更通知已发送') }}</h2>
          </div>
          <div class="kv-list">
            <div class="kv-row">
              <span>{{ page.display('调度运营人员：') }}</span
              ><span
                ><span class="tag green">{{ page.display('已通知') }}</span></span
              >
            </div>
            <div class="kv-row">
              <span>{{ page.display('系统管理员：') }}</span
              ><span
                ><span class="tag green">{{ page.display('已通知') }}</span></span
              >
            </div>
            <div class="kv-row">
              <span>{{ page.display('普通用户后台配置公告：') }}</span
              ><span
                ><span class="tag gray">{{ page.display('未发送') }}</span></span
              >
            </div>
            <div class="kv-row">
              <span>{{ page.display('安全审计日志：') }}</span
              ><span
                ><span class="tag green">{{ page.display('已保存') }}</span></span
              >
            </div>
          </div>
          <p class="small-copy">
            <span class="blue-text">{{ page.display('说明：') }}</span
            >{{ page.display('普通用户会在会话即将过期时看到相应提示，不会收到后台安全配置详情。') }}
          </p>
        </section>
        <section class="panel saved-audit">
          <div class="panel-title">
            <h2>{{ page.display('审计记录') }}</h2>
          </div>
          <div class="kv-list">
            <div class="kv-row">
              <span>{{ page.display('审计编号：') }}</span
              ><span>{{ page.display('AUDIT-SEC-20260907-001') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('事件类型：') }}</span
              ><span>{{ page.display('账号安全配置变更') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('操作账号：') }}</span
              ><span>{{ page.display('ADMIN-01') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('操作结果：') }}</span
              ><span>{{ page.display('成功') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('来源IP：') }}</span
              ><span>{{ page.display('10.10.2.35') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('发生时间：') }}</span
              ><span>{{ page.display('2026-09-07 09:18:36') }}</span>
            </div>
            <div class="kv-row">
              <span>{{ page.display('日志状态：') }}</span
              ><span>{{ page.display('已写入') }}</span>
            </div>
          </div>
        </section>
        <section class="panel saved-warning tinted-orange">
          <div class="panel-title">
            <h2>
              <span class="good-item"
                ><img src="/assets/a5d2dc4cde8b1777.svg" class="" alt="" /><span>{{
                  page.display('会话策略不会直接控制Mission')
                }}</span></span
              >
            </h2>
          </div>
          <p>
            {{
              page.display(
                '会话到期只会停止页面操作权限和敏感接口访问，不会自动中止正在执行的Mission，也不会向无人机发送返航、降落、电机断电等指令。',
              )
            }}
          </p>
        </section>
      </div>
      <div class="dialog-actions">
        <button
          type="button"
          class="button"
          @click="page.act('关闭', undefined, '账号安全设置保存成功')"
          :aria-disabled="!page.isAvailable('关闭')"
          :title="page.actionTitle('关闭')"
        >
          {{ page.display('关闭') }}</button
        ><button
          type="button"
          class="button"
          @click="page.act('查看安全审计日志', undefined, '账号安全设置保存成功')"
          :aria-disabled="!page.isAvailable('查看安全审计日志')"
          :title="page.actionTitle('查看安全审计日志')"
        >
          {{ page.display('查看安全审计日志') }}</button
        ><button
          type="button"
          class="button primary"
          @click="page.act('返回账号安全设置', undefined, '账号安全设置保存成功')"
          :aria-disabled="!page.isAvailable('返回账号安全设置')"
          :title="page.actionTitle('返回账号安全设置')"
          :disabled="page.busy.value"
        >
          {{ page.display('返回账号安全设置') }}
        </button>
      </div>
    </section></PrototypeDialog
  >
</template>
