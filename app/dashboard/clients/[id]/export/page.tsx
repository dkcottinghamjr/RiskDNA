'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'

type ExportStatus = 'loading' | 'downloading' | 'complete' | 'error'

export default function ExportPage() {
  const params = useParams()
  const clientId = params.id as string
  const [status, setStatus] = useState<ExportStatus>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [fileName, setFileName] = useState('RiskDNA-Report.pdf')

  useEffect(() => {
    if (!clientId) return

    async function fetchAndDownload() {
      setStatus('loading')
      try {
        const res = await fetch(`/api/reports/${clientId}/pdf`, {
          method: 'GET',
        })

        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          setErrorMessage(body?.error ?? 'Failed to generate PDF report.')
          setStatus('error')
          return
        }

        setStatus('downloading')

        // Extract filename from Content-Disposition if present
        const disposition = res.headers.get('Content-Disposition')
        if (disposition) {
          const match = disposition.match(/filename="?([^";\n]+)"?/)
          if (match?.[1]) setFileName(match[1])
        }

        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        setDownloadUrl(url)

        // Trigger automatic download
        const a = document.createElement('a')
        a.href = url
        a.download = fileName
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)

        setStatus('complete')
      } catch {
        setErrorMessage('Network error. Please try again.')
        setStatus('error')
      }
    }

    fetchAndDownload()

    // Cleanup object URL on unmount
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId])

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="max-w-sm w-full text-center">
        {status === 'loading' && (
          <>
            <div className="w-16 h-16 bg-navy/5 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <svg className="animate-spin w-7 h-7 text-navy" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            </div>
            <h2 className="font-display text-2xl font-semibold text-navy mb-1">
              Generating Report
            </h2>
            <p className="text-sm text-navy/50">Building your client&apos;s PDF report…</p>
          </>
        )}

        {status === 'downloading' && (
          <>
            <div className="w-16 h-16 bg-teal/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
                className="w-7 h-7 text-teal">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </div>
            <h2 className="font-display text-2xl font-semibold text-navy mb-1">Downloading…</h2>
            <p className="text-sm text-navy/50">Your file should download automatically.</p>
          </>
        )}

        {status === 'complete' && (
          <>
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                className="w-7 h-7 text-emerald-600">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="font-display text-2xl font-semibold text-navy mb-1">
              Download Complete
            </h2>
            <p className="text-sm text-navy/50 mb-6">
              Your report has been downloaded as <span className="font-medium text-navy">{fileName}</span>.
            </p>
            <div className="flex flex-col gap-3">
              {downloadUrl && (
                <a
                  href={downloadUrl}
                  download={fileName}
                  className="inline-flex items-center justify-center gap-2 bg-teal text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-teal-600 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
                    className="w-4 h-4">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Download Again
                </a>
              )}
              <Link
                href={`/dashboard/clients/${clientId}`}
                className="inline-flex items-center justify-center gap-2 border border-sand text-navy/60 px-4 py-2.5 rounded-xl text-sm font-medium hover:text-navy hover:border-navy/20 transition-colors"
              >
                Back to Client
              </Link>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                className="w-7 h-7 text-red-500">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <h2 className="font-display text-2xl font-semibold text-navy mb-1">Export Failed</h2>
            <p className="text-sm text-red-500 mb-6">{errorMessage}</p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setStatus('loading')}
                className="inline-flex items-center justify-center gap-2 bg-teal text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-teal-600 transition-colors"
              >
                Try Again
              </button>
              <Link
                href={`/dashboard/clients/${clientId}`}
                className="inline-flex items-center justify-center gap-2 border border-sand text-navy/60 px-4 py-2.5 rounded-xl text-sm font-medium hover:text-navy hover:border-navy/20 transition-colors"
              >
                Back to Client
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
