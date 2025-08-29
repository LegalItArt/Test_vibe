"use client"

import { useState } from 'react'

export default function ChatPage() {
  const [q, setQ] = useState('')
  const [a, setA] = useState('')
  const ask = async () => {
    const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q }) })
    const data = await res.json()
    setA(data.answer)
  }
  return (
    <div>
      <h1 className="text-xl font-semibold">AI Q&A</h1>
      <div className="mt-4 max-w-xl grid gap-2">
        <textarea value={q} onChange={(e) => setQ(e.target.value)} className="border rounded px-2 py-1 min-h-[120px]" placeholder="질문을 입력하세요" />
        <button onClick={ask} className="inline-flex items-center rounded bg-black text-white px-3 py-2 text-sm">질문하기</button>
        {a && <div className="mt-4 whitespace-pre-wrap border rounded p-3 bg-gray-50">{a}</div>}
      </div>
    </div>
  )
}
