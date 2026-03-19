'use client'

import { useState } from 'react'

interface Props {
  title: string
  text: string
}

export default function AccordionItem({ title, text }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <li className="border border-sand rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left hover:bg-sand/30 transition-colors"
        aria-expanded={open}
      >
        <span className="text-sm font-medium text-navy">{title}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`w-4 h-4 text-navy/40 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div className="px-4 pb-4 pt-0 border-t border-sand">
          <p className="text-sm text-navy/70 leading-relaxed pt-3">{text}</p>
        </div>
      )}
    </li>
  )
}
