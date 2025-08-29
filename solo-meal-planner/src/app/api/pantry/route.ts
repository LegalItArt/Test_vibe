import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  const items = await prisma.userPantry.findMany({ where: { userId }, include: { ingredient: true } as any })
  return NextResponse.json({ items })
}

export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  const body = await request.json()
  const { ingredientId, quantity, unit, expiresAt } = body
  const item = await prisma.userPantry.create({
    data: {
      userId,
      ingredientId: Number(ingredientId),
      quantity,
      unit,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    },
  })
  return NextResponse.json({ item })
}
