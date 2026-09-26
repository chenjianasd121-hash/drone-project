<script setup lang="ts">
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
useFidelityPage('about')
</script>
<template>
  <div class="fidelity-page fidelity-about" data-fidelity="about">
    <WorkspaceHeader role="USER" />

    <main>
      <section class="hero" aria-labelledby="page-title">
        <div class="hero-scene" aria-hidden="true">
          <img
            class="hero-original"
            src="/delivery-assets/about/hero-original.png"
            alt=""
            width="1672"
            height="941"
            fetchpriority="high"
          />
          <img
            class="hero-reference"
            src="/delivery-assets/about/hero-reference-right.png"
            alt=""
            width="800"
            height="296"
          />
        </div>
        <div class="hero-copy">
          <h1 id="page-title">让科技<span>缩短</span>乡村取件的距离</h1>
          <p class="hero-description">云翼乡递是面向乡村末端物流的无人机智能配送比赛原型。</p>
          <div class="benefits">
            <div class="benefit">
              <img src="/delivery-assets/about/benefit-pin.svg" alt="" width="32" height="40" />
              <div>
                <h2>更近</h2>
                <p>缩短取件距离</p>
              </div>
            </div>
            <div class="benefit">
              <img src="/delivery-assets/about/benefit-shield.svg" alt="" width="32" height="40" />
              <div>
                <h2>更稳</h2>
                <p>安全可靠送达</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="about-content">
        <section class="content-row problems-row" aria-labelledby="problems-title">
          <h2 class="section-title" id="problems-title">我们解决什么问题</h2>
          <div class="problems">
            <article class="problem-card distance-card">
              <img
                class="problem-photo"
                src="/delivery-assets/about/problem-distance.png"
                alt="山间曲折的乡村公路"
                width="1575"
                height="999"
              />
              <div class="problem-copy">
                <span class="problem-badge"
                  ><img src="/delivery-assets/about/problem-pin.svg" alt="" width="28" height="28"
                /></span>
                <h3>偏远地区取件距离远</h3>
                <p>农村地形复杂，快递点分布稀疏，<br />取件往返耗时耗力。</p>
              </div>
            </article>
            <article class="problem-card elderly-card">
              <img
                class="problem-photo"
                src="/delivery-assets/about/problem-elderly.png"
                alt="乡村中的两位老人拿着包裹"
                width="1575"
                height="999"
              />
              <div class="problem-copy">
                <span class="problem-badge"
                  ><img src="/delivery-assets/about/problem-person.svg" alt="" width="28" height="28"
                /></span>
                <h3>老人等群体取件不便</h3>
                <p>老人、留守人群出行不便，<br />取件难、取件慢。</p>
              </div>
            </article>
            <article class="problem-card node-card">
              <img
                class="problem-photo"
                src="/delivery-assets/about/problem-node.png"
                alt="无人机连接山村中的固定配送节点"
                width="1575"
                height="999"
              />
              <div class="problem-copy">
                <span class="problem-badge"
                  ><img src="/delivery-assets/about/problem-cube.svg" alt="" width="28" height="28"
                /></span>
                <h3>固定节点末端配送<br />效率不足</h3>
                <p>传统配送方式成本高、时效慢，<br />难以满足高频次、小批量需求。</p>
              </div>
            </article>
          </div>
        </section>

        <section class="content-row process-row" aria-labelledby="process-title">
          <h2 class="section-title" id="process-title">智慧配送如何运作</h2>
          <ol class="process-list">
            <li class="process-step">
              <span class="step-number" aria-hidden="true">1</span
              ><img
                class="step-art"
                src="/delivery-assets/about/step-order.svg"
                alt="手机下单示意"
                width="112"
                height="82"
              />
              <h3>用户下单</h3>
              <p>用户在线下单，选择<br />收货地点与时间。</p>
            </li>
            <li class="process-step">
              <span class="step-number" aria-hidden="true">2</span
              ><img
                class="step-art"
                src="/delivery-assets/about/step-operator.svg"
                alt="佩戴耳麦的运营人员核验订单"
                width="112"
                height="82"
              />
              <h3>运营确认</h3>
              <p>运营人员核验订单，<br />安排无人机配送任务。</p>
            </li>
            <li class="process-step">
              <span class="step-number" aria-hidden="true">3</span
              ><img
                class="step-art"
                src="/delivery-assets/about/step-takeoff.svg"
                alt="无人机离开起降平台"
                width="112"
                height="82"
              />
              <h3>无人机起飞</h3>
              <p>无人机从服务站点起飞，<br />前往目标区域。</p>
            </li>
            <li class="process-step">
              <span class="step-number" aria-hidden="true">4</span
              ><img
                class="step-art"
                src="/delivery-assets/about/step-align.svg"
                alt="无人机通过视觉扫描对准节点"
                width="112"
                height="82"
              />
              <h3>视觉对准</h3>
              <p>无人机识别接收节点，<br />精准定位对准。</p>
            </li>
            <li class="process-step">
              <span class="step-number" aria-hidden="true">5</span
              ><img
                class="step-art"
                src="/delivery-assets/about/step-deliver.svg"
                alt="无人机将包裹投递到接收平台"
                width="112"
                height="82"
              />
              <h3>一次安全投件</h3>
              <p>完成投件并确认到位，<br />确保包裹安全投递。</p>
            </li>
            <li class="process-step">
              <span class="step-number" aria-hidden="true">6</span
              ><img
                class="step-art"
                src="/delivery-assets/about/step-return.svg"
                alt="无人机返回配送站点"
                width="112"
                height="82"
              />
              <h3>返航完成</h3>
              <p>无人机返回配送站点，<br />完成本次配送任务。</p>
            </li>
          </ol>
        </section>

        <section class="content-row safety-row" aria-labelledby="safety-title">
          <h2 class="section-title" id="safety-title">安全与技术保障</h2>
          <div class="guarantees">
            <article class="guarantee">
              <img src="/delivery-assets/about/guarantee-operator.svg" alt="" width="50" height="58" />
              <div>
                <h3>人工运营确认</h3>
                <p>每单由运营人员审核与监控，<br />保障配送合规与可控。</p>
              </div>
            </article>
            <article class="guarantee">
              <img src="/delivery-assets/about/guarantee-sync.svg" alt="" width="55" height="58" />
              <div>
                <h3>实时状态同步</h3>
                <p>全链路状态实时同步，<br />随时掌握配送进度。</p>
              </div>
            </article>
            <article class="guarantee">
              <img src="/delivery-assets/about/guarantee-apriltag.svg" alt="" width="50" height="58" />
              <div>
                <h3>AprilTag 精准识别</h3>
                <p>采用 AprilTag 视觉识别，<br />实现厘米级对准与投件。</p>
              </div>
            </article>
            <article class="guarantee">
              <img src="/delivery-assets/about/guarantee-takeover.svg" alt="" width="50" height="58" />
              <div>
                <h3>人工接管与异常中止</h3>
                <p>异常情况可人工接管或中止任务，<br />确保飞行与投递安全。</p>
              </div>
            </article>
          </div>
        </section>
        <footer class="page-footer">
          <span class="footer-ornament" aria-hidden="true"></span>
          <p>云翼乡递，让包裹<span>飞进</span>每一座乡村</p>
          <span class="footer-ornament" aria-hidden="true"></span>
        </footer>
      </div>
    </main>
  </div>
</template>
<style scoped src="./about.css"></style>
