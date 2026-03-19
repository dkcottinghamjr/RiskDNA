import { NextRequest, NextResponse } from 'next/server'
import { isDemoMode } from '@/lib/demo'
import { getDemoClient, getDemoProfile, demoAdvisor } from '@/lib/demo/data'

// ============================================================
// GET /api/reports/:clientId/pdf
// Generates and streams a PDF report for the given client
// ============================================================
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ clientId: string }> }
): Promise<NextResponse | Response> {
  const { clientId } = await params
  let clientData: { id: string; name: string; email: string; assessment_status: string; created_at: string }
  let latestProfile: Record<string, unknown> | null = null
  let advisorInfo: { displayName: string; firmName: string }

  if (isDemoMode()) {
    const client = getDemoClient(clientId)
    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }

    const profile = getDemoProfile(clientId)
    if (!profile) {
      return NextResponse.json(
        { error: 'No completed profile found for this client' },
        { status: 404 }
      )
    }

    clientData = {
      id: client.id,
      name: client.name,
      email: client.email,
      assessment_status: client.assessment_status,
      created_at: client.created_at,
    }
    latestProfile = profile as unknown as Record<string, unknown>
    advisorInfo = {
      displayName: demoAdvisor.display_name ?? 'Demo Advisor',
      firmName: demoAdvisor.firm_name ?? '',
    }
  } else {
    // ── Live Supabase path ──────────────────────────────────
    const { createClient } = await import('@/lib/supabase/server')
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: advisor, error: advisorError } = await supabase
      .from('advisors')
      .select('id, display_name, firm_name')
      .eq('user_id', user.id)
      .single()

    if (advisorError || !advisor) {
      return NextResponse.json({ error: 'Advisor not found' }, { status: 404 })
    }

    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select(
        `
        id,
        name,
        email,
        assessment_status,
        created_at,
        profiles (
          id,
          profile_type,
          dimensions,
          confidence,
          flags,
          version,
          created_at
        )
      `
      )
      .eq('id', clientId)
      .eq('advisor_id', advisor.id)
      .single()

    if (clientError || !client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }

    const profileRows = Array.isArray(client.profiles) ? client.profiles : []
    latestProfile =
      profileRows.sort(
        (a: { created_at: string }, b: { created_at: string }) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )[0] ?? null

    if (!latestProfile) {
      return NextResponse.json(
        { error: 'No completed profile found for this client' },
        { status: 404 }
      )
    }

    clientData = {
      id: client.id,
      name: client.name,
      email: client.email,
      assessment_status: client.assessment_status,
      created_at: client.created_at,
    }
    advisorInfo = {
      displayName: advisor.display_name ?? 'Your Advisor',
      firmName: advisor.firm_name ?? '',
    }
  }

  // Load profile content for the report narrative
  let profileContent = null
  try {
    const profileType = (latestProfile as { profile_type?: string })?.profile_type
    if (profileType) {
      const mod = await import(`@/content/profiles/${profileType}`)
      profileContent = mod.default
    }
  } catch {
    // Profile content not found — continue without it
  }

  // Dynamic imports to avoid SSR issues with @react-pdf/renderer
  const [{ renderToBuffer }, { default: ClientReportDocument }] = await Promise.all([
    import('@react-pdf/renderer').then((m) => ({
      renderToBuffer: m.renderToBuffer,
    })),
    import('@/components/reports/ClientReportDocument'),
  ])

  let pdfBuffer: Buffer

  try {
    pdfBuffer = await renderToBuffer(
      ClientReportDocument({
        client: {
          id: clientData.id,
          advisor_id: '',
          name: clientData.name,
          email: clientData.email,
          assessment_status: clientData.assessment_status as 'invited' | 'in_progress' | 'completed',
          created_at: clientData.created_at,
          updated_at: clientData.created_at,
        },
        profile: latestProfile as unknown as import('@/lib/types').Profile,
        profileContent: profileContent!,
      })
    )
  } catch (renderError) {
    console.error('Failed to render PDF:', renderError)
    return NextResponse.json(
      { error: 'Failed to generate PDF report' },
      { status: 500 }
    )
  }

  const safeName = clientData.name.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-')
  const filename = `RiskDNA-Report-${safeName}.pdf`

  return new Response(pdfBuffer as unknown as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': pdfBuffer.length.toString(),
      'Cache-Control': 'no-store',
    },
  })
}
