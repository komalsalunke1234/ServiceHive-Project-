import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DashboardCharts, DashboardStats, FollowUp } from '../types'
import { fetchLeadCharts, fetchLeadStats } from '../api/leads'
import { fetchTodaysFollowUps, fetchUpcomingFollowUps } from '../api/followups'

export default function Dashboard(){
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [charts, setCharts] = useState<DashboardCharts | null>(null);
  const [todayFollowUps, setTodayFollowUps] = useState<FollowUp[]>([]);
  const [upcomingFollowUps, setUpcomingFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    (async ()=>{
      try{
        const [statsResponse, chartsResponse, todayResponse, upcomingResponse] = await Promise.all([
          fetchLeadStats(),
          fetchLeadCharts(),
          fetchTodaysFollowUps(),
          fetchUpcomingFollowUps()
        ]);
        setStats(statsResponse.data);
        setCharts(chartsResponse.data);
        setTodayFollowUps(todayResponse.data);
        setUpcomingFollowUps(upcomingResponse.data);
      }catch(err){
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    })();
  },[]);

  const statCards = [
    { label: 'Total leads', value: stats?.total || 0, tone: 'cyan' },
    { label: 'Converted', value: stats?.converted || 0, tone: 'emerald' },
    { label: 'Active', value: stats?.active || 0, tone: 'amber' },
    { label: 'Overdue follow-ups', value: stats?.overdueFollowUps || 0, tone: 'rose' }
  ];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className="glass-panel p-5">
            <div className="text-xs uppercase tracking-[0.25em] text-slate-400">{card.label}</div>
            <div className={`mt-4 text-4xl font-semibold ${card.tone === 'cyan' ? 'text-cyan-300' : card.tone === 'emerald' ? 'text-emerald-300' : card.tone === 'amber' ? 'text-amber-300' : 'text-rose-300'}`}>
              {loading ? '—' : card.value}
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="glass-panel p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Lead pipeline</div>
              <h3 className="mt-1 text-xl font-semibold text-white">Status distribution and conversion trend</h3>
            </div>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-72 rounded-3xl border border-white/10 bg-slate-950/60 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts?.byStatus || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16 }} />
                  <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                    {(charts?.byStatus || []).map((entry, index) => <Cell key={`status-${entry.name}-${index}`} fill={['#22d3ee', '#38bdf8', '#34d399', '#f59e0b', '#fb7185'][index % 5]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="h-72 rounded-3xl border border-white/10 bg-slate-950/60 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={charts?.bySource || []} dataKey="value" nameKey="name" outerRadius={100} innerRadius={60} paddingAngle={4}>
                    {(charts?.bySource || []).map((entry, index) => <Cell key={`source-${entry.name}-${index}`} fill={['#67e8f9', '#38bdf8', '#818cf8', '#f472b6', '#f59e0b'][index % 5]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16 }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-6 h-72 rounded-3xl border border-white/10 bg-slate-950/60 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.monthlyConversions || []}>
                <defs>
                  <linearGradient id="conversionFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16 }} />
                <Area type="monotone" dataKey="value" stroke="#22d3ee" fill="url(#conversionFill)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-6">
            <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Today</div>
            <h3 className="mt-1 text-xl font-semibold text-white">Follow-ups due now</h3>
            <div className="mt-4 space-y-3">
              {todayFollowUps.length === 0 ? <p className="text-sm text-slate-400">No follow-ups scheduled for today.</p> : todayFollowUps.map((item) => (
                <div key={item._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="font-medium text-white">{item.createdBy?.name || 'Team member'}</div>
                  <div className="text-sm text-slate-300">{new Date(item.scheduledFor).toLocaleString()}</div>
                  <div className="mt-2 text-sm text-slate-400">{item.reminder || 'No reminder text'}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel p-6">
            <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Upcoming</div>
            <h3 className="mt-1 text-xl font-semibold text-white">Next 7 days</h3>
            <div className="mt-4 space-y-3">
              {upcomingFollowUps.length === 0 ? <p className="text-sm text-slate-400">No upcoming follow-ups.</p> : upcomingFollowUps.map((item) => (
                <div key={item._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="font-medium text-white">{new Date(item.scheduledFor).toLocaleDateString()}</div>
                  <div className="text-sm text-slate-300">{item.reminder || 'Follow-up reminder'}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel p-6">
            <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Funnel</div>
            <h3 className="mt-1 text-xl font-semibold text-white">Pipeline progression</h3>
            <div className="mt-4 h-72 rounded-3xl border border-white/10 bg-slate-950/60 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts?.funnel || []} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis type="number" stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} width={90} />
                  <Tooltip contentStyle={{ background: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16 }} />
                  <Bar dataKey="value" radius={[0, 12, 12, 0]} fill="#22d3ee" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
