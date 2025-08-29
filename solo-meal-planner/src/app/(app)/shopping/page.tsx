"use client"

import { useEffect, useState } from 'react'

export default function ShoppingPage() {
  const [items, setItems] = useState<any[]>([])
  useEffect(() => {
    fetch('/api/shopping').then(r => r.json()).then(d => setItems(d.shopping?.items ?? []))
  }, [])
  return (
    <div>
      <h1 className="text-xl font-semibold">장보기 리스트</h1>
      <ul className="mt-4 space-y-2">
        {items.map((it, idx) => (
          <li key={idx} className="border rounded p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">재료 #{it.ingredientId}</div>
              <div className="text-sm text-gray-600">{it.needAmount} {it.unit ?? ''}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
