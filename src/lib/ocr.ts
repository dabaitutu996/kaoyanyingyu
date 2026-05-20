export async function ocrImage(buffer: Buffer) {
  const apiKey = process.env.BAIDU_OCR_API_KEY
  const secretKey = process.env.BAIDU_OCR_SECRET_KEY

  if (!apiKey || !secretKey) {
    throw new Error('ocr_credentials_not_configured')
  }

  const tokenResp = await fetch(
    `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${apiKey}&client_secret=${secretKey}`,
    { method: 'POST' },
  )
  const tokenData = (await tokenResp.json()) as { access_token?: string }
  if (!tokenData.access_token) {
    throw new Error('ocr_token_failed')
  }

  const form = new URLSearchParams()
  form.set('image', buffer.toString('base64'))

  const ocrResp = await fetch(
    `https://aip.baidubce.com/rest/2.0/ocr/v1/general_basic?access_token=${tokenData.access_token}`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: form,
    },
  )

  const ocrData = (await ocrResp.json()) as {
    words_result?: Array<{ words?: string }>
  }

  return (ocrData.words_result || []).map((item) => item.words || '').join('\n')
}
