'use client'

import { useState } from 'react'

interface Props {
  clientId: string
  variant?: 'primary' | 'secondary'
}

export default function SendReminderButton({ clientId, variant = 'primary' }: Props) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'sent' | 'error'>('idle')

  async function handleSend() {
    setStatus('loading')
    try {
      const res = await fetch('/api/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId }),
      })
      if (res.ok) {
        setStatus('sent')
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-teal font-medium">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          className="w-4 h-4">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        Invitation sent
      </span>
    )
  }

  const base =
    variant === 'primary'
      ? 'bg-teal text-white hover:bg-teal-600'
      : 'border border-sand text-navy/60 hover:text-navy hover:border-navy/20 bg-white'

  return (
    <button
      onClick={handleSend}
      disabled={status === 'loading'}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-60 ${base}`}
    >
      {status === 'loading' ? (
        <>
          <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          Sending…
        </>
      ) : (
        <>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
            className="w-4 h-4">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
          {status === 'error' ? 'Retry Send' : 'Send Reminder'}
        </>
      )}
    </button>
  )
}
