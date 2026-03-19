import { NextRequest, NextResponse } from 'next/server'
import { isDemoMode } from '@/lib/demo'

// ============================================================
// POST /api/invitations
// Body: { clientId: string }
// ============================================================
export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: { clientId?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { clientId } = body

  if (!clientId) {
    return NextResponse.json({ error: 'clientId is required' }, { status: 400 })
  }

  if (isDemoMode()) {
    return NextResponse.json(
      {
        invitation: {
          id: `inv-demo-${Date.now()}`,
          token: `demo-token-${Date.now()}`,
          status: 'sent',
          sent_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
      },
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

  const { data: client, error: clientError } = await supabase
    .from('clients')
    .select('id, name, email')
    .eq('id', clientId)
    .eq('advisor_id', advisor.id)
    .single()

  if (clientError || !client) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  const serviceSupabase = createServiceClient()
  const now = new Date().toISOString()

  const { data: invitation, error: invError } = await serviceSupabase
    .from('invitations')
    .insert({
      client_id: client.id,
      advisor_id: advisor.id,
      status: 'sent',
      sent_at: now,
    })
    .select('id, token, status, sent_at, expires_at')
    .single()

  if (invError || !invitation) {
    console.error('Failed to create invitation:', invError)
    return NextResponse.json(
      { error: 'Failed to create invitation' },
      { status: 500 }
    )
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
  const assessmentLink = `${appUrl}/assess/${invitation.token}`
  const advisorName = advisor.display_name ?? 'Your Advisor'

  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? 'noreply@riskdna.app',
      to: client.email,
      subject: `Your RiskDNA Behavioral Risk Assessment from ${advisorName}`,
      html: buildInvitationEmail({
        clientName: client.name,
        advisorName,
        assessmentLink,
        expiresAt: invitation.expires_at,
      }),
    })
  } catch (emailError) {
    console.error('Failed to send invitation email:', emailError)
    return NextResponse.json(
      {
        invitation,
        warning: 'Invitation created but email delivery failed.',
      },
      { status: 201 }
    )
  }

  return NextResponse.json({ invitation }, { status: 201 })
}

// ============================================================
// Email template helper
// ============================================================
export function buildInvitationEmail(opts: {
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
