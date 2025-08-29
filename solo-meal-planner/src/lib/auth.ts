import { NextRequest } from 'next/server'

const DEMO_USER_ID = '11111111-1111-1111-1111-111111111111'

export function getUserIdFromRequest(request: NextRequest): string {
  const headerId = request.headers.get('x-user-id')
  if (headerId && headerId.length > 0) return headerId
  // Fallback to demo user for local/testing
  return DEMO_USER_ID
}

export function getDemoUserId(): string {
  return DEMO_USER_ID
}
