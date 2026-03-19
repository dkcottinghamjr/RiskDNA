'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import type { Question, QuestionResponse } from '@/lib/types'

interface AssessStartData {
  clientName: string
  questions: Question[]
}

type PageState = 'loading' | 'ready' | 'submitting' | 'error'

export default function QuestionsPage() {
  const params = useParams()
  const router = useRouter()
  const token = params.token as string

  const [pageState, setPageState] = useState<PageState>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [clientName, setClientName] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [responses, setResponses] = useState<QuestionResponse[]>([])
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [advancing, setAdvancing] = useState(false)
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const loadedRef = useRef(false)

  // Load questions on mount (only once, guarded against strict mode double-fire)
  useEffect(() => {
    if (loadedRef.current) return
    loadedRef.current = true

    async function loadQuestions() {
      try {
        const res = await fetch(`/api/assess/start?token=${encodeURIComponent(token)}`, {
          cache: 'no-store',
        })
        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          setErrorMessage(body?.error ?? 'Failed to load assessment.')
          setPageState('error')
          return
        }
        const data: AssessStartData = await res.json()
        setQuestions(data.questions)
        setClientName(data.clientName)
        setPageState('ready')
      } catch {
        setErrorMessage('Network error. Please refresh and try again.')
        setPageState('error')
      }
    }
    loadQuestions()
  }, [token])

  // Cleanup advance timer on unmount only
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current)
    }
  }, [])

  // Submit all responses
  const submittedRef = useRef(false)
  const submitAssessment = useCallback(
    async (finalResponses: QuestionResponse[]) => {
      if (submittedRef.current) return
      submittedRef.current = true
      setPageState('submitting')
      try {
        const res = await fetch('/api/assess/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, responses: finalResponses }),
        })

        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          setErrorMessage(body?.error ?? 'Submission failed. Please try again.')
          setPageState('error')
          return
        }

        const result = await res.json()
        sessionStorage.setItem(`riskdna_result_${token}`, JSON.stringify(result))
        router.push(`/assess/${token}/profile`)
      } catch {
        setErrorMessage('Network error during submission. Please try again.')
        setPageState('error')
      }
    },
    [token, router],
  )

  // Handle option selection — auto-advances after brief visual feedback
  const handleSelect = useCallback(
    (optionScore: number, optionIndex: number) => {
      if (advancing || pageState !== 'ready') return
      const question = questions[currentIndex]
      if (!question) return

      setSelectedOption(optionIndex)
      setAdvancing(true)

      const response: QuestionResponse = {
        questionId: question.id,
        dimension: question.dimension,
        rawScore: optionScore,
        weight: question.weight,
        reverseScored: question.reverseScored,
      }

      const newResponses = [...responses, response]
      setResponses(newResponses)

      advanceTimerRef.current = setTimeout(() => {
        setSelectedOption(null)
        setAdvancing(false)

        if (currentIndex + 1 >= questions.length) {
          submitAssessment(newResponses)
        } else {
          setCurrentIndex((i) => i + 1)
        }
      }, 380)
    },
    [advancing, pageState, questions, currentIndex, responses, submitAssessment],
  )

  // Go back to previous question
  const handleBack = useCallback(() => {
    if (advancing || currentIndex === 0) return
    // Remove the last response and go back
    setResponses((prev) => prev.slice(0, -1))
    setCurrentIndex((i) => i - 1)
    setSelectedOption(null)
  }, [advancing, currentIndex])

  // Keyboard navigation
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (pageState !== 'ready' || advancing) return
      const question = questions[currentIndex]
      if (!question) return

      const opts = question.options
      const num = parseInt(e.key)
      if (num >= 1 && num <= opts.length) {
        handleSelect(opts[num - 1].score, num - 1)
        return
      }
      // Left arrow or Backspace to go back
      if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
        handleBack()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pageState, advancing, questions, currentIndex, handleSelect, handleBack])

  // ── Loading ────────────────────────────────────────────────────────────────
  if (pageState === 'loading') {
    return (
      <AssessShell>
        <div className="flex flex-col items-center justify-center py-24">
          <svg className="animate-spin w-8 h-8 text-white/50 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <p className="text-white/50 text-sm">Loading your assessment…</p>
        </div>
      </AssessShell>
    )
  }

  // ── Submitting ────────────────────────────────────────────────────────────
  if (pageState === 'submitting') {
    return (
      <AssessShell>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <svg className="animate-spin w-8 h-8 text-teal mb-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <h2 className="font-display text-2xl font-semibold text-white mb-2">
            Analysing your responses
          </h2>
          <p className="text-white/50 text-sm">Building your personalised risk profile…</p>
        </div>
      </AssessShell>
    )
  }

  // ── Error ─────────────────────────────────────────────────────────────────
  if (pageState === 'error') {
    return (
      <AssessShell>
        <div className="flex flex-col items-center justify-center py-24 text-center max-w-sm mx-auto">
          <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center mb-5">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
              className="w-6 h-6 text-red-400">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <h2 className="font-display text-2xl font-semibold text-white mb-2">Something went wrong</h2>
          <p className="text-white/50 text-sm mb-6">{errorMessage}</p>
          <button
            onClick={() => { setPageState('loading'); setCurrentIndex(0); setResponses([]); loadedRef.current = false; submittedRef.current = false }}
            className="bg-teal text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-teal-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </AssessShell>
    )
  }

  // ── Ready ─────────────────────────────────────────────────────────────────
  const question = questions[currentIndex]
  const progress = Math.round(((currentIndex) / questions.length) * 100)

  return (
    <AssessShell clientName={clientName}>
      {/* Progress */}
      <div className="mb-8 sm:mb-10">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-white/40 font-medium">
            {currentIndex + 1} of {questions.length}
          </span>
          <span className="text-xs text-white/40">{progress}% complete</span>
        </div>
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-1 bg-teal rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div key={currentIndex}>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white leading-snug mb-8">
          {question.text}
        </h2>

        {/* Options */}
        <ul className="space-y-3" role="listbox" aria-label="Answer options">
          {question.options.map((option, i) => {
            const isSelected = selectedOption === i
            return (
              <li key={i} role="option" aria-selected={isSelected}>
                <button
                  onClick={() => handleSelect(option.score, i)}
                  disabled={advancing}
                  className={`w-full text-left px-5 py-4 rounded-2xl border text-sm sm:text-base transition-all duration-150 ${
                    isSelected
                      ? 'bg-teal border-teal text-white shadow-lg shadow-teal/20 scale-[1.01]'
                      : 'bg-white/[0.07] border-white/10 text-white/80 hover:bg-white/[0.12] hover:border-white/20 hover:text-white active:scale-[0.99]'
                  } disabled:cursor-not-allowed`}
                >
                  <span className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-white/10 text-white/40'
                    }`}>
                      {i + 1}
                    </span>
                    {option.label}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        {/* Navigation footer */}
        <div className="flex items-center justify-between mt-8">
          {currentIndex > 0 ? (
            <button
              onClick={handleBack}
              disabled={advancing}
              className="flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-colors disabled:opacity-30"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                className="w-4 h-4">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              Back
            </button>
          ) : (
            <span />
          )}
          <p className="text-white/25 text-xs">
            Press <kbd className="font-mono">1</kbd>–<kbd className="font-mono">{question.options.length}</kbd> to select
            {currentIndex > 0 && <> · <kbd className="font-mono">←</kbd> to go back</>}
          </p>
        </div>
      </div>
    </AssessShell>
  )
}

// ─── Shell layout ─────────────────────────────────────────────────────────────

function AssessShell({
  children,
  clientName,
}: {
  children: React.ReactNode
  clientName?: string
}) {
  return (
    <div className="min-h-screen bg-navy flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
        <span className="font-display text-xl font-light text-white/70 tracking-widest">
          RiskDNA
        </span>
        {clientName && (
          <span className="text-xs text-white/35 font-medium hidden sm:block">
            {clientName}
          </span>
        )}
      </header>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-lg">{children}</div>
      </div>
    </div>
  )
}
