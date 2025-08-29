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
  const list = await prisma.shoppingList.findUnique({ where: { userId_weekStart: { userId, weekStart } } })
  return NextResponse.json({ shopping: list })
}

export async function PATCH(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  const { week_start, items } = await request.json()
  const parsed = week_start ? parseYYYYMMDD(week_start) : startOfISOWeek(new Date())
  const weekStart = parsed ?? startOfISOWeek(new Date())
  const list = await prisma.shoppingList.upsert({
    where: { userId_weekStart: { userId, weekStart } },
    update: { items },
    create: { userId, weekStart, items },
  })
  return NextResponse.json({ shopping: list })
}
