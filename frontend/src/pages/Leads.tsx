import { useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { AuthContext } from '../context/AuthContext'
import { Employee, ILead } from '../types'
import { assignLead, createLead, deleteLead, exportLeads, fetchLeads, getLead, updateLead } from '../api/leads'
import { fetchUsers } from '../api/users'
import LeadForm from './LeadForm'
import LeadDetail from './LeadDetail'

function formatAssignee(lead: ILead) {
  if (!lead.assignedTo) return 'Unassigned'
  if (typeof lead.assignedTo === 'string') return lead.assignedTo
  return lead.assignedTo.name || lead.assignedTo.email || 'Assigned'
}

const defaultFilters = {
  search: '',
  status: '',
  priority: '',
  source: '',
  assignedTo: ''
}

export default function LeadsPage() {
  const auth = useContext(AuthContext)
  const [leads, setLeads] = useState<ILead[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingLead, setEditingLead] = useState<ILead | null>(null)
  const [viewingLead, setViewingLead] = useState<ILead | null>(null)
  const [filters, setFilters] = useState(defaultFilters)

  const filterParams = useMemo(() => ({
    page,
    limit,
    search: filters.search || undefined,
    status: filters.status || undefined,
    priority: filters.priority || undefined,
    source: filters.source || undefined,
    assignedTo: filters.assignedTo || undefined,
    sortBy: 'createdAt',
    sortDir: 'desc'
  }), [page, limit, filters])

  async function loadEmployees() {
    if (auth?.user?.role !== 'admin') return
    try {
      const response = await fetchUsers()
      setEmployees(response.data)
    } catch {
      // ignore employee list failures for non-admin contexts
    }
  }

  async function loadLeads() {
    setLoading(true)
    try {
      const response = await fetchLeads(filterParams)
      setLeads(response.data.data)
      setPage(response.data.meta.page)
      setTotalPages(response.data.meta.totalPages)
    } catch {
      toast.error('Failed to load leads')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const handle = window.setTimeout(() => {
      void loadLeads()
    }, 250)
    return () => window.clearTimeout(handle)
  }, [filterParams])

  useEffect(() => {
    void loadEmployees()
  }, [auth?.user?.role])

  async function handleSave(data: Partial<ILead>) {
    try {
      if (editingLead?._id) {
        await updateLead(editingLead._id, data)
        toast.success('Lead updated')
      } else {
        await createLead(data)
        toast.success('Lead created')
      }
      setShowForm(false)
      setEditingLead(null)
      await loadLeads()
    } catch {
      toast.error('Unable to save lead')
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this lead?')) return
    try {
      await deleteLead(id)
      toast.success('Lead deleted')
      await loadLeads()
    } catch {
      toast.error('Delete failed')
    }
  }

  async function openLead(id: string) {
    try {
      const response = await getLead(id)
      setViewingLead(response.data)
    } catch {
      toast.error('Unable to open lead')
    }
  }

  async function handleExport() {
    try {
      const response = await exportLeads({
        search: filters.search || undefined,
        status: filters.status || undefined,
        priority: filters.priority || undefined,
        source: filters.source || undefined,
        assignedTo: filters.assignedTo || undefined
      })
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' })
      const url = window.URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'leads.csv'
      anchor.click()
      window.URL.revokeObjectURL(url)
      toast.success('Export ready')
    } catch {
      toast.error('Export failed')
    }
  }

  async function handleAssignLead(id: string, assignedTo: string) {
    try {
      await assignLead(id, assignedTo)
      toast.success('Lead assigned')
      await loadLeads()
    } catch {
      toast.error('Assignment failed')
    }
  }

  return (
    <div className="space-y-6">
      <section className="glass-panel p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Leads</div>
            <h3 className="mt-1 text-2xl font-semibold text-white">Search, filter, assign, and convert.</h3>
            <p className="mt-2 text-sm text-slate-300">Manage your pipeline with pagination, assignment control, and quick lead details.</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={handleExport} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10">Export CSV</button>
            <button onClick={() => { setEditingLead(null); setShowForm(true); }} className="rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300">New lead</button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 lg:grid-cols-5">
          <input value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} placeholder="Search lead" className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none placeholder:text-slate-500" />
          <select aria-label="Filter by status" value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))} className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none">
            <option value="">All status</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Interested">Interested</option>
            <option value="Negotiation">Negotiation</option>
            <option value="Converted">Converted</option>
            <option value="Lost">Lost</option>
          </select>
          <select aria-label="Filter by priority" value={filters.priority} onChange={(event) => setFilters((current) => ({ ...current, priority: event.target.value }))} className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none">
            <option value="">All priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
          <select aria-label="Filter by source" value={filters.source} onChange={(event) => setFilters((current) => ({ ...current, source: event.target.value }))} className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none">
            <option value="">All source</option>
            <option value="Website">Website</option>
            <option value="Instagram">Instagram</option>
            <option value="Referral">Referral</option>
            <option value="Cold Call">Cold Call</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="Email">Email</option>
            <option value="Other">Other</option>
          </select>
          <select aria-label="Filter by employee" value={filters.assignedTo} onChange={(event) => setFilters((current) => ({ ...current, assignedTo: event.target.value }))} className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none">
            <option value="">All employees</option>
            {employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.name}</option>)}
          </select>
        </div>
      </section>

      <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/70 shadow-xl backdrop-blur-xl">
        <table className="min-w-full divide-y divide-white/10 text-left text-sm text-slate-100">
          <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-slate-400">
            <tr>
              <th className="px-6 py-4">Lead</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Priority</th>
              <th className="px-6 py-4">Source</th>
              <th className="px-6 py-4">Assigned to</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr><td colSpan={6} className="px-6 py-10 text-center text-slate-300">Loading leads...</td></tr>
            ) : leads.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-10 text-center text-slate-300">No leads found.</td></tr>
            ) : leads.map((lead) => (
              <tr key={lead._id} className="transition hover:bg-white/5">
                <td className="px-6 py-4">
                  <button onClick={() => void openLead(lead._id!)} className="text-left">
                    <div className="font-semibold text-white">{lead.name}</div>
                    <div className="text-xs text-slate-400">{lead.email} {lead.company ? `• ${lead.company}` : ''}</div>
                  </button>
                </td>
                <td className="px-6 py-4"><span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300">{lead.status}</span></td>
                <td className="px-6 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${lead.priority === 'High' ? 'bg-rose-500/15 text-rose-300' : lead.priority === 'Medium' ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'}`}>{lead.priority}</span></td>
                <td className="px-6 py-4 text-slate-300">{lead.source}</td>
                <td className="px-6 py-4 text-slate-300">
                  {auth?.user?.role === 'admin' && lead._id ? (
                    <select
                      aria-label={`Assign ${lead.name}`}
                      defaultValue={typeof lead.assignedTo === 'string' ? lead.assignedTo : lead.assignedTo?.id || ''}
                      onChange={(event) => void handleAssignLead(lead._id!, event.target.value)}
                      className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-sm text-white outline-none"
                    >
                      <option value="">Unassigned</option>
                      {employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.name}</option>)}
                    </select>
                  ) : (
                    formatAssignee(lead)
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => void openLead(lead._id!)} className="mr-3 font-semibold text-cyan-300 hover:text-cyan-200">View</button>
                  <button onClick={() => { setEditingLead(lead); setShowForm(true); }} className="mr-3 font-semibold text-amber-300 hover:text-amber-200">Edit</button>
                  {auth?.user?.role === 'admin' && (
                    <button onClick={() => void handleDelete(lead._id!)} className="font-semibold text-rose-300 hover:text-rose-200">Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between rounded-[1.5rem] border border-white/10 bg-white/5 px-5 py-4 text-sm text-slate-300">
        <div>Page {page} of {totalPages}</div>
        <div className="flex gap-3">
          <button disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-2xl border border-white/10 px-4 py-2 disabled:opacity-40">Previous</button>
          <button disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)} className="rounded-2xl border border-white/10 px-4 py-2 disabled:opacity-40">Next</button>
        </div>
      </div>

      {showForm && (
        <LeadForm
          initial={editingLead}
          employees={employees}
          onCancel={() => { setShowForm(false); setEditingLead(null); }}
          onSave={handleSave}
        />
      )}

      {viewingLead && (
        <LeadDetail
          lead={viewingLead}
          employees={employees}
          onClose={() => setViewingLead(null)}
          onChanged={async (lead) => {
            setViewingLead(lead)
            await loadLeads()
          }}
        />
      )}
    </div>
  )
}
