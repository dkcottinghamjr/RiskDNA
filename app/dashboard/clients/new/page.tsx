'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface FormState {
  name: string
  email: string
  sendInvitation: boolean
}

interface FormErrors {
  name?: string
  email?: string
  form?: string
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export default function NewClientPage() {
  const router = useRouter()
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    sendInvitation: true,
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)

  function validate(): FormErrors {
    const errs: FormErrors = {}
    if (!form.name.trim()) errs.name = 'Name is required.'
    if (!form.email.trim()) {
      errs.email = 'Email is required.'
    } else if (!validateEmail(form.email)) {
      errs.email = 'Please enter a valid email address.'
    }
    return errs
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setLoading(true)
    setErrors({})

    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          sendInvitation: form.sendInvitation,
        }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setErrors({ form: body?.error ?? 'Something went wrong. Please try again.' })
        setLoading(false)
        return
      }

      const data = await res.json()
      router.push(`/dashboard/clients/${data.id}`)
    } catch {
      setErrors({ form: 'Network error. Please try again.' })
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg">
      {/* Back */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-navy/50 hover:text-teal mb-6 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          className="w-3.5 h-3.5">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to Clients
      </Link>

      <h1 className="font-display text-3xl font-semibold text-navy tracking-tight mb-1">
        Add New Client
      </h1>
      <p className="text-sm text-navy/50 mb-8">
        Create a client record and optionally send them an assessment invitation.
      </p>

      <div className="bg-white rounded-2xl border border-sand shadow-sm p-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-navy mb-1.5">
              Full Name <span className="text-teal">*</span>
            </label>
            <input
              id="name"
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm((f) => ({ ...f, name: e.target.value }))
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
              }}
              placeholder="Jane Smith"
              autoComplete="name"
              className={`w-full px-4 py-2.5 rounded-xl border text-navy text-sm bg-white outline-none transition-colors ${
                errors.name
                  ? 'border-red-400 focus:border-red-400 focus:ring-1 focus:ring-red-400'
                  : 'border-sand focus:border-teal focus:ring-1 focus:ring-teal'
              }`}
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-red-500">{errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-navy mb-1.5">
              Email Address <span className="text-teal">*</span>
            </label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => {
                setForm((f) => ({ ...f, email: e.target.value }))
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
              }}
              placeholder="jane@example.com"
              autoComplete="email"
              className={`w-full px-4 py-2.5 rounded-xl border text-navy text-sm bg-white outline-none transition-colors ${
                errors.email
                  ? 'border-red-400 focus:border-red-400 focus:ring-1 focus:ring-red-400'
                  : 'border-sand focus:border-teal focus:ring-1 focus:ring-teal'
              }`}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>
            )}
          </div>

          {/* Send invitation checkbox */}
          <label className="flex items-start gap-3 cursor-pointer group">
            <div className="relative mt-0.5">
              <input
                type="checkbox"
                checked={form.sendInvitation}
                onChange={(e) => setForm((f) => ({ ...f, sendInvitation: e.target.checked }))}
                className="sr-only"
              />
              <div
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${
                  form.sendInvitation
                    ? 'bg-teal border-teal'
                    : 'bg-white border-sand group-hover:border-teal/50'
                }`}
              >
                {form.sendInvitation && (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                    stroke="white" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
                    className="w-3 h-3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </div>
            </div>
            <div>
              <span className="text-sm font-medium text-navy">Send invitation email now</span>
              <p className="text-xs text-navy/50 mt-0.5">
                The client will receive a link to complete their risk assessment.
              </p>
            </div>
          </label>

          {/* Form-level error */}
          {errors.form && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              <p className="text-sm text-red-600">{errors.form}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-teal text-white py-2.5 rounded-xl font-medium text-sm hover:bg-teal-600 disabled:opacity-60 transition-colors"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Creating…
                </span>
              ) : (
                'Create Client'
              )}
            </button>
            <Link
              href="/dashboard"
              className="px-4 py-2.5 rounded-xl border border-sand text-sm font-medium text-navy/60 hover:text-navy hover:border-navy/20 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
