import { Decimal } from '@prisma/client/runtime/library'
import { Ingredient, Recipe, RecipeIngredient, UserPantry, UserPreference } from '@prisma/client'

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

function primaryIngredientId(recipe: RecipeWithIngredients): number | null {
  let maxAmount = -1
  let id: number | null = null
  for (const ri of recipe.ingredients) {
    const amount = decimalToNumber(ri.amount as any)
    if (amount > maxAmount && !ri.optional) {
      maxAmount = amount
      id = ri.ingredientId
    }
  }
  return id
}

function recipeMatchesConstraints(recipe: RecipeWithIngredients, prefs: UserPreference | null): boolean {
  if (recipe.isActive === false) return false
  if (prefs?.maxCookTimeMin != null && recipe.cookTimeMin != null && recipe.cookTimeMin > prefs.maxCookTimeMin) {
    return false
  }
  const avoidSet = new Set<number>(prefs?.allergenIds ?? [])
  for (const ri of recipe.ingredients) {
    if (avoidSet.has(ri.ingredientId)) return false
  }
  return true
}

function computeHaveAndMissing(recipe: RecipeWithIngredients, pantryMap: PantryMap): { have: number; need: number; missing: number } {
  let have = 0
  let need = 0
  for (const ri of recipe.ingredients) {
    if (ri.optional) continue
    const required = decimalToNumber(ri.amount as any)
    need += required
    const p = pantryMap.get(ri.ingredientId)
    const available = p ? p.quantity : 0
    have += Math.min(available, required)
  }
  const missing = Math.max(0, need - have)
  return { have, need, missing }
}

function cuisinePreferenceScore(recipe: RecipeWithIngredients, prefs: UserPreference | null): number {
  if (!prefs) return 0
  let score = 0
  if (recipe.cuisine && prefs.preferredCuisines.includes(recipe.cuisine)) score += 0.5
  if (recipe.cuisine && prefs.avoidCuisines.includes(recipe.cuisine)) score -= 0.5
  return score
}

export function scoreRecipe(
  recipe: RecipeWithIngredients,
  pantry: UserPantry[],
  prefs: UserPreference | null,
  usedPrimaryIds: Set<number>
): number {
  if (!recipeMatchesConstraints(recipe, prefs)) return -Infinity
  const pantryMap = buildPantryMap(pantry)
  const { have, need, missing } = computeHaveAndMissing(recipe, pantryMap)
  const haveRatio = need > 0 ? have / need : 0
  let score = 0
  score += haveRatio * 2
  score += -Math.min(missing / Math.max(need, 1), 1)
  score += cuisinePreferenceScore(recipe, prefs)

  const pId = primaryIngredientId(recipe)
  if (pId != null && usedPrimaryIds.has(pId)) {
    score -= 0.75
  }
  return score
}

export function selectWeeklyPlan(
  recipes: RecipeWithIngredients[],
  pantry: UserPantry[],
  prefs: UserPreference | null,
  days: number = 7
): RecipeWithIngredients[] {
  const selected: RecipeWithIngredients[] = []
  const usedPrimary = new Set<number>()
  const candidates = recipes.slice()
  for (let i = 0; i < days; i++) {
    let best: RecipeWithIngredients | null = null
    let bestScore = -Infinity
    for (const r of candidates) {
      const s = scoreRecipe(r, pantry, prefs, usedPrimary)
      if (s > bestScore) {
        bestScore = s
        best = r
      }
    }
    if (best) {
      selected.push(best)
      const pId = primaryIngredientId(best)
      if (pId != null) usedPrimary.add(pId)
      candidates.splice(candidates.indexOf(best), 1)
    } else {
      break
    }
  }
  return selected
}
