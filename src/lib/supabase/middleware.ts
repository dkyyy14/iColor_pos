import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { canAccessPath, homePathForRole, isAppRole } from '@/lib/auth/roles'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  let role: string | null = null
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()
    role = profile?.role ?? null
  }

  const pathname = request.nextUrl.pathname
  const isLoginPath = pathname === '/login' || pathname.startsWith('/login/')

  if (!user && !isLoginPath) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user && isLoginPath) {
    if (isAppRole(role)) {
      const url = request.nextUrl.clone()
      url.pathname = homePathForRole(role)
      return NextResponse.redirect(url)
    }

    return supabaseResponse
  }

  if (user) {
    if (!isAppRole(role)) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('error', 'profile')
      return NextResponse.redirect(url)
    }

    if (!canAccessPath(role, pathname)) {
      const url = request.nextUrl.clone()
      url.pathname = homePathForRole(role)
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
