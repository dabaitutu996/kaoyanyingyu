import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 })
  }

  return NextResponse.json({
    user: {
      id: user.id,
      phone: user.phone,
      nickname: user.nickname,
      targetExam: user.targetExam,
      targetYear: user.targetYear,
    },
  })
}
