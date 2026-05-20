import { and, eq } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { wordbookEntries } from '@/db/schema'
import { isDevFastMode } from '@/lib/dev-fast'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ entries: [] }, { status: 401 })

  if (isDevFastMode()) {
    return NextResponse.json({ entries: [] })
  }

  const entries = await db.select().from(wordbookEntries).where(eq(wordbookEntries.userId, user.id))
  return NextResponse.json({ entries })
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  if (isDevFastMode()) {
    const body = (await req.json().catch(() => ({}))) as { word?: string }
    return NextResponse.json({ entry: body.word ? { word: body.word } : null, ok: true })
  }

  const body = (await req.json().catch(() => ({}))) as {
    word?: string
    note?: string
    sourceContext?: string
  }

  if (!body.word) return NextResponse.json({ error: 'word_required' }, { status: 400 })

  const row = (
    await db
      .insert(wordbookEntries)
      .values({
        userId: user.id,
        word: body.word.toLowerCase(),
        note: body.note || null,
        sourceContext: body.sourceContext || null,
      })
      .onConflictDoNothing()
      .returning()
  )[0]

  return NextResponse.json({ entry: row || null, ok: true })
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  if (isDevFastMode()) {
    return NextResponse.json({ ok: true })
  }

  const word = new URL(req.url).searchParams.get('word')
  if (!word) return NextResponse.json({ error: 'word_required' }, { status: 400 })

  await db
    .delete(wordbookEntries)
    .where(and(eq(wordbookEntries.userId, user.id), eq(wordbookEntries.word, word)))

  return NextResponse.json({ ok: true })
}
