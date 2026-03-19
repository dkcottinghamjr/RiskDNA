// Demo mode is active when Supabase env vars are not configured.
// This allows the app to run with mock data for testing/demo purposes.

export function isDemoMode(): boolean {
  return (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://your-project.supabase.co'
  )
}

// Demo advisor identity
export const DEMO_USER_ID = 'demo-user-000'
export const DEMO_ADVISOR_ID = 'demo-advisor-001'
