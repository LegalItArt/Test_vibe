import { Decimal } from '@prisma/client/runtime/library'
import { Ingredient, Recipe, RecipeIngredient, UserPantry } from '@prisma/client'

export type RecipeWithIngredients = Recipe & { ingredients: (RecipeIngredient & { ingredient: Ingredient })[] }

type PantryMap = Map<number, { quantity: number; unit: string | null }>

function decimalToNumber(value: Decimal | number | null | undefined): number {
  if (value == null) return 0
  if (typeof value === 'number') return value
  try {
    return (value as Decimal).toNumber()
  } catch {
    return Number(value)
  }
}

function buildPantryMap(pantry: UserPantry[]): PantryMap {
  const map: PantryMap = new Map()
  for (const item of pantry) {
    map.set(item.ingredientId, {
      quantity: decimalToNumber(item.quantity as any),
      unit: item.unit ?? null,
    })
  }
  return map
}

export type ShoppingItem = { ingredientId: number; needAmount: number; unit: string | null; checked?: boolean }

export function computeShoppingDiff(recipes: RecipeWithIngredients[], pantry: UserPantry[]): ShoppingItem[] {
  const pantryMap = buildPantryMap(pantry)
  const required = new Map<number, { amount: number; unit: string | null }>()
  for (const r of recipes) {
    for (const ri of r.ingredients) {
      if (ri.optional) continue
      const prev = required.get(ri.ingredientId) ?? { amount: 0, unit: ri.unit ?? null }
      prev.amount += decimalToNumber(ri.amount as any)
      if (!prev.unit && ri.unit) prev.unit = ri.unit
      required.set(ri.ingredientId, prev)
    }
  }
  const items: ShoppingItem[] = []
  for (const [ingredientId, { amount, unit }] of required.entries()) {
    const have = pantryMap.get(ingredientId)?.quantity ?? 0
    const needAmount = Math.max(0, amount - have)
    if (needAmount > 0.0001) items.push({ ingredientId, needAmount, unit })
  }
  return items
}
