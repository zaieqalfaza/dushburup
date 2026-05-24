import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

/**
 * PriceCraft Middleware
 * Protects /dashboard routes:
 *   - No token       → redirect to /login
 *   - token but !isActive → redirect to /payment
 *   - token & isActive    → allow
 *
 * All other routes (/, /login, /register, /payment, /api/*) pass through.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Only protect /dashboard routes
  if (!pathname.startsWith('/dashboard')) {
    return NextResponse.next()
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  })

  // Not authenticated → redirect to /login
  if (!token) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Authenticated but not active → redirect to /payment
  if (!token.isActive) {
    return NextResponse.redirect(new URL('/payment', request.url))
  }

  // Authenticated and active → allow access
  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*'],
}
