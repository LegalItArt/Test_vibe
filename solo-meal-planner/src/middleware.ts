import { NextResponse, NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Placeholder: ensure an x-user-id so APIs work locally without auth
  const headers = new Headers(request.headers)
  if (!headers.get('x-user-id')) {
    headers.set('x-user-id', '11111111-1111-1111-1111-111111111111')
  }
  return NextResponse.next({ request: { headers } })
}

export const config = {
  matcher: ['/api/:path*'],
}
