import { NextRequest, NextResponse } from 'next/server'
import { isDemoMode } from '@/lib/demo'
import { getDemoInvitationByToken, completeDemoAssessment } from '@/lib/demo/data'
import { scoreAssessment } from '@/lib/scoring/engine'
import type { QuestionResponse } from '@/lib/scoring/engine'

interface SubmitBody {
  token: string
  responses: QuestionResponse[]
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: SubmitBody

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { token, responses } = body

  if (!token || !Array.isArray(responses) || responses.length === 0) {
    return NextResponse.json(
      { error: 'token and responses are required' },
      { status: 400 }
    )
  }

  // Score the assessment (works the same in both modes)
  const result = scoreAssessment(responses)
  const { profileType, dimensions, confidence, flags } = result

  if (isDemoMode()) {
    const inv = getDemoInvitationByToken(token)
    if (inv) {
      completeDemoAssessment(token, {
        client_id: inv.client_id,
        profile_type: profileType,
        dimensions,
        confidence,
        flags,
      })
    }
    return NextResponse.json({ profileType, dimensions, confidence, flags })
  }

  // ── Live Supabase path ──────────────────────────────────
  const { createServiceClient } = await import('@/lib/supabase/service')
  const supabase = createServiceClient()

  const { data: invitation, error: invitationError } = await supabase
    .from('invitations')
    .select('id, client_id, advisor_id, status, expires_at')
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
      { status: 409 }
    )
  }

  const now = new Date()
  if (now > new Date(invitation.expires_at)) {
    return NextResponse.json(
      { error: 'This invitation has expired' },
      { status: 401 }
    )
  }

  const { data: client, error: clientError } = await supabase
    .from('clients')
    .select('id, name')
    .eq('id', invitation.client_id)
    .single()

  if (clientError || !client) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  const rawScores: Record<string, number> = {}
  for (const r of responses) {
    rawScores[r.questionId] = r.rawScore
  }

  const { error: responseInsertError } = await supabase
    .from('assessment_responses')
    .insert({
      client_id: client.id,
      invitation_id: invitation.id,
      responses,
      raw_scores: rawScores,
    })

  if (responseInsertError) {
    console.error('Failed to insert assessment_responses:', responseInsertError)
    return NextResponse.json(
      { error: 'Failed to save assessment responses' },
      { status: 500 }
    )
  }

  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id, version, profile_type, dimensions, confidence, flags')
    .eq('client_id', client.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  let newVersion = 1

  if (existingProfile) {
    newVersion = (existingProfile.version ?? 1) + 1

    const { error: historyError } = await supabase
      .from('profile_history')
      .insert({
        client_id: client.id,
        profile_id: existingProfile.id,
        snapshot: {
          profile_type: existingProfile.profile_type,
          dimensions: existingProfile.dimensions,
          confidence: existingProfile.confidence,
          flags: existingProfile.flags,
          version: existingProfile.version,
        },
      })

    if (historyError) {
      console.error('Failed to insert profile_history:', historyError)
    }
  }

  const { data: newProfile, error: profileInsertError } = await supabase
    .from('profiles')
    .insert({
      client_id: client.id,
      profile_type: profileType,
      dimensions,
      confidence,
      flags,
      version: newVersion,
    })
    .select('id')
    .single()

  if (profileInsertError || !newProfile) {
    console.error('Failed to insert profile:', profileInsertError)
    return NextResponse.json(
      { error: 'Failed to save profile' },
      { status: 500 }
    )
  }

  const { error: invUpdateError } = await supabase
    .from('invitations')
    .update({
      status: 'completed',
      completed_at: now.toISOString(),
    })
    .eq('id', invitation.id)

  if (invUpdateError) {
    console.error('Failed to update invitation status:', invUpdateError)
  }

  const { error: clientUpdateError } = await supabase
    .from('clients')
    .update({ assessment_status: 'completed' })
    .eq('id', client.id)

  if (clientUpdateError) {
    console.error('Failed to update client assessment_status:', clientUpdateError)
  }

  return NextResponse.json({ profileType, dimensions, confidence, flags })
}
