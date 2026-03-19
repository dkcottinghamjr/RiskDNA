import { redirect } from 'next/navigation'
import { isDemoMode } from '@/lib/demo'

export default async function HomePage() {
  if (isDemoMode()) {
    redirect('/dashboard')
  }

  // Dynamic import to avoid Supabase client creation in demo mode
  const { createClient } = await import('@/lib/supabase/server')
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  } else {
    redirect('/login')
  }
}
