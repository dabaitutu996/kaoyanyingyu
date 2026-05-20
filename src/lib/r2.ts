import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

let client: S3Client | null = null

function getAccountId() {
  return process.env.R2_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID
}

function getClient() {
  if (client) return client

  const accountId = getAccountId()
  const accessKeyId = process.env.R2_ACCESS_KEY_ID
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error('r2_credentials_not_configured')
  }

  client = new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  })

  return client
}

function getBucket() {
  return process.env.R2_BUCKET || 'exam-reader-uploads'
}

export function objectKey(userId: string, ext: string) {
  const ts = Date.now()
  const rand = Math.random().toString(36).slice(2, 8)
  return `papers/${userId}/${ts}-${rand}${ext}`
}

export async function uploadBuffer(key: string, buffer: Buffer, contentType: string) {
  await getClient().send(
    new PutObjectCommand({
      Bucket: getBucket(),
      Key: key,
      Body: buffer,
      ContentType: contentType,
    }),
  )
}

export async function getSignedObjectUrl(key: string) {
  return getSignedUrl(
    getClient(),
    new GetObjectCommand({
      Bucket: getBucket(),
      Key: key,
    }),
    { expiresIn: 24 * 60 * 60 },
  )
}

export async function downloadToBuffer(key: string) {
  const response = await getClient().send(
    new GetObjectCommand({
      Bucket: getBucket(),
      Key: key,
    }),
  )

  const body = response.Body
  if (!body) return Buffer.from([])

  if ('transformToByteArray' in body && typeof body.transformToByteArray === 'function') {
    const bytes = await body.transformToByteArray()
    return Buffer.from(bytes)
  }

  const chunks: Buffer[] = []
  for await (const chunk of body as AsyncIterable<Buffer | Uint8Array | string>) {
    if (typeof chunk === 'string') chunks.push(Buffer.from(chunk))
    else chunks.push(Buffer.from(chunk))
  }

  return Buffer.concat(chunks)
}

export async function deleteObject(key: string) {
  await getClient().send(
    new DeleteObjectCommand({
      Bucket: getBucket(),
      Key: key,
    }),
  )
}
