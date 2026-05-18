import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import Modal from '../components/Modal'
import { addLeadNote, scheduleFollowUp } from '../api/leads'
import { Employee, FollowUp, ILead, LeadNote } from '../types'

const noteSchema = z.object({
  message: z.string().min(2, 'Add a meaningful note'),
  type: z.enum(['note', 'call', 'meeting', 'email'])
})

const followUpSchema = z.object({
  scheduledFor: z.string().min(1, 'Choose a follow-up date'),
  reminder: z.string().optional().or(z.literal(''))
})

type NoteFormValues = z.infer<typeof noteSchema>
type FollowUpFormValues = z.infer<typeof followUpSchema>

interface Props {
  lead: ILead
  employees?: Employee[]
  onClose: () => void
  onChanged?: (lead: ILead) => Promise<void> | void
}

function asNoteList(notes: ILead['notes']): LeadNote[] {
  return Array.isArray(notes) ? notes : []
}

function asFollowUpList(followUps: ILead['followUps']): FollowUp[] {
  return Array.isArray(followUps) ? followUps : []
}

export default function LeadDetail({ lead, onClose, onChanged }: Props) {
  const [detail, setDetail] = useState<ILead>(lead)
  const noteList = useMemo(() => asNoteList(detail.notes), [detail.notes])
  const followUpList = useMemo(() => asFollowUpList(detail.followUps), [detail.followUps])

  useEffect(() => {
    setDetail(lead)
  }, [lead])

  const noteForm = useForm<NoteFormValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: { message: '', type: 'note' }
  })

  const followUpForm = useForm<FollowUpFormValues>({
    resolver: zodResolver(followUpSchema),
    defaultValues: { scheduledFor: '', reminder: '' }
  })

  async function submitNote(values: NoteFormValues) {
    if (!detail._id) return
    try {
      const response = await addLeadNote(detail._id, values.message, values.type)
      const nextNotes = [response.data, ...noteList]
      const nextLead = { ...detail, notes: nextNotes } as ILead
      setDetail(nextLead)
      noteForm.reset()
      await onChanged?.(nextLead)
      toast.success('Note added')
    } catch {
      toast.error('Unable to add note')
    }
  }

  async function submitFollowUp(values: FollowUpFormValues) {
    if (!detail._id) return
    try {
      const response = await scheduleFollowUp(detail._id, { scheduledFor: new Date(values.scheduledFor).toISOString(), reminder: values.reminder || undefined })
      const nextLead = { ...detail, followUps: [response.data, ...followUpList], followUpDate: new Date(values.scheduledFor).toISOString() } as ILead
      setDetail(nextLead)
      followUpForm.reset({ scheduledFor: '', reminder: '' })
      await onChanged?.(nextLead)
      toast.success('Follow-up scheduled')
    } catch {
      toast.error('Unable to schedule follow-up')
    }
  }

  return (
    <Modal onClose={onClose} title="Lead details">
      <div className="space-y-6">
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
            <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Lead profile</div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h3 className="text-2xl font-semibold text-white">{detail.name}</h3>
              <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300">{detail.status}</span>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${detail.priority === 'High' ? 'bg-rose-500/15 text-rose-300' : detail.priority === 'Medium' ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'}`}>{detail.priority}</span>
            </div>

            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><dt className="text-xs uppercase tracking-[0.2em] text-slate-400">Email</dt><dd className="mt-1 text-slate-100">{detail.email}</dd></div>
              <div><dt className="text-xs uppercase tracking-[0.2em] text-slate-400">Phone</dt><dd className="mt-1 text-slate-100">{detail.phone || '—'}</dd></div>
              <div><dt className="text-xs uppercase tracking-[0.2em] text-slate-400">Company</dt><dd className="mt-1 text-slate-100">{detail.company || '—'}</dd></div>
              <div><dt className="text-xs uppercase tracking-[0.2em] text-slate-400">Source</dt><dd className="mt-1 text-slate-100">{detail.source}</dd></div>
              <div><dt className="text-xs uppercase tracking-[0.2em] text-slate-400">Assigned to</dt><dd className="mt-1 text-slate-100">{typeof detail.assignedTo === 'string' ? detail.assignedTo : detail.assignedTo?.name || 'Unassigned'}</dd></div>
              <div><dt className="text-xs uppercase tracking-[0.2em] text-slate-400">Follow-up</dt><dd className="mt-1 text-slate-100">{detail.followUpDate ? new Date(detail.followUpDate).toLocaleString() : '—'}</dd></div>
            </dl>

            <div className="mt-5 rounded-3xl border border-white/10 bg-slate-950/70 p-4 text-sm text-slate-300">
              {typeof detail.notes === 'string' ? detail.notes : 'Use the note form to capture communication history and next steps.'}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
              <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Communication</div>
              <form onSubmit={noteForm.handleSubmit(submitNote)} className="mt-4 space-y-4">
                <textarea {...noteForm.register('message')} rows={4} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none" placeholder="Add a note, call summary, or meeting recap..." />
                {noteForm.formState.errors.message && <div className="text-sm text-rose-300">{noteForm.formState.errors.message.message}</div>}
                <select {...noteForm.register('type')} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none">
                  <option value="note">Note</option>
                  <option value="call">Call</option>
                  <option value="meeting">Meeting</option>
                  <option value="email">Email</option>
                </select>
                <button type="submit" className="w-full rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950">Add note</button>
              </form>
            </div>

            <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
              <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Schedule follow-up</div>
              <form onSubmit={followUpForm.handleSubmit(submitFollowUp)} className="mt-4 space-y-4">
                <input {...followUpForm.register('scheduledFor')} type="datetime-local" className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none" />
                <input {...followUpForm.register('reminder')} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none" placeholder="Reminder text" />
                <button type="submit" className="w-full rounded-2xl border border-cyan-300/30 bg-cyan-400/10 px-4 py-3 text-sm font-semibold text-cyan-300">Schedule follow-up</button>
              </form>
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
            <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Notes history</div>
            <div className="mt-4 space-y-3">
              {noteList.length === 0 ? <p className="text-sm text-slate-400">No notes yet.</p> : noteList.map((item) => (
                <article key={item._id} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-white/10 px-2 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">{item.type}</span>
                    <span className="text-xs text-slate-400">{item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-100">{item.message}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
            <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Follow-up history</div>
            <div className="mt-4 space-y-3">
              {followUpList.length === 0 ? <p className="text-sm text-slate-400">No follow-ups yet.</p> : followUpList.map((item) => (
                <article key={item._id} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-cyan-400/10 px-2 py-1 text-xs uppercase tracking-[0.2em] text-cyan-300">{item.status}</span>
                    <span className="text-xs text-slate-400">{new Date(item.scheduledFor).toLocaleString()}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-100">{item.reminder || 'Follow-up scheduled'}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </Modal>
  )
}
