import { redirect } from 'next/navigation'
import Link from 'next/link'
import { isDemoMode } from '@/lib/demo'
import SignOutButton from '@/components/dashboard/SignOutButton'

const NAV_LINKS = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
        className="w-4 h-4 shrink-0">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    href: '/dashboard/clients',
    label: 'Clients',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
        className="w-4 h-4 shrink-0">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
]

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (!isDemoMode()) {
    const { createClient } = await import('@/lib/supabase/server')
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      redirect('/login')
    }
  }

  return (
    <div className="min-h-screen bg-off-white flex">
      {/* ── Desktop Sidebar ──────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-56 shrink-0 bg-white border-r border-sand min-h-screen">
        {/* Logo */}
        <div className="px-5 py-6 border-b border-sand">
          <span className="font-display text-2xl font-semibold text-navy tracking-tight">
            RiskDNA
          </span>
          {isDemoMode() && (
            <span className="ml-2 text-[10px] font-medium bg-teal/10 text-teal px-1.5 py-0.5 rounded">
              DEMO
            </span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-navy/60 hover:text-navy hover:bg-sand/50 transition-colors"
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Sign out */}
        <div className="px-3 py-4 border-t border-sand">
          <SignOutButton />
        </div>
      </aside>

      {/* ── Mobile Top Bar ───────────────────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-sand">
          <div className="flex items-center gap-2">
            <span className="font-display text-2xl font-semibold text-navy tracking-tight">
              RiskDNA
            </span>
            {isDemoMode() && (
              <span className="text-[10px] font-medium bg-teal/10 text-teal px-1.5 py-0.5 rounded">
                DEMO
              </span>
            )}
          </div>

          {/* Mobile nav — simple horizontal links */}
          <nav className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-navy/60 hover:text-navy hover:bg-sand/40 transition-colors"
              >
                {link.icon}
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            ))}
            <div className="ml-1">
              <SignOutButton />
            </div>
          </nav>
        </header>

        {/* Page content */}
        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
