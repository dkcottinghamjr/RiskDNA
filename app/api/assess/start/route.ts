import { NextRequest, NextResponse } from 'next/server'
import { isDemoMode } from '@/lib/demo'
import { getDemoInvitationByToken, getDemoClient } from '@/lib/demo/data'
import { selectQuestions } from '@/lib/questions/randomize'

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const token = searchParams.get('token')

  if (!token) {
    return NextResponse.json(
      { error: 'Missing token parameter' },
      { status: 400 }
    )
  }

  if (isDemoMode()) {
    const invitation = getDemoInvitationByToken(token)
    if (!invitation) {
      return NextResponse.json(
        { error: 'Invitation not found' },
        { status: 404 }
      )
    }

    if (invitation.status === 'completed') {
      return NextResponse.json(
        { error: 'This assessment has already been completed' },
        { status: 401 }
      )
    }

    const client = getDemoClient(invitation.client_id)
    const questions = selectQuestions()

    return NextResponse.json({
      clientName: client?.name ?? 'Demo Client',
      questions,
    })
  }

  // ── Live Supabase path ──────────────────────────────────
  const { createServiceClient } = await import('@/lib/supabase/service')
  const supabase = createServiceClient()

  const { data: invitation, error: invitationError } = await supabase
    .from('invitations')
    .select('id, client_id, advisor_id, status, expires_at, opened_at')
    .eq('token', token)
    .single()

  if (invitationError || !invitation) {
    return NextResponse.json(
      { error: 'Invitation not found' },
      { status: 404 }
    )
  }

  if (invitation.status === 'completed') {
    return NextResponse.json(
      { error: 'This assessment has already been completed' },
      { status: 401 }
    )
  }

  const now = new Date()
  const expiresAt = new Date(invitation.expires_at)
  if (now > expiresAt) {
    if (invitation.status !== 'expired') {
      await supabase
        .from('invitations')
        .update({ status: 'expired' })
        .eq('id', invitation.id)
    }
    return NextResponse.json(
      { error: 'This invitation has expired' },
      { status: 401 }
    )
  }

  if (invitation.status === 'pending' || invitation.status === 'sent') {
    const { error: updateError } = await supabase
      .from('invitations')
      .update({
        status: 'opened',
        opened_at: now.toISOString(),
      })
      .eq('id', invitation.id)

    if (updateError) {
      console.error('Failed to update invitation status:', updateError)
    }
  }

  const { data: client, error: clientError } = await supabase
    .from('clients')
    .select('name')
    .eq('id', invitation.client_id)
    .single()

  if (clientError || !client) {
    return NextResponse.json(
      { error: 'Client not found' },
      { status: 404 }
    )
  }

  const questions = selectQuestions()

  return NextResponse.json({
    clientName: client.name,
    questions,
  })
}
