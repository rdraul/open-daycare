'use server'

import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { safeCallbackUrl } from '@/lib/auth/callback-url'

export async function signIn(_prevState: unknown, formData: FormData) {
  const supabase = createClient(await cookies())

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect(safeCallbackUrl(formData.get('callbackUrl')))
}
