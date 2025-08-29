import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  const prefs = await prisma.userPreference.findUnique({ where: { userId } })
  return NextResponse.json({ preferences: prefs })
}

export async function PUT(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  const body = await request.json()
  const prefs = await prisma.userPreference.upsert({
    where: { userId },
    update: body,
    create: { userId, ...body },
  })
  return NextResponse.json({ preferences: prefs })
}
