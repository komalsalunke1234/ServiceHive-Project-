import React from 'react'

export default function Modal({ isOpen = true, title, children, onClose }: { isOpen?: boolean, title?: string, children: React.ReactNode, onClose: () => void }){
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 py-8 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="w-full max-w-3xl rounded-[1.75rem] border border-white/10 bg-slate-950/95 p-6 text-slate-100 shadow-2xl shadow-slate-950/50 sm:p-8" tabIndex={-1}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>{title && <h2 className="text-2xl font-semibold text-white">{title}</h2>}</div>
          <button onClick={onClose} aria-label="Close" className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:bg-white/5 hover:text-white">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}
