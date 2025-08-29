"use client"

import { useEffect, useState } from 'react'

export default function PreferencesPage() {
  const [prefs, setPrefs] = useState<any>({})
  useEffect(() => {
    fetch('/api/preferences').then(r => r.json()).then(d => setPrefs(d.preferences ?? {}))
  }, [])
  const save = async () => {
    await fetch('/api/preferences', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(prefs) })
    alert('저장되었습니다')
  }
  return (
    <div>
      <h1 className="text-xl font-semibold">선호 설정</h1>
      <div className="mt-4 grid gap-2 max-w-md">
        <label className="text-sm">최대 조리 시간(분)</label>
        <input value={prefs.maxCookTimeMin ?? ''} onChange={(e) => setPrefs({ ...prefs, maxCookTimeMin: Number(e.target.value) || null })} className="border rounded px-2 py-1" />
        <button onClick={save} className="mt-4 inline-flex items-center rounded bg-black text-white px-3 py-2 text-sm">저장</button>
      </div>
    </div>
  )
}
