import React, { useContext } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { AuthContext } from './context/AuthContext'

export default function App(){
  const auth = useContext(AuthContext);
  const nav = useNavigate();

  function handleLogout(){
    auth?.logout();
    nav('/');
  }

  const navigation = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/leads', label: 'Leads' },
    ...(auth?.user?.role === 'admin' ? [{ to: '/employees', label: 'Employees' }] : [])
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0.96),_rgba(2,6,23,1))] text-slate-50">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="border-b border-white/10 bg-white/5 px-6 py-6 backdrop-blur-xl lg:border-b-0 lg:border-r lg:border-white/10">
          <div className="mb-10">
            <div className="text-xs uppercase tracking-[0.35em] text-cyan-300/80">Smart Leads</div>
            <h1 className="mt-2 text-2xl font-semibold text-white">Sales CRM</h1>
            <p className="mt-2 text-sm text-slate-300">Pipeline visibility, team handoff, and follow-up tracking in one command center.</p>
          </div>

          <nav className="space-y-2">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/20' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-4">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Signed in as</div>
            <div className="mt-2 text-lg font-semibold text-white">{auth?.user?.name || auth?.user?.email}</div>
            <div className="mt-1 text-sm text-slate-300">{auth?.user?.role || 'sales'}</div>
            <button
              onClick={handleLogout}
              className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400"
            >
              Logout
            </button>
          </div>
        </aside>

        <main className="px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="mb-6 flex items-center justify-between rounded-3xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-xl">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Workspace</p>
                <h2 className="mt-1 text-xl font-semibold text-white">Smart Leads Dashboard</h2>
              </div>
              <div className="rounded-full border border-white/10 bg-emerald-400/10 px-3 py-1 text-sm text-emerald-300">
                {auth?.token ? 'Authenticated' : 'Guest'}
              </div>
            </div>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
