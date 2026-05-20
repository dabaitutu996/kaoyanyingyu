import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json({ ok: false, skipped: 'v1_ui_shell' }, { status: 503 })
}
