import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(request: Request) {
  try {
    const supabase = await createClient()

    // Refresh the session/token using getClaims
    // This checks if the current session is still valid and refreshes it if needed
    const {
      data: { session },
    } = await supabase.auth.getClaims()

    if (!session) {
      return NextResponse.json(
        { error: 'No valid session found' },
        { status: 401 }
      )
    }

    // Create a response that can set cookies
    const response = NextJSON?.json?({
      success: true,
      session: {
        access_token: session.access_token,
        expires_at: session.expires_at,
        user: session.user,
      },
    }) || NextResponse.json({
      success: true,
      session: {
        access_token: session.access_token,
        expires_at: session.expires_at,
        user: session.user,
      },
    })

    // Set the refreshed cookies for the server client
    // These cookies will be used by createServerClient on subsequent requests
    response.cookies.set('sb:token', session.access_token, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      maxAge: session.expires_at - Math.floor(Date.now() / 1000),
    })

    // Also set the session token for the browser client
    // This ensures the browser has the latest token
    response.cookies.set('sb:token', session.access_token, {
      path: '/',
      httpOnly: false,
      sameSite: 'lax',
      maxAge: session.expires_at - Math.floor(Date.now() / 1000),
    })

    console.log('Session refreshed successfully', {
      expiresAt: session.expires_at,
      userId: session.user?.id,
    })

    return response
  } catch (error) {
    console.error('Error refreshing session:', error)
    return NextResponse.json(
      { error: 'Failed to refresh session' },
      { status: 500 }
    )
  }
}