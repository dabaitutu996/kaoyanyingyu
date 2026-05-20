import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { papers } from '@/db/schema'
import { enqueueParse } from '@/lib/job-queue'
import { getUploadQuota, recordUpload } from '@/lib/quota'
import { getSignedObjectUrl, objectKey, uploadBuffer } from '@/lib/r2'
import { getSessionUser } from '@/lib/session'

const MAX_SIZE = 30 * 1024 * 1024
const ALLOWED = new Map<string, string>([
  ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.docx'],
  ['application/msword', '.doc'],
  ['application/pdf', '.pdf'],
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['text/plain', '.txt'],
])

export async function POST(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const quota = await getUploadQuota(user.id)
  if (quota.used >= quota.limit) {
    return NextResponse.json(
      { error: 'quota_exceeded', used: quota.used, limit: quota.limit },
      { status: 403 },
    )
  }

  const form = await req.formData()
  const file = form.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'file_required' }, { status: 400 })
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'file_too_large' }, { status: 413 })
  }

  const ext = ALLOWED.get(file.type)
  if (!ext) {
    return NextResponse.json({ error: 'unsupported_type', type: file.type }, { status: 415 })
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    const key = objectKey(user.id, ext)
    await uploadBuffer(key, buffer, file.type)

    const paper = (
      await db
        .insert(papers)
        .values({
          ownerUserId: user.id,
          source: 'user_upload',
          title: file.name.replace(/\.[^.]+$/, ''),
          originalFileUrl: key,
          parseStatus: 'pending',
          isInteractive: true,
        })
        .returning()
    )[0]

    await recordUpload(user.id, paper.id)
    enqueueParse(paper.id)

    let downloadUrl: string | null = null
    try {
      downloadUrl = await getSignedObjectUrl(key)
    } catch {
      downloadUrl = null
    }

    return NextResponse.json({ paperId: paper.id, downloadUrl })
  } catch (error) {
    if (error instanceof Error && error.message === 'r2_credentials_not_configured') {
      return NextResponse.json({ error: '文件存储未配置' }, { status: 503 })
    }
    throw error
  }
}
