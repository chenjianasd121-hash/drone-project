<script setup lang="ts">
import { computed } from 'vue'
const open = defineModel<boolean>({ required: true })
const props = defineProps<{ document: 'terms' | 'privacy' }>()
const documents = {
  terms: {
    title: '用户服务协议',
    sections: [
      [
        '适用范围',
        '欢迎使用云翼乡递。本协议适用于账号注册、站点查询及平台提供的配送相关服务。当前版本用于测试和试用；真实运输服务的范围、费用、时效与责任，以运营方正式公布的规则及适用法律为准。',
      ],
      [
        '账号与身份',
        '请使用本人有权使用的手机号，填写真实、准确的姓名或称呼。妥善保管密码，不出租、出借账号，也不冒用他人身份。发现账号异常时，应及时联系系统管理员。',
      ],
      [
        '配送与安全',
        '请保证收件信息和包裹说明准确，不寄递法律禁止或超出平台承载能力的物品。配送可能因天气、空域、设备或网络情况暂停，请遵守站点安全提示，不擅自进入无人机起降区域。',
      ],
      [
        '运营授权',
        '运营账号仅供获得授权的人员使用。邀请码不代表可以超出授权范围操作设备、查看他人信息或执行危险指令。不得转让或公开传播正式邀请码，重要操作应遵循运营流程并接受审计。',
      ],
      [
        '服务变更与中断',
        '平台可能进行维护、功能调整或安全处置。发生故障或不可抗力时，运营方应按适用规则提供必要说明和协助。测试数据及模拟结果不构成实际配送完成的证明。',
      ],
      [
        '协议与账号处理',
        '平台更新重要条款时应提示用户。您可以停止使用服务并联系系统管理员咨询账号停用、资料更正等事项。争议应先协商解决，未尽事项依适用法律处理。本测试文本需由运营方在正式上线前审核确认。',
      ],
    ],
  },
  privacy: {
    title: '隐私说明',
    sections: [
      [
        '收集的信息',
        '注册时处理手机号、姓名或称呼、账号角色及密码。普通用户可选择常用收货节点；运营人员需要提供所属站点和授权信息。我们记录您同意协议的版本与时间，以及必要的账号安全和操作日志。',
      ],
      [
        '使用目的',
        '上述信息用于创建和识别账号、验证访问权限、关联服务站点及节点、维护账号安全和追溯异常操作。配送所需的收件信息等，应在相应业务环节按实际需要提供。',
      ],
      [
        '安全保护',
        '密码经过单向哈希处理后保存，不以明文作为账号密码存储。访问令牌用于会话认证，请勿向他人泄露。平台通过访问控制等措施保护信息，但任何网络系统都无法承诺绝对安全。',
      ],
      [
        '测试验证码',
        '当前本地测试环境使用模拟短信验证码，不实际发送短信，也不能据此证明手机号的真实所有权。正式上线前应接入真实验证服务，并重新确认相关安全和隐私措施。',
      ],
      [
        '共享与保存',
        '账号信息不应被用于与服务无关的公开展示或交易。仅在提供服务、满足法定义务或处理安全问题所必需的范围内使用或提供信息。保存期限由业务必要性和适用法律确定，不承诺永久保存测试数据。',
      ],
      [
        '您的选择与权利',
        '您可以不填写选填资料。需要查询、更正、删除个人信息或停止使用账号时，请联系系统管理员；法律要求保留的信息及必要审计记录按适用规定处理。本说明为当前测试版本，正式运营时应公布明确的运营主体和联系方式。',
      ],
    ],
  },
}
const current = computed(() => documents[props.document])
</script>
<template>
  <el-dialog
    v-model="open"
    :title="current.title"
    width="min(680px, calc(100vw - 32px))"
    align-center
    append-to-body
    class="registration-agreement-dialog"
  >
    <div class="registration-agreement-content">
      <p class="agreement-version">版本：2026-09-09-v1</p>
      <section v-for="([heading, text], index) in current.sections" :key="heading">
        <h3>{{ index + 1 }}. {{ heading }}</h3>
        <p>{{ text }}</p>
      </section>
    </div>
    <template #footer><el-button type="primary" @click="open = false">关闭</el-button></template>
  </el-dialog>
</template>
<style>
.registration-agreement-dialog {
  --el-color-primary: #ff4810;
  --el-color-primary-light-3: #ff8058;
  border-radius: 8px;
  max-width: calc(100vw - 32px);
}
.registration-agreement-content {
  max-height: min(58vh, 480px);
  overflow-y: auto;
  padding-right: 12px;
  color: #454b54;
  font:
    14px/1.9 'Microsoft YaHei',
    sans-serif;
}
.registration-agreement-content h3 {
  margin: 18px 0 6px;
  font-size: 15px;
  color: #1d2733;
}
.registration-agreement-content p {
  margin: 0;
  overflow-wrap: anywhere;
}
.registration-agreement-content .agreement-version {
  color: #7a8089;
  font-size: 12px;
}
</style>
