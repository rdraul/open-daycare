'use server'

import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function signUp(_prevState: unknown, formData: FormData) {
  const supabase = createClient(await cookies())

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error, data: userData } = await supabase.auth.signUp(data)

  if (error) {
    return { error: error.message }
  }

  // If user created but no session (email confirmation pending)
  if (userData.user && !userData.session) {
    return {
      success: 'Check your email for a confirmation link to complete sign up.',
      user: userData.user,
    }
  }

  revalidatePath('/', 'layout')
  redirect('/')
}
