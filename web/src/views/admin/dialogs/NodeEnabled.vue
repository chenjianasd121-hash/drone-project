<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('node-enabled')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="15a4c80c2f"
    body-class=""
    outer-class="modal-layer enable-layer"
    width="760"
    ><section class="prototype-dialog dialog enable-dialog" aria-labelledby="modal-title">
      <button
        type="button"
        class="close-button icon-button"
        data-close-modal=""
        aria-label="关闭节点启用成功弹窗"
        @click="page.act('关闭节点启用成功弹窗', undefined, '节点检查通过并已启用')"
        :aria-disabled="!page.isAvailable('关闭节点启用成功弹窗')"
        :title="page.actionTitle('关闭节点启用成功弹窗')"
      >
        <img class="icon" src="/assets/2d4b60e563c3587c.svg" alt="" />
      </button>
      <header class="success-header">
        <img class="icon success-icon" src="/assets/11a1411298464a01.svg" alt="" />
        <div class="success-tags">
          <span class="tag blue">{{ page.display('演示节点') }}</span
          ><span class="tag green">{{ page.display('已启用') }}</span>
        </div>
        <h2 id="modal-title">{{ page.display('节点检查通过并已启用') }}</h2>
        <p>{{ page.display('NODE-007已完成配置与检查，现在可以用于演示配送订单。') }}</p>
      </header>
      <section class="modal-card enabled-meta">
        <div>
          <dl class="kv">
            <div>
              <dt>{{ page.display('节点编号：') }}</dt>
              <dd>{{ page.display('NODE-007') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('节点名称：') }}</dt>
              <dd>{{ page.display('乡村服务中心智能收货垫') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('所属配送站：') }}</dt>
              <dd>{{ page.display('STATION-003 | 乡村便民配送服务站') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('节点属性：') }}</dt>
              <dd>
                <span class="tag blue">{{ page.display('演示节点') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('节点类型：') }}</dt>
              <dd>{{ page.display('智能收货垫') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('Tag ID：') }}</dt>
              <dd>{{ page.display('TAG-NODE-007') }}</dd>
            </div>
          </dl>
        </div>
        <div>
          <dl class="kv">
            <div>
              <dt>{{ page.display('最大包裹重量：') }}</dt>
              <dd>{{ page.display('3kg') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('检查结果：') }}</dt>
              <dd>
                <span class="green">{{ page.display('通过') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('节点状态：') }}</dt>
              <dd>
                <span class="green">{{ page.display('已启用') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('启用时间：') }}</dt>
              <dd>{{ page.display('2026-09-06 11:46:28') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('检查人：') }}</dt>
              <dd>{{ page.display('系统管理员') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('协同人员：') }}</dt>
              <dd>{{ page.display('李运营') }}</dd>
            </div>
          </dl>
        </div>
      </section>
      <div class="enabled-details">
        <section class="modal-card result-card">
          <h3>{{ page.display('检查结果') }}</h3>
          <ul>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span
                >{{ page.display('地理位置： ') }}<b class="green">{{ page.display('通过') }}</b></span
              >
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span
                >{{ page.display('通信验证： ') }}<b class="green">{{ page.display('通过') }}</b></span
              >
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span
                >{{ page.display('AprilTag配置： ') }}<b class="green">{{ page.display('通过') }}</b></span
              >
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span
                >{{ page.display('画面质量： ') }}<b class="green">{{ page.display('通过') }}</b></span
              >
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span
                >{{ page.display('AprilTag模拟识别： ')
                }}<b class="green">{{ page.display('通过') }}</b></span
              >
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span
                >{{ page.display('现场安全条件： ') }}<b class="green">{{ page.display('通过') }}</b></span
              >
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span
                >{{ page.display('投放区域： ') }}<b class="green">{{ page.display('通过') }}</b></span
              >
            </li>
            <li>
              <img class="icon" src="/assets/88a0e4f373847a13.svg" alt="" /><span
                >{{ page.display('检查证据： ') }}<b class="green">{{ page.display('完整') }}</b></span
              >
            </li>
          </ul>
        </section>
        <section class="modal-card apriltag-status">
          <h3>{{ page.display('AprilTag状态') }}</h3>
          <div class="tag-detail">
            <img class="icon tag-image" src="/assets/24bb991f5260462e.svg" alt="AprilTag标识预览" />
            <dl class="kv">
              <div>
                <dt>{{ page.display('Tag ID：') }}</dt>
                <dd>{{ page.display('TAG-NODE-007') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('标签类型：') }}</dt>
                <dd>{{ page.display('AprilTag 36h11') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('尺寸：') }}</dt>
                <dd>{{ page.display('40cm') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('绑定状态：') }}</dt>
                <dd>
                  <b class="green">{{ page.display('已绑定') }}</b>
                </dd>
              </div>
              <div>
                <dt>{{ page.display('识别验证：') }}</dt>
                <dd>
                  <b class="green">{{ page.display('模拟验证通过') }}</b>
                </dd>
              </div>
            </dl>
          </div>
          <div class="note blue">
            <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" /><span>{{
              page.display('本次为演示验证结果，不代表已经完成真实无人机实地识别测试。')
            }}</span>
          </div>
        </section>
      </div>
      <div class="enabled-notices">
        <section class="modal-card blue-card">
          <h3>
            <img class="icon" src="/assets/ec7c66e3dfbf5190.svg" alt="" />{{
              page.display('启用后的可用范围')
            }}
          </h3>
          <p>
            {{ page.display('普通用户绑定站点STATION-003配送时，将NODE-007作为固定收货垫提交演示订单。') }}
          </p>
          <ul class="bullet-list">
            <li>{{ page.display('可以在普通用户端显示；') }}</li>
            <li>{{ page.display('可以接收演示订单选择；') }}</li>
            <li>{{ page.display('可以作为Mission配置中的目标节点；') }}</li>
            <li>{{ page.display('仍需调度运营人员确认订单；') }}</li>
            <li>{{ page.display('仍需起飞前安全检查；') }}</li>
            <li>{{ page.display('仍需识别正确AprilTag后才能进入投件流程。') }}</li>
          </ul>
        </section>
        <section class="modal-card orange-card">
          <h3>
            <img class="icon" src="/assets/9d7495a6b6b417c9.svg" alt="" />{{ page.display('安全规则') }}
          </h3>
          <b>{{ page.display('启用不代表自动执行配送') }}</b>
          <p>
            {{
              page.display(
                '节点启用后不会自动创建Mission、启动无人机或执行投件。所有配送任务仍需经过订单确认、设备分配、Mission创建和安全检查。',
              )
            }}
          </p>
          <ul class="lock-list">
            <li>
              <img class="icon" src="/assets/7f07d0433e46ea1f.svg" alt="" /><span>{{
                page.display('未识别正确AprilTag不得投件；')
              }}</span>
            </li>
            <li>
              <img class="icon" src="/assets/7f07d0433e46ea1f.svg" alt="" /><span>{{
                page.display('投件失败禁止自动重复释放；')
              }}</span>
            </li>
            <li>
              <img class="icon" src="/assets/7f07d0433e46ea1f.svg" alt="" /><span>{{
                page.display('节点停用后禁止创建新的关联订单；')
              }}</span>
            </li>
            <li>
              <img class="icon" src="/assets/7f07d0433e46ea1f.svg" alt="" /><span>{{
                page.display('所有检查和启用操作写入系统日志。')
              }}</span>
            </li>
          </ul>
        </section>
        <section class="modal-card gray-card">
          <h3>
            <img class="icon" src="/assets/2d3069eacdd7ec96.svg" alt="" />{{ page.display('本次变更') }}
          </h3>
          <dl class="changes-list">
            <div>
              <dt>{{ page.display('节点状态：') }}</dt>
              <dd>
                {{ page.display('待检查 → ') }}<b class="green">{{ page.display('已启用') }}</b>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('用户端展示：') }}</dt>
              <dd>
                {{ page.display('未展示 → ') }}<b class="green">{{ page.display('可以展示') }}</b>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('订单选择：') }}</dt>
              <dd>
                {{ page.display('不可选择 → ') }}<b class="green">{{ page.display('演示订单可选择') }}</b>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('Mission目标：') }}</dt>
              <dd>
                {{ page.display('不可使用 → ') }}<b class="green">{{ page.display('完成配置后可使用') }}</b>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('操作日志：') }}</dt>
              <dd class="green">{{ page.display('已记录') }}</dd>
            </div>
          </dl>
        </section>
      </div>
      <footer class="modal-footer">
        <div>
          <button
            type="button"
            class=""
            data-close-modal=""
            @click="page.act('关闭', undefined, '节点检查通过并已启用')"
            :aria-disabled="!page.isAvailable('关闭')"
            :title="page.actionTitle('关闭')"
          >
            {{ page.display('关闭') }}</button
          ><button
            type="button"
            class=""
            @click="page.act('查看节点详情', undefined, '节点检查通过并已启用')"
            :aria-disabled="!page.isAvailable('查看节点详情')"
            :title="page.actionTitle('查看节点详情')"
          >
            {{ page.display('查看节点详情') }}</button
          ><button
            type="button"
            class="primary"
            data-close-modal=""
            @click="page.act('返回节点列表', undefined, '节点检查通过并已启用')"
            :aria-disabled="!page.isAvailable('返回节点列表')"
            :title="page.actionTitle('返回节点列表')"
            :disabled="page.busy.value"
          >
            {{ page.display('返回节点列表') }}
          </button>
        </div>
        <button
          type="button"
          class="orange-link"
          @click="page.act('前往查看系统日志 ›', undefined, '节点检查通过并已启用')"
          :aria-disabled="!page.isAvailable('前往查看系统日志 ›')"
          :title="page.actionTitle('前往查看系统日志 ›')"
        >
          {{ page.display('前往查看系统日志 ›') }}
        </button>
      </footer>
    </section></PrototypeDialog
  >
</template>
