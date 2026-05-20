import { NextResponse } from 'next/server'
import { getMembership } from '@/lib/membership'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ tier: 'free', isMember: false, expiresAt: null }, { status: 401 })
  }

  return NextResponse.json(await getMembership(user.id))
}
