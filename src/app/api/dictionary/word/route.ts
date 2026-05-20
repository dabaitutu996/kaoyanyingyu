import { NextRequest, NextResponse } from 'next/server'
import { featureNotAvailableInV1 } from '@/lib/ai'

export async function GET(req: NextRequest) {
  const word = new URL(req.url).searchParams.get('word')
  return NextResponse.json({ word, ...featureNotAvailableInV1() }, { status: 503 })
}
