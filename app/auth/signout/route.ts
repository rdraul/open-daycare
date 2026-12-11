import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(request: Request) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signOut()

  if (error) {
    // Log error for debugging
    console.error('Error signing out:', error)
    return NextResponse.redirect(new URL('/login?error=signout_error', request.url))
  }

  // Clear any supabase cookies
  const response = NextResponse.redirect(new URL('/login', request.url))

  // Optional: Clear auth cookies explicitly
  response.cookies.delete('sb:token')

  return response
}