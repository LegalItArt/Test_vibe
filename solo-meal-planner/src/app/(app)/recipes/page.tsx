"use client"

import { useEffect, useState } from 'react'

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<any[]>([])
  useEffect(() => {
    fetch('/api/recipes').then(r => r.json()).then(d => setRecipes(d.recipes))
  }, [])
  return (
    <div>
      <h1 className="text-xl font-semibold">레시피</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {recipes.map((r) => (
          <div key={r.id} className="border rounded p-4">
            <div className="font-medium">{r.title}</div>
            <div className="text-sm text-gray-600">{r.cuisine} · {r.cookTimeMin ?? '-'}분</div>
            <div className="text-sm mt-2">재료: {r.ingredients?.map((ri: any) => ri.ingredient?.name).join(', ')}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
