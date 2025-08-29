export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center gap-4">
          <a href="/" className="font-semibold">Solo Meal Planner</a>
          <nav className="text-sm text-gray-600 flex gap-3">
            <a href="/dashboard">대시보드</a>
            <a href="/pantry">냉장고</a>
            <a href="/shopping">장보기</a>
            <a href="/recipes">레시피</a>
            <a href="/preferences">선호설정</a>
            <a href="/chat">AI Q&A</a>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  )
}
