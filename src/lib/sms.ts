import Dysmsapi, * as $Dysmsapi from '@alicloud/dysmsapi20170525'
import * as $OpenApi from '@alicloud/openapi-client'

let client: Dysmsapi | null = null

function getClient(): Dysmsapi {
  if (client) return client
  if (!process.env.ALIYUN_SMS_ACCESS_KEY_ID || !process.env.ALIYUN_SMS_ACCESS_KEY_SECRET) {
    throw new Error('Aliyun SMS credentials missing')
  }
  const config = new $OpenApi.Config({
    accessKeyId: process.env.ALIYUN_SMS_ACCESS_KEY_ID,
    accessKeySecret: process.env.ALIYUN_SMS_ACCESS_KEY_SECRET,
    endpoint: 'dysmsapi.aliyuncs.com',
  })
  client = new Dysmsapi(config)
  return client
}

export function generateCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export async function sendSmsCode(phone: string, code: string): Promise<void> {
  if (
    !process.env.ALIYUN_SMS_ACCESS_KEY_ID ||
    !process.env.ALIYUN_SMS_ACCESS_KEY_SECRET ||
    !process.env.ALIYUN_SMS_SIGN_NAME ||
    !process.env.ALIYUN_SMS_TEMPLATE_CODE
  ) {
    // V1 dev: 真实短信待 SMS 凭证配置后启用
    console.log(`[DEV SMS] phone=${phone} code=${code}`)
    return
  }

  const req = new $Dysmsapi.SendSmsRequest({
    phoneNumbers: phone,
    signName: process.env.ALIYUN_SMS_SIGN_NAME!,
    templateCode: process.env.ALIYUN_SMS_TEMPLATE_CODE!,
    templateParam: JSON.stringify({ code }),
  })
  const resp = await getClient().sendSms(req)
  if (resp.body?.code !== 'OK') {
    throw new Error(`SMS failed: ${resp.body?.message ?? 'unknown'}`)
  }
}
