import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get('query') || undefined
  const cuisine = searchParams.get('cuisine') || undefined
  const timeLte = searchParams.get('time_lte')
  const cookTimeMax = timeLte ? Number(timeLte) : undefined

  const recipes = await prisma.recipe.findMany({
    where: {
      isActive: true,
      title: query ? { contains: query } : undefined,
      cuisine: cuisine ? { equals: cuisine } : undefined,
      cookTimeMin: cookTimeMax != null ? { lte: cookTimeMax } : undefined,
    },
    include: { ingredients: { include: { ingredient: true } } },
    take: 50,
  })
  return NextResponse.json({ recipes })
}
