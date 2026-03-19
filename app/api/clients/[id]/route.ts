import { NextRequest, NextResponse } from 'next/server'
import { isDemoMode } from '@/lib/demo'
import { getDemoClient, getDemoProfile, getDemoInvitation } from '@/lib/demo/data'

// ============================================================
// GET /api/clients/:id
// ============================================================
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const { id } = await params

  if (isDemoMode()) {
    const client = getDemoClient(id)
    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }

    const profile = getDemoProfile(id)
    const invitation = getDemoInvitation(id)

    return NextResponse.json({
      client: {
        id: client.id,
        name: client.name,
        email: client.email,
        assessmentStatus: client.assessment_status,
        createdAt: client.created_at,
        updatedAt: client.updated_at,
        latestProfile: profile ?? null,
        profileHistory: profile ? [profile] : [],
        invitations: invitation ? [invitation] : [],
      },
    })
  }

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
    .select('id')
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
      updated_at,
      advisor_id,
      profiles (
        id,
        profile_type,
        dimensions,
        confidence,
        flags,
        version,
        created_at
      ),
      invitations (
        id,
        token,
        status,
        sent_at,
        opened_at,
        completed_at,
        expires_at,
        created_at
      )
    `
    )
    .eq('id', id)
    .eq('advisor_id', advisor.id)
    .single()

  if (clientError || !client) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  const profileRows = Array.isArray(client.profiles) ? client.profiles : []
  const latestProfile =
    profileRows.sort(
      (a: { created_at: string }, b: { created_at: string }) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )[0] ?? null

  const invitationRows = Array.isArray(client.invitations)
    ? client.invitations.sort(
        (a: { created_at: string }, b: { created_at: string }) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
    : []

  return NextResponse.json({
    client: {
      id: client.id,
      name: client.name,
      email: client.email,
      assessmentStatus: client.assessment_status,
      createdAt: client.created_at,
      updatedAt: client.updated_at,
      latestProfile,
      profileHistory: profileRows,
      invitations: invitationRows,
    },
  })
}

// ============================================================
// PUT /api/clients/:id
// ============================================================
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const { id } = await params

  let body: { name?: string; email?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (isDemoMode()) {
    const client = getDemoClient(id)
    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }
    return NextResponse.json({
      client: {
        id: client.id,
        name: body.name ?? client.name,
        email: body.email ?? client.email,
        assessment_status: client.assessment_status,
        updated_at: new Date().toISOString(),
      },
    })
  }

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
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (advisorError || !advisor) {
    return NextResponse.json({ error: 'Advisor not found' }, { status: 404 })
  }

  const { data: existing, error: existingError } = await supabase
    .from('clients')
    .select('id')
    .eq('id', id)
    .eq('advisor_id', advisor.id)
    .single()

  if (existingError || !existing) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  const updates: { name?: string; email?: string } = {}
  if (body.name !== undefined) updates.name = body.name
  if (body.email !== undefined) updates.email = body.email

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: 'No valid fields to update' },
      { status: 400 }
    )
  }

  const { data: updatedClient, error: updateError } = await supabase
    .from('clients')
    .update(updates)
    .eq('id', id)
    .select('id, name, email, assessment_status, updated_at')
    .single()

  if (updateError || !updatedClient) {
    console.error('Failed to update client:', updateError)
    return NextResponse.json(
      { error: 'Failed to update client' },
      { status: 500 }
    )
  }

  return NextResponse.json({ client: updatedClient })
}

// ============================================================
// DELETE /api/clients/:id
// ============================================================
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const { id } = await params
  if (isDemoMode()) {
    return NextResponse.json({ success: true })
  }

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
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (advisorError || !advisor) {
    return NextResponse.json({ error: 'Advisor not found' }, { status: 404 })
  }

  const { data: existing, error: existingError } = await supabase
    .from('clients')
    .select('id')
    .eq('id', id)
    .eq('advisor_id', advisor.id)
    .single()

  if (existingError || !existing) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  const { error: deleteError } = await supabase
    .from('clients')
    .delete()
    .eq('id', id)

  if (deleteError) {
    console.error('Failed to delete client:', deleteError)
    return NextResponse.json(
      { error: 'Failed to delete client' },
      { status: 500 }
    )
  }

  return NextResponse.json({ success: true }, { status: 200 })
}
