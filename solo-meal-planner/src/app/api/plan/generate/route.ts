import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'
import { selectWeeklyPlan } from '@/lib/recommendation'
import { computeShoppingDiff } from '@/lib/shopping'
import { startOfISOWeek } from '@/lib/week'

export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  const now = new Date()
  const weekStart = startOfISOWeek(now)

  const [pantry, prefs, recipes] = await Promise.all([
    prisma.userPantry.findMany({ where: { userId } }),
    prisma.userPreference.findUnique({ where: { userId } }),
    prisma.recipe.findMany({
      where: { isActive: true },
      include: { ingredients: { include: { ingredient: true } } },
      take: 200,
    }),
  ])

  const selected = selectWeeklyPlan(recipes, pantry, prefs, 7)
  const planItems = selected.map((r, idx) => ({ day: idx + 1, recipeId: r.id }))
  const shopping = computeShoppingDiff(selected, pantry)

  const [plan, shoppingList] = await Promise.all([
    prisma.weeklyPlan.upsert({
      where: { userId_weekStart: { userId, weekStart } },
      update: { plan: planItems },
      create: { userId, weekStart, plan: planItems },
    }),
    prisma.shoppingList.upsert({
      where: { userId_weekStart: { userId, weekStart } },
      update: { items: shopping },
      create: { userId, weekStart, items: shopping },
    }),
  ])

  return NextResponse.json({ ok: true, plan, shoppingList })
}
