import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Employee, ILead, LeadPriority, LeadSource, LeadStatus } from '../types'
import Modal from '../components/Modal'

const leadSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().optional().or(z.literal('')),
  company: z.string().optional().or(z.literal('')),
  source: z.enum(['Website', 'Instagram', 'Referral', 'Cold Call', 'LinkedIn', 'Email', 'Other']),
  status: z.enum(['New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost']),
  priority: z.enum(['Low', 'Medium', 'High']),
  assignedTo: z.string().optional().or(z.literal('')),
  followUpDate: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal(''))
})

type LeadFormValues = z.infer<typeof leadSchema>

interface Props {
  initial?: ILead | null;
  employees?: Employee[];
  onCancel: () => void;
  onSave: (data: Partial<ILead>) => Promise<void>;
}

function toDateTimeLocal(value?: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const offset = date.getTimezoneOffset()
  const local = new Date(date.getTime() - offset * 60 * 1000)
  return local.toISOString().slice(0, 16)
}

export default function LeadForm({ initial, employees = [], onCancel, onSave }: Props) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: initial?.name || '',
      email: initial?.email || '',
      phone: initial?.phone || '',
      company: initial?.company || '',
      source: initial?.source || 'Website',
      status: initial?.status || 'New',
      priority: initial?.priority || 'Medium',
      assignedTo: typeof initial?.assignedTo === 'string' ? initial.assignedTo : initial?.assignedTo?.id || '',
      followUpDate: toDateTimeLocal(initial?.followUpDate),
      notes: typeof initial?.notes === 'string' ? initial.notes : ''
    }
  })

  useEffect(() => {
    reset({
      name: initial?.name || '',
      email: initial?.email || '',
      phone: initial?.phone || '',
      company: initial?.company || '',
      source: initial?.source || 'Website',
      status: initial?.status || 'New',
      priority: initial?.priority || 'Medium',
      assignedTo: typeof initial?.assignedTo === 'string' ? initial.assignedTo : initial?.assignedTo?.id || '',
      followUpDate: toDateTimeLocal(initial?.followUpDate),
      notes: typeof initial?.notes === 'string' ? initial.notes : ''
    })
  }, [initial, reset])

  async function submit(values: LeadFormValues) {
    await onSave({
      name: values.name,
      email: values.email,
      phone: values.phone || undefined,
      company: values.company || undefined,
      source: values.source as LeadSource,
      status: values.status as LeadStatus,
      priority: values.priority as LeadPriority,
      assignedTo: values.assignedTo || undefined,
      followUpDate: values.followUpDate ? new Date(values.followUpDate).toISOString() : undefined,
      notes: values.notes || undefined
    })
  }

  return (
    <Modal onClose={onCancel} title={initial ? 'Edit Lead' : 'Create Lead'}>
      <form onSubmit={handleSubmit(submit)} className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-200">Name</span>
            <input {...register('name')} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none" />
            {errors.name && <span className="mt-1 block text-sm text-rose-300">{errors.name.message}</span>}
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-200">Email</span>
            <input {...register('email')} type="email" className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none" />
            {errors.email && <span className="mt-1 block text-sm text-rose-300">{errors.email.message}</span>}
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-200">Phone</span>
            <input {...register('phone')} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-200">Company</span>
            <input {...register('company')} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none" />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-200">Status</span>
            <select {...register('status')} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none">
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Interested">Interested</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Converted">Converted</option>
              <option value="Lost">Lost</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-200">Priority</span>
            <select {...register('priority')} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none">
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </label>
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-medium text-slate-200">Source</span>
            <select {...register('source')} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none">
              <option value="Website">Website</option>
              <option value="Instagram">Instagram</option>
              <option value="Referral">Referral</option>
              <option value="Cold Call">Cold Call</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Email">Email</option>
              <option value="Other">Other</option>
            </select>
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-200">Assign to</span>
            <select {...register('assignedTo')} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none">
              <option value="">Unassigned</option>
              {employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-200">Follow-up</span>
            <input {...register('followUpDate')} type="datetime-local" className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none" />
          </label>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-200">Notes</span>
          <textarea {...register('notes')} rows={4} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none" placeholder="Context, objections, next steps..." />
        </label>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onCancel} className="rounded-2xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 disabled:opacity-70">
            {isSubmitting ? 'Saving...' : 'Save lead'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
