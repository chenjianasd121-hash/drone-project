<script setup lang="ts">
import { usePrototypePage } from '@/composables/usePrototypePage'
import PrototypeDialog from '@/components/PrototypeDialog.vue'
const page = usePrototypePage('station-created')
</script>
<template>
  <PrototypeDialog
    :open="true"
    :drawer="false"
    @close="page.closeDialog()"
    theme="893bd834db"
    body-class="dialog-page"
    outer-class="modal-layer"
    width="760"
    ><section
      class="prototype-dialog success-dialog"
      aria-labelledby="success-title"
      aria-describedby="success-description"
    >
      <button
        class="dialog-close appearance-only"
        type="button"
        aria-label="关闭"
        @click="page.act('关闭', undefined, '配送站创建成功')"
        :aria-disabled="!page.isAvailable('关闭')"
        :title="page.actionTitle('关闭')"
      >
        <img src="/assets/aaef6f23f44f188f.svg" class="" alt="" />
      </button>
      <div class="success-heading">
        <img src="/assets/b12c10ec9a40d632.svg" class="" alt="" /><span class="tag blue">{{
          page.display('演示站点')
        }}</span>
        <h2 id="success-title">{{ page.display('配送站创建成功') }}</h2>
        <p id="success-description">
          {{ page.display('站点基础信息已保存，当前需要继续配置收货节点与关联设备。') }}
        </p>
        <div>
          <span class="tag green">{{ page.display('创建成功') }}</span
          ><span class="tag amber">{{ page.display('待配置') }}</span>
        </div>
      </div>
      <div class="dialog-summary">
        <section class="dialog-box station-summary">
          <h3>{{ page.display('配送站信息摘要') }}</h3>
          <dl>
            <div>
              <dt>{{ page.display('站点编号') }}</dt>
              <dd>{{ page.display('STATION-003') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('站点名称') }}</dt>
              <dd>{{ page.display('乡村便民配送服务站') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('站点类型') }}</dt>
              <dd>{{ page.display('乡村综合服务站') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('站点属性') }}</dt>
              <dd>
                <span class="tag blue">{{ page.display('演示站点') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('所在区域') }}</dt>
              <dd>{{ page.display('福建省龙岩市永定区') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('详细地址') }}</dt>
              <dd>{{ page.display('某乡镇乡村综合服务中心') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('服务时间') }}</dt>
              <dd>{{ page.display('08:00—18:00') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('服务半径') }}</dt>
              <dd>{{ page.display('5km') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('最大包裹重量') }}</dt>
              <dd>{{ page.display('3kg') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('运营负责人') }}</dt>
              <dd>{{ page.display('李运营') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('站点状态') }}</dt>
              <dd>
                <span class="tag amber">{{ page.display('待配置') }}</span>
              </dd>
            </div>
            <div>
              <dt>{{ page.display('创建时间') }}</dt>
              <dd>{{ page.display('2026-09-06 11:06:28') }}</dd>
            </div>
            <div>
              <dt>{{ page.display('创建人') }}</dt>
              <dd>{{ page.display('系统管理员') }}</dd>
            </div>
          </dl>
        </section>
        <div class="location-and-steps">
          <section class="dialog-box location-summary">
            <h3>{{ page.display('地图位置摘要') }}</h3>
            <div class="location-content">
              <div class="location-map">
                <img
                  src="/assets/f15a3a6c3aac4c9b.png"
                  class="location-background"
                  alt="站点周边浅色道路地图"
                />
                <div class="radius-area">
                  <span>{{ page.display('5km') }}</span
                  ><img src="/assets/a5f95a08bf152f10.svg" class="" alt="" />
                </div>
                <span class="village-name zhang">{{ page.display('张家村') }}</span
                ><span class="village-name wang">{{ page.display('王家村') }}</span
                ><span class="village-name xia">{{ page.display('下洋村') }}</span
                ><span class="village-name gao">{{ page.display('高溪村') }}</span>
              </div>
              <div class="coordinates">
                <p>{{ page.display('纬度：24.724865') }}</p>
                <p>{{ page.display('经度：116.732418') }}</p>
                <strong
                  ><img src="/assets/34b255ca2e554cfd.svg" class="" alt="" />{{
                    page.display('地图位置已保存')
                  }}</strong
                >
                <p class="radius-note">
                  {{ page.display('服务范围用于业务展示与订单校验，不代表可以在区域内任意规划航线。') }}
                </p>
              </div>
            </div>
          </section>
          <section class="dialog-box readiness">
            <h3>{{ page.display('站点启用准备') }}</h3>
            <ol>
              <li class="done">
                <span class="step-symbol"><img src="/assets/34b255ca2e554cfd.svg" class="" alt="" /></span>
                <p>{{ page.display('站点信息登') }}<br />{{ page.display('记') }}</p>
                <strong>{{ page.display('已完成') }}</strong>
              </li>
              <li class="done">
                <span class="step-symbol"><img src="/assets/34b255ca2e554cfd.svg" class="" alt="" /></span>
                <p>{{ page.display('地理位置确') }}<br />{{ page.display('认') }}</p>
                <strong>{{ page.display('已完成') }}</strong>
              </li>
              <li class="pending">
                <span class="step-symbol">{{ page.display('3') }}</span>
                <p>{{ page.display('配置固定') }}<br />{{ page.display('收货节点') }}</p>
                <strong>{{ page.display('待完成') }}</strong>
              </li>
              <li class="">
                <span class="step-symbol">{{ page.display('4') }}</span>
                <p>{{ page.display('关联无人机') }}<br />{{ page.display('和 Agent') }}</p>
                <strong>{{ page.display('未开始') }}</strong>
              </li>
              <li class="">
                <span class="step-symbol">{{ page.display('5') }}</span>
                <p>{{ page.display('完成安全检查') }}<br />{{ page.display('并启用') }}</p>
                <strong>{{ page.display('未开始') }}</strong>
              </li>
            </ol>
            <p class="readiness-note">
              {{ page.display('完成全部配置后，配送站才能在普通用户端提供下单服务。') }}
            </p>
          </section>
        </div>
      </div>
      <section class="dialog-box linked-resources">
        <h3>{{ page.display('当前关联资源') }}</h3>
        <div>
          <article>
            <img src="/assets/a89993aaaa37de76.svg" class="" alt="" />
            <div>
              <p>{{ page.display('固定收货节点') }}</p>
              <strong>{{ page.display('0') }}</strong
              ><span class="tag amber">{{ page.display('待配置') }}</span>
            </div>
          </article>
          <article>
            <img src="/assets/a89993aaaa37de76.svg" class="" alt="" />
            <div>
              <p>{{ page.display('关联无人机') }}</p>
              <strong>{{ page.display('0') }}</strong
              ><span class="tag amber">{{ page.display('待配置') }}</span>
            </div>
          </article>
          <article>
            <img src="/assets/31909674508f0110.svg" class="" alt="" />
            <div>
              <p>{{ page.display('关联 Agent') }}</p>
              <strong>{{ page.display('0') }}</strong
              ><span class="tag amber">{{ page.display('待配置') }}</span>
            </div>
          </article>
          <article>
            <img src="/assets/7e48caaa4af12d8b.svg" class="" alt="" />
            <div>
              <p>{{ page.display('调度运营人员') }}</p>
              <strong>{{ page.display('1') }}</strong
              ><span class="tag green">{{ page.display('已分配') }}</span>
            </div>
          </article>
        </div>
      </section>
      <section class="dialog-note blue-note">
        <img src="/assets/b0b197d7d6dda2be.svg" class="" alt="" />
        <div>
          <h3>{{ page.display('演示站点说明') }}</h3>
          <p>
            {{
              page.display(
                'STATION-003用于展示平台多站点管理和扩展能力，不代表当前已经完成实地部署或正式投入运营。',
              )
            }}
          </p>
          <p>{{ page.display('当前 V0.1 实际演示站点为学校配送服务站。') }}</p>
        </div>
      </section>
      <section class="dialog-note orange-note">
        <img src="/assets/658939b05011bc8c.svg" class="" alt="" />
        <div>
          <h3>{{ page.display('站点尚未启用') }}</h3>
          <p>
            {{
              page.display(
                '在固定收货节点、设备资源和安全配置完成前，系统禁止普通用户选择该站点创建配送订单。',
              )
            }}
          </p>
          <p>
            <span class="tiny-warning">{{ page.display('!') }}</span
            >{{ page.display('创建配送站不会自动生成航线、Mission或无人机任务。') }}
          </p>
          <p>{{ page.display('本次操作已记录至系统日志。') }}</p>
        </div>
      </section>
      <div class="dialog-actions">
        <button
          type="button"
          class="button appearance-only"
          @click="page.act('关闭', undefined, '配送站创建成功')"
          :aria-disabled="!page.isAvailable('关闭')"
          :title="page.actionTitle('关闭')"
        >
          {{ page.display('关闭') }}</button
        ><button
          type="button"
          class="button appearance-only"
          @click="page.act('查看配送站详情', undefined, '配送站创建成功')"
          :aria-disabled="!page.isAvailable('查看配送站详情')"
          :title="page.actionTitle('查看配送站详情')"
        >
          {{ page.display('查看配送站详情') }}</button
        ><button
          type="button"
          class="button appearance-only primary"
          @click="page.act('新增收货节点', undefined, '配送站创建成功')"
          :aria-disabled="!page.isAvailable('新增收货节点')"
          :title="page.actionTitle('新增收货节点')"
          :disabled="page.busy.value"
        >
          {{ page.display('新增收货节点') }}
        </button>
      </div>
      <button
        type="button"
        class="button appearance-only continue-create"
        @click="page.act('继续创建配送站', undefined, '配送站创建成功')"
        :aria-disabled="!page.isAvailable('继续创建配送站')"
        :title="page.actionTitle('继续创建配送站')"
      >
        {{ page.display('继续创建配送站') }}
      </button>
    </section></PrototypeDialog
  >
</template>
