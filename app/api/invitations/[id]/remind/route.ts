import { NextRequest, NextResponse } from 'next/server'
import { isDemoMode } from '@/lib/demo'
import { buildInvitationEmail } from '@/app/api/invitations/route'

// ============================================================
// POST /api/invitations/:id/remind
// ============================================================
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const { id } = await params

  if (isDemoMode()) {
    return NextResponse.json({
      invitation: { id, status: 'sent', sent_at: new Date().toISOString() },
    })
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

  const { data: invitation, error: invError } = await supabase
    .from('invitations')
    .select('id, client_id, advisor_id, token, status, expires_at')
    .eq('id', id)
    .eq('advisor_id', advisor.id)
    .single()

  if (invError || !invitation) {
    return NextResponse.json(
      { error: 'Invitation not found' },
      { status: 404 }
    )
  }

  if (invitation.status === 'completed') {
    return NextResponse.json(
      { error: 'Cannot resend a completed assessment invitation' },
      { status: 409 }
    )
  }

  const now = new Date()
  if (now > new Date(invitation.expires_at)) {
    return NextResponse.json(
      { error: 'This invitation has expired and cannot be resent' },
      { status: 410 }
    )
  }

  const { data: client, error: clientError } = await supabase
    .from('clients')
    .select('id, name, email')
    .eq('id', invitation.client_id)
    .single()

  if (clientError || !client) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
  const assessmentLink = `${appUrl}/assess/${invitation.token}`
  const advisorName = advisor.display_name ?? 'Your Advisor'

  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? 'noreply@riskdna.app',
      to: client.email,
      subject: `Reminder: Your RiskDNA Assessment from ${advisorName}`,
      html: buildInvitationEmail({
        clientName: client.name,
        advisorName,
        assessmentLink,
        expiresAt: invitation.expires_at,
      }),
    })
  } catch (emailError) {
    console.error('Failed to send reminder email:', emailError)
    return NextResponse.json(
      { error: 'Failed to send reminder email' },
      { status: 500 }
    )
  }

  const serviceSupabase = createServiceClient()

  const newStatus =
    invitation.status === 'pending' ? 'sent' : invitation.status

  const { data: updatedInvitation, error: updateError } = await serviceSupabase
    .from('invitations')
    .update({
      sent_at: now.toISOString(),
      status: newStatus,
    })
    .eq('id', id)
    .select('id, token, status, sent_at, expires_at')
    .single()

  if (updateError) {
    console.error('Failed to update invitation sent_at:', updateError)
    return NextResponse.json(
      {
        invitation: { id: id },
        warning: 'Reminder sent but failed to update sent_at timestamp.',
      },
      { status: 200 }
    )
  }

  return NextResponse.json({ invitation: updatedInvitation })
}
