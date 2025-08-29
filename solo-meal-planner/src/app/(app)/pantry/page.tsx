"use client"

import { useEffect, useState } from 'react'

export default function PantryPage() {
  const [items, setItems] = useState<any[]>([])
  useEffect(() => {
    fetch('/api/pantry').then(r => r.json()).then(d => setItems(d.items))
  }, [])
  return (
    <div>
      <h1 className="text-xl font-semibold">냉장고/식재료</h1>
      <ul className="mt-4 space-y-2">
        {items.map((it) => (
          <li key={it.id} className="border rounded p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{it.ingredient?.name ?? it.ingredientId}</div>
              <div className="text-sm text-gray-600">{it.quantity ?? 0} {it.unit ?? ''}</div>
            </div>
            {it.expiresAt ? <div className="text-sm text-gray-500">유통기한: {new Date(it.expiresAt).toISOString().slice(0,10)}</div> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}
