import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    supabaseUrl!,
    supabaseKey!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh session if expired - this checks if there is a valid session
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Protect routes: redirect unauthenticated users to login
  // Exclude auth routes from protection
  const isProtectedPath = request.nextUrl.pathname.startsWith('/account') 
    || request.nextUrl.pathname.startsWith('/profile') 
    || request.nextUrl.pathname.startsWith('/dashboard');
  const isAuthPath = request.nextUrl.pathname.startsWith('/auth') 
    || request.nextUrl.pathname === '/login';

  // If trying to access a protected route without a session, redirect to login
  if (isProtectedPath && !session && !isAuthPath) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', request.url);
    return NextResponse.redirect(loginUrl);
  }

  // If user is already logged in and tries to access login page, redirect to home
  if (session && isAuthPath) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // If session is refreshed, update the response cookies
  if (session) {
    supabaseResponse.cookies.set('sb:token', session.access_token, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      maxAge: session.expires_at,
    });
  }

  return supabaseResponse;
}