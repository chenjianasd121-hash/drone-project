import type { components } from '@/generated/api'
import { authenticatedClient, publicClient } from './http'

export const authenticationApi = {
  async registrationOptions() {
    const result = await publicClient().GET('/auth/registration-options')
    if (!result.data) throw new Error('注册配置加载失败')
    return result.data
  },
  async register(input: components['schemas']['RegistrationRequest']) {
    const result = await publicClient().POST('/auth/register', { body: input })
    if (!result.data) throw new Error('注册响应不完整，请尝试登录确认账号是否已创建')
    return result.data
  },
  async login(input: components['schemas']['LoginRequest']) {
    const result = await publicClient().POST('/auth/login', { body: input })
    if (!result.data) throw new Error('登录响应不完整')
    return result.data
  },
  async me(token?: string) {
    const result = await authenticatedClient(token).GET('/auth/me')
    if (!result.data) throw new Error('用户信息响应不完整')
    return result.data
  },
  async captcha(previousId?: string) {
    const result = await publicClient().GET('/auth/captcha', {
      params: { query: { previous_id: previousId } },
    })
    if (!result.data?.image_data_url.startsWith('data:image/png;base64,'))
      throw new Error('验证码图片加载失败')
    return result.data
  },
  async verifyPasswordReset(input: components['schemas']['PasswordResetVerifyRequest']) {
    const result = await publicClient().POST('/auth/password-reset/verify', { body: input })
    if (!result.data) throw new Error('身份验证响应不完整')
    return result.data
  },
  async resetPassword(input: components['schemas']['PasswordResetRequest']) {
    const result = await publicClient().POST('/auth/password-reset', { body: input })
    if (!result.data) throw new Error('密码重置响应不完整')
    return result.data
  },
}
