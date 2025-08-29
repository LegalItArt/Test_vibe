import { NextRequest, NextResponse } from 'next/server'

// Stub for MVP wiring; integrate OpenAI later.
export async function POST(request: NextRequest) {
  const { question } = await request.json()
  const answer = `질문을 받았습니다: ${question}. AI 통합은 이후 단계에서 활성화됩니다.`
  return NextResponse.json({ answer })
}
