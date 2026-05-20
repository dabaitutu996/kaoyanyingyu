import { NextResponse } from 'next/server'
import { desc, eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { papers } from '@/db/schema'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ papers: [] }, { status: 401 })
  }

  const rows = await db
    .select()
    .from(papers)
    .where(eq(papers.ownerUserId, user.id))
    .orderBy(desc(papers.createdAt))

  return NextResponse.json({ papers: rows })
}
