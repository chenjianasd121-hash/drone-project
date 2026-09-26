<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('node-created')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="15a4c80c2f"
    body-class=""
    outer-class="modal-layer create-layer"
    width="760"
    ><section class="prototype-dialog dialog create-dialog" aria-labelledby="modal-title">
      <button
        type="button"
        class="close-button icon-button"
        data-close-modal=""
        aria-label="关闭节点创建成功弹窗"
        @click="page.act('关闭节点创建成功弹窗', undefined, '收货节点创建成功')"
        :aria-disabled="!page.isAvailable('关闭节点创建成功弹窗')"
        :title="page.actionTitle('关闭节点创建成功弹窗')"
      >
        <img class="icon" src="/assets/2d4b60e563c3587c.svg" alt="" />
      </button>
      <header class="success-header">
        <img class="icon success-icon" src="/assets/b791cb131c641f44.svg" alt="" />
        <div>
          <span class="tag blue">{{ page.display('演示节点') }}</span>
        </div>
        <h2 id="modal-title">{{ page.display('收货节点创建成功') }}</h2>
        <p>{{ page.display('节点基础信息与AprilTag配置已保存，当前等待现场安全检查。') }}</p>
        <div class="pill-tags">
          <span class="tag green">{{ page.display('创建成功') }}</span
          ><span class="tag amber">{{ page.display('待检查') }}</span>
        </div>
      </header>
      <div class="created-details">
        <section class="modal-card created-meta">
          <h3>{{ page.display('节点信息摘要') }}</h3>
          <dl class="kv">
            <div>
              <dt>{{ page.display('节点编号') }}</dt>
              <dd>{{ page.display('NODE-007') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('节点名称') }}</dt>
              <dd>{{ page.display('乡村服务中心智能收货垫') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('所属配送站') }}</dt>
              <dd>{{ page.display('STATION-003 | 乡村便民配送服务站') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('节点类型') }}</dt>
              <dd>{{ page.display('智能收货垫') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('节点属性') }}</dt>
              <dd>{{ page.display('演示节点') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('节点地址') }}</dt>
              <dd>{{ page.display('乡村便民配送服务站东侧安全区域') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('纬度') }}</dt>
              <dd>{{ page.display('24.726018  经度  116.734265') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('最大包裹重量') }}</dt>
              <dd>
                {{ page.display('3kg   服务状态 ')
                }}<span class="tag amber">{{ page.display('待检查') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('创建时间') }}</dt>
              <dd>{{ page.display('2026-09-06 11:18:36 创建人 系统管理员') }}</dd>
            </div>
          </dl>
        </section>
        <section class="modal-card created-tag">
          <h3>{{ page.display('AprilTag视觉标识') }}</h3>
          <div class="tag-detail">
            <img class="icon tag-image" src="/assets/5e02c5319eca090b.svg" alt="AprilTag标识预览" />
            <dl class="kv">
              <div>
                <dt>{{ page.display('Tag ID') }}</dt>
                <dd>{{ page.display('TAG-NODE-007') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('标签类型') }}</dt>
                <dd>{{ page.display('AprilTag 36h11') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('Tag尺寸') }}</dt>
                <dd>{{ page.display('40cm') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('安装方式') }}</dt>
                <dd>{{ page.display('水平固定') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('配置状态') }}</dt>
                <dd>
                  <b class="green">{{ page.display('已配置') }}</b>
                </dd>
              </div>
            </dl>
          </div>
          <button
            type="button"
            class=""
            data-download-tag="tag-create"
            @click="page.act('下载标识文件', undefined, 'AprilTag视觉标识')"
            :aria-disabled="!page.isAvailable('下载标识文件')"
            :title="page.actionTitle('下载标识文件')"
          >
            {{ page.display('下载标识文件') }}
          </button>
          <p>{{ page.display('标识文件下载后勿剪裁图样打印，安装并完成现场验证。') }}</p>
        </section>
        <section class="modal-card created-zone">
          <h3>{{ page.display('受控投放区域摘要') }}</h3>
          <div class="created-zone-content">
            <div class="zone-view">
              <div class="zone-art">
                <span class="dimension horizontal">{{ page.display('600mm') }}</span>
                <div class="safety-boundary">
                  <div class="drop-boundary">
                    <img
                      class="icon zone-tag"
                      src="/assets/5e02c5319eca090b.svg"
                      alt="AprilTag投放区域示意"
                    />
                  </div>
                </div>
                <span class="dimension vertical">{{ page.display('450mm') }}</span>
              </div>
            </div>
            <dl class="kv">
              <div>
                <dt>{{ page.display('区域形状') }}</dt>
                <dd>{{ page.display('矩形') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('区域尺寸') }}</dt>
                <dd>{{ page.display('600mm×450mm') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('安全缓冲距离') }}</dt>
                <dd>{{ page.display('1.5m') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('允许包裹重量') }}</dt>
                <dd>{{ page.display('不超过3kg') }}</dd>
              </div>
              <div>
                <dt>{{ page.display('配置状态') }}</dt>
                <dd>
                  <span class="tag green">{{ page.display('配置已保存') }}</span>
                </dd>
              </div>
            </dl>
          </div>
        </section>
        <section class="modal-card readiness">
          <h3>{{ page.display('节点启用准备') }}</h3>
          <ol>
            <li>
              <span>{{ page.display('1. 节点信息创建') }}</span
              ><span class="state green"
                >{{ page.display('已完成') }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
              /></span>
            </li>
            <li>
              <span>{{ page.display('2. 地理位置配置') }}</span
              ><span class="state green"
                >{{ page.display('已完成') }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
              /></span>
            </li>
            <li>
              <span>{{ page.display('3. AprilTag与投放区域配置') }}</span
              ><span class="state green"
                >{{ page.display('已完成') }}<img class="icon" src="/assets/88a0e4f373847a13.svg" alt=""
              /></span>
            </li>
            <li>
              <span>{{ page.display('4. 现场安全与视觉检查') }}</span
              ><span class="state amber"
                >{{ page.display('待完成') }}<img class="icon" src="/assets/0d72863355cb842a.svg" alt=""
              /></span>
            </li>
            <li>
              <span>{{ page.display('5. 管理员确认启用') }}</span
              ><span class="state gray"
                >{{ page.display('未开始') }}<img class="icon" src="/assets/e1a1010dbaa8a9ca.svg" alt=""
              /></span>
            </li>
          </ol>
          <p class="blue">{{ page.display('完成现场检查后，节点才可供普通用户选择和用于配送Mission。') }}</p>
        </section>
      </div>
      <div class="created-notices">
        <section class="modal-card blue-card pending-list">
          <h3>{{ page.display('待完成现场检查') }}</h3>
          <ul>
            <li>
              <span>{{ page.display('• 确认地理坐标与现场位置一致；') }}</span
              ><span class="tag amber">{{ page.display('待验证') }}</span>
            </li>
            <li>
              <span>{{ page.display('• 确认AprilTag清晰、牢固且无遮挡；') }}</span
              ><span class="tag amber">{{ page.display('待验证') }}</span>
            </li>
            <li>
              <span>{{ page.display('• 验证机载视觉能够识别正确Tag ID；') }}</span
              ><span class="tag amber">{{ page.display('待验证') }}</span>
            </li>
            <li>
              <span>{{ page.display('• 确认投放区域无人员和障碍物；') }}</span
              ><span class="tag amber">{{ page.display('待验证') }}</span>
            </li>
            <li>
              <span>{{ page.display('• 验证通信和画面质量；') }}</span
              ><span class="tag amber">{{ page.display('待验证') }}</span>
            </li>
            <li>
              <span>{{ page.display('• 确认现场具备必要的安全隔离条件。') }}</span
              ><span class="tag amber">{{ page.display('待验证') }}</span>
            </li>
          </ul>
        </section>
        <div>
          <section class="modal-card blue-card demo-note">
            <h3>{{ page.display('演示节点说明') }}</h3>
            <p>
              {{
                page.display(
                  'NODE-007用于展示平台多站点、多节点管理和AprilTag配置能力，不代表已经完成实地部署或真实配送测试。',
                )
              }}
            </p>
            <p>{{ page.display('当前V0.1实地演示节点为NODE-001、NODE-002和NODE-003。') }}</p>
          </section>
          <section class="modal-card orange-card not-enabled">
            <h3>
              <img class="icon" src="/assets/9d7495a6b6b417c9.svg" alt="" />{{ page.display('节点尚未启用') }}
            </h3>
            <p>
              {{
                page.display(
                  '在现场安全检查和视觉识别验证完成前，系统禁止普通用户选择该节点下单，也禁止Mission进入该节点的投件流程。',
                )
              }}
            </p>
            <ul class="bullet-list">
              <li>{{ page.display('节点创建不会自动起飞或投放，Mission需另行命令。') }}</li>
              <li>{{ page.display('本次操作已记录至系统日志。') }}</li>
            </ul>
          </section>
        </div>
      </div>
      <footer class="modal-footer">
        <div>
          <button
            type="button"
            class=""
            data-close-modal=""
            @click="page.act('关闭', undefined, '收货节点创建成功')"
            :aria-disabled="!page.isAvailable('关闭')"
            :title="page.actionTitle('关闭')"
          >
            {{ page.display('关闭') }}</button
          ><button
            type="button"
            class=""
            @click="page.act('查看节点详情', undefined, '收货节点创建成功')"
            :aria-disabled="!page.isAvailable('查看节点详情')"
            :title="page.actionTitle('查看节点详情')"
          >
            {{ page.display('查看节点详情') }}</button
          ><button
            type="button"
            class="primary"
            @click="page.act('前往现场检查', undefined, '收货节点创建成功')"
            :aria-disabled="!page.isAvailable('前往现场检查')"
            :title="page.actionTitle('前往现场检查')"
            :disabled="page.busy.value"
          >
            {{ page.display('前往现场检查') }}
          </button>
        </div>
        <button
          type="button"
          class="orange-link"
          @click="page.act('继续新增收货节点', undefined, '收货节点创建成功')"
          :aria-disabled="!page.isAvailable('继续新增收货节点')"
          :title="page.actionTitle('继续新增收货节点')"
        >
          {{ page.display('继续新增收货节点') }}
        </button>
      </footer>
    </section></PrototypeDialog
  >
</template>
