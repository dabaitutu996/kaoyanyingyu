import { NextResponse } from 'next/server'
import { featureNotAvailableInV1 } from '@/lib/ai'

export async function POST() {
  return NextResponse.json(featureNotAvailableInV1(), { status: 503 })
}
