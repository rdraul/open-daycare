import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(request: Request) {
  const supabase = createClient(await cookies())

  const { error } = await supabase.auth.signOut()

  if (error) {
    console.error('Error signing out:', error)
    return NextResponse.redirect(new URL('/auth/login?error=signout_error', request.url))
  }

  return NextResponse.redirect(new URL('/auth/login', request.url))
}
