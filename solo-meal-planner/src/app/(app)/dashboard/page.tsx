"use client"

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-xl font-semibold">이번 주 계획</h1>
      <p className="text-gray-600 mt-2">월요일 자동 생성 / 수동 재생성 버튼 제공</p>
      <div className="mt-4">
        <a className="inline-flex items-center rounded-md bg-black text-white px-3 py-2 text-sm" href="/api/plan/generate" onClick={(e) => { e.preventDefault(); fetch('/api/plan/generate', { method: 'POST' }).then(() => location.reload()) }}>주간 플랜 생성</a>
      </div>
    </div>
  )
}
