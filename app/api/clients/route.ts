import { NextRequest, NextResponse } from 'next/server'
import { isDemoMode } from '@/lib/demo'
import {
  getAllDemoClients,
  demoProfiles,
  addDemoClient,
  demoAdvisor,
} from '@/lib/demo/data'

// ============================================================
// GET /api/clients
// ============================================================
export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const statusFilter = searchParams.get('status')
  const profileFilter = searchParams.get('profile')

  if (isDemoMode()) {
    let clients = getAllDemoClients().map((c) => {
      const profile = demoProfiles.find((p) => p.client_id === c.id)
      return {
        id: c.id,
        name: c.name,
        email: c.email,
        assessmentStatus: c.assessment_status,
        createdAt: c.created_at,
        updatedAt: c.updated_at,
        profileType: profile?.profile_type ?? null,
        flags: profile?.flags ?? [],
        confidence: profile?.confidence ?? null,
        dimensions: profile?.dimensions ?? null,
        profileVersion: profile?.version ?? null,
      }
    })

    if (statusFilter) {
      clients = clients.filter((c) => c.assessmentStatus === statusFilter)
    }
    if (profileFilter) {
      clients = clients.filter((c) => c.profileType === profileFilter)
    }

    return NextResponse.json({ clients })
  }

  // ── Live Supabase path ──────────────────────────────────
  const { createClient } = await import('@/lib/supabase/server')
  const { Resend } = await import('resend')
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
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (advisorError || !advisor) {
    return NextResponse.json({ error: 'Advisor not found' }, { status: 404 })
  }

  let query = supabase
    .from('clients')
    .select(
      `
      id,
      name,
      email,
      assessment_status,
      created_at,
      updated_at,
      profiles (
        id,
        profile_type,
        flags,
        confidence,
        dimensions,
        version,
        created_at
      )
    `
    )
    .eq('advisor_id', advisor.id)
    .order('created_at', { ascending: false })

  if (statusFilter) {
    query = query.eq('assessment_status', statusFilter)
  }

  const { data: clients, error: clientsError } = await query

  if (clientsError) {
    console.error('Failed to fetch clients:', clientsError)
    return NextResponse.json(
      { error: 'Failed to fetch clients' },
      { status: 500 }
    )
  }

  const result = (clients ?? [])
    .map((c) => {
      const profileRows = Array.isArray(c.profiles) ? c.profiles : []
      const latestProfile =
        profileRows.sort(
          (a: { created_at: string }, b: { created_at: string }) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )[0] ?? null

      return {
        id: c.id,
        name: c.name,
        email: c.email,
        assessmentStatus: c.assessment_status,
        createdAt: c.created_at,
        updatedAt: c.updated_at,
        profileType: latestProfile?.profile_type ?? null,
        flags: latestProfile?.flags ?? [],
        confidence: latestProfile?.confidence ?? null,
        dimensions: latestProfile?.dimensions ?? null,
        profileVersion: latestProfile?.version ?? null,
      }
    })
    .filter((c) => {
      if (profileFilter && c.profileType !== profileFilter) return false
      return true
    })

  return NextResponse.json({ clients: result })
}

// ============================================================
// POST /api/clients
// ============================================================
export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: { name?: string; email?: string; sendInvitation?: boolean }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { name, email, sendInvitation = false } = body

  if (!name || !email) {
    return NextResponse.json(
      { error: 'name and email are required' },
      { status: 400 }
    )
  }

  if (isDemoMode()) {
    const newClient = addDemoClient(name, email)
    return NextResponse.json(
      { client: newClient, invitation: null, id: newClient.id },
      { status: 201 }
    )
  }

  // ── Live Supabase path ──────────────────────────────────
  const { createClient } = await import('@/lib/supabase/server')
  const { createServiceClient } = await import('@/lib/supabase/service')
  const { Resend } = await import('resend')
  const resend = new Resend(process.env.RESEND_API_KEY)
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
    .select('id, display_name')
    .eq('user_id', user.id)
    .single()

  if (advisorError || !advisor) {
    return NextResponse.json({ error: 'Advisor not found' }, { status: 404 })
  }

  const { data: newClient, error: insertError } = await supabase
    .from('clients')
    .insert({
      advisor_id: advisor.id,
      name,
      email,
      assessment_status: 'invited',
    })
    .select('id, name, email, assessment_status, created_at')
    .single()

  if (insertError || !newClient) {
    console.error('Failed to insert client:', insertError)
    return NextResponse.json(
      { error: 'Failed to create client' },
      { status: 500 }
    )
  }

  let invitation = null

  if (sendInvitation) {
    const serviceSupabase = createServiceClient()

    const { data: inv, error: invError } = await serviceSupabase
      .from('invitations')
      .insert({
        client_id: newClient.id,
        advisor_id: advisor.id,
        status: 'sent',
        sent_at: new Date().toISOString(),
      })
      .select('id, token, expires_at')
      .single()

    if (invError || !inv) {
      console.error('Failed to create invitation:', invError)
      return NextResponse.json({ client: newClient, invitation: null }, { status: 201 })
    }

    invitation = inv

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
    const assessmentLink = `${appUrl}/assess/${inv.token}`

    try {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL ?? 'noreply@riskdna.app',
        to: email,
        subject: `Your RiskDNA Behavioral Risk Assessment from ${advisor.display_name ?? 'Your Advisor'}`,
        html: buildInvitationEmail({
          clientName: name,
          advisorName: advisor.display_name ?? 'Your Advisor',
          assessmentLink,
          expiresAt: inv.expires_at,
        }),
      })
    } catch (emailError) {
      console.error('Failed to send invitation email:', emailError)
    }
  }

  return NextResponse.json({ client: newClient, invitation }, { status: 201 })
}

// ============================================================
// Email template helper
// ============================================================
function buildInvitationEmail(opts: {
  clientName: string
  advisorName: string
  assessmentLink: string
  expiresAt: string
}): string {
  const { clientName, advisorName, assessmentLink, expiresAt } = opts
  const expiryDate = new Date(expiresAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your RiskDNA Assessment</title>
</head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1a1a1a;">
  <div style="text-align: center; margin-bottom: 32px;">
    <h1 style="color: #1e3a5f; font-size: 28px; margin: 0;">RiskDNA</h1>
    <p style="color: #6b7280; font-size: 14px; margin: 4px 0 0;">Investor Behavioral Risk Profiling</p>
  </div>

  <p style="font-size: 16px;">Hi ${clientName},</p>

  <p style="font-size: 16px; line-height: 1.6;">
    ${advisorName} has invited you to complete a short behavioral risk assessment. This helps us better understand your investment preferences and tailor advice to fit your unique situation.
  </p>

  <p style="font-size: 16px; line-height: 1.6;">
    The assessment takes approximately <strong>5–10 minutes</strong> to complete.
  </p>

  <div style="text-align: center; margin: 40px 0;">
    <a
      href="${assessmentLink}"
      style="background-color: #1e3a5f; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold; display: inline-block;"
    >
      Start My Assessment
    </a>
  </div>

  <p style="font-size: 14px; color: #6b7280;">
    Or copy and paste this link into your browser:<br />
    <a href="${assessmentLink}" style="color: #1e3a5f; word-break: break-all;">${assessmentLink}</a>
  </p>

  <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;" />

  <p style="font-size: 13px; color: #9ca3af;">
    This invitation link expires on <strong>${expiryDate}</strong>. If you have any questions, please contact ${advisorName} directly.
  </p>
</body>
</html>
  `.trim()
}
