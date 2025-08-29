import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'
import { parseYYYYMMDD, startOfISOWeek } from '@/lib/week'

export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  const { searchParams } = new URL(request.url)
  const weekParam = searchParams.get('week_start')
  let weekStart = startOfISOWeek(new Date())
  if (weekParam) {
    const d = parseYYYYMMDD(weekParam)
    if (d) weekStart = d
  }
  const plan = await prisma.weeklyPlan.findUnique({ where: { userId_weekStart: { userId, weekStart } } })
  return NextResponse.json({ plan })
}
