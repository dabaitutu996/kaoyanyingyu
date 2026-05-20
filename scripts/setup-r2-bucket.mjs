import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })
dotenv.config()

const BUCKET_NAME = process.env.R2_BUCKET || 'exam-reader-uploads'
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
const apiToken = process.env.CLOUDFLARE_API_TOKEN

if (!accountId || !apiToken) {
  console.error('Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN')
  process.exit(1)
}

async function main() {
  const listResp = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets`,
    { headers: { Authorization: `Bearer ${apiToken}` } },
  )
  const listData = await listResp.json()
  if (!listData.success) {
    console.error('List buckets failed:', listData.errors)
    process.exit(1)
  }

  const exists = (listData.result?.buckets || []).some((bucket) => bucket.name === BUCKET_NAME)
  if (exists) {
    console.log(`✓ Bucket "${BUCKET_NAME}" already exists, skip create`)
    return
  }

  const createResp = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        Authorization: `Bearer ${apiToken}`,
      },
      body: JSON.stringify({ name: BUCKET_NAME, locationHint: 'apac' }),
    },
  )

  const createData = await createResp.json()
  if (!createData.success) {
    console.error('Create bucket failed:', createData.errors)
    process.exit(1)
  }

  console.log(`✓ Created R2 bucket: ${BUCKET_NAME}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
