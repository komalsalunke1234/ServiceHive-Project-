import React from 'react';
import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.24),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(244,114,182,0.18),_transparent_28%),linear-gradient(160deg,_#020617_0%,_#0f172a_55%,_#111827_100%)] px-4 py-10 text-slate-50 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-7xl items-stretch overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
        <div className="hidden w-[42%] flex-col justify-between bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-600 p-10 text-slate-950 lg:flex">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.35em] text-slate-950/70">Smart Leads CRM</div>
            <h1 className="mt-6 max-w-md text-5xl font-semibold leading-tight">Operational clarity for sales teams that move fast.</h1>
            <p className="mt-6 max-w-md text-base text-slate-950/80">Track every lead, hand off work cleanly, and keep follow-ups in view with a dashboard designed like a modern SaaS product.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm font-medium text-slate-950/80">
            <div className="rounded-3xl bg-white/30 p-4 backdrop-blur">
              Pipeline visibility
            </div>
            <div className="rounded-3xl bg-white/30 p-4 backdrop-blur">
              Role-based access
            </div>
            <div className="rounded-3xl bg-white/30 p-4 backdrop-blur">
              Conversion analytics
            </div>
            <div className="rounded-3xl bg-white/30 p-4 backdrop-blur">
              Notes and follow-ups
            </div>
          </div>
        </div>

        <div className="flex w-full items-center justify-center p-6 lg:w-[58%] lg:p-12">
          <Outlet />
        </div>
      </div>
    </div>
  );
}