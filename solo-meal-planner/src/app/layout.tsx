import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Solo Meal Planner',
  description: '주간 레시피 추천과 장보기 리스트 자동 생성'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen antialiased bg-white text-gray-900">{children}</body>
    </html>
  )
}
