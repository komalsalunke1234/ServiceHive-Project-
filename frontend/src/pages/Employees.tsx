import { useContext, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import { AuthContext } from '../context/AuthContext';
import { createUser, deleteUser, fetchUsers, updateUser } from '../api/users';
import { Employee } from '../types';

const employeeSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
  role: z.enum(['admin', 'sales']),
  title: z.string().optional().or(z.literal('')),
  avatar: z.string().optional().or(z.literal('')),
  isActive: z.boolean().default(true)
});

type EmployeeFormValues = z.infer<typeof employeeSchema>;

export default function Employees() {
  const auth = useContext(AuthContext);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [showForm, setShowForm] = useState(false);

  const defaultValues = useMemo<EmployeeFormValues>(() => ({
    name: editing?.name || '',
    email: editing?.email || '',
    password: '',
    role: editing?.role || 'sales',
    title: editing?.title || '',
    avatar: editing?.avatar || '',
    isActive: editing?.isActive ?? true
  }), [editing]);

  const { register, reset, handleSubmit, formState: { errors, isSubmitting } } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues
  });

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await fetchUsers();
      setEmployees(res.data);
    } catch {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  async function submit(values: EmployeeFormValues) {
    try {
      if (editing) {
        await updateUser(editing.id, {
          ...values,
          ...(values.password ? { password: values.password } : {})
        });
        toast.success('Employee updated');
      } else {
        if (!values.password) {
          toast.error('Password is required for new employees');
          return;
        }
        await createUser(values as EmployeeFormValues & { password: string });
        toast.success('Employee created');
      }
      setShowForm(false);
      setEditing(null);
      await loadUsers();
    } catch {
      toast.error('Unable to save employee');
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this employee?')) return;
    try {
      await deleteUser(id);
      toast.success('Employee deleted');
      await loadUsers();
    } catch {
      toast.error('Delete failed');
    }
  }

  if (auth?.user?.role !== 'admin') {
    return (
      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 text-slate-100 shadow-xl backdrop-blur-xl">
        <h3 className="text-xl font-semibold text-white">Employee management is restricted to admins.</h3>
        <p className="mt-2 text-sm text-slate-300">Ask an administrator to assign roles or manage the sales team roster.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-slate-400">Employees</div>
          <h3 className="mt-2 text-2xl font-semibold text-white">Team directory and role management</h3>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="rounded-2xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300"
        >
          Add employee
        </button>
      </div>

      <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/60 shadow-xl backdrop-blur-xl">
        <table className="min-w-full divide-y divide-white/10 text-left text-sm text-slate-100">
          <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-slate-400">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr><td className="px-6 py-8 text-center text-slate-300" colSpan={5}>Loading employees...</td></tr>
            ) : employees.length === 0 ? (
              <tr><td className="px-6 py-8 text-center text-slate-300" colSpan={5}>No employees found.</td></tr>
            ) : employees.map((employee) => (
              <tr key={employee.id} className="transition hover:bg-white/5">
                <td className="px-6 py-4">
                  <div className="font-medium text-white">{employee.name}</div>
                  <div className="text-xs text-slate-400">{employee.email}</div>
                </td>
                <td className="px-6 py-4 capitalize text-slate-200">{employee.role}</td>
                <td className="px-6 py-4 text-slate-200">{employee.title || '—'}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${employee.isActive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
                    {employee.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    className="mr-3 font-semibold text-cyan-300 hover:text-cyan-200"
                    onClick={() => { setEditing(employee); setShowForm(true); }}
                  >
                    Edit
                  </button>
                  <button className="font-semibold text-rose-300 hover:text-rose-200" onClick={() => handleDelete(employee.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal onClose={() => { setShowForm(false); setEditing(null); }} title={editing ? 'Edit Employee' : 'Add Employee'}>
          <form onSubmit={handleSubmit(submit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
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

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">Password {editing ? '(optional)' : ''}</span>
                <input {...register('password')} type="password" className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none" />
                {errors.password && <span className="mt-1 block text-sm text-rose-300">{errors.password.message}</span>}
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">Role</span>
                <select {...register('role')} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none">
                  <option value="sales">Sales</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">Title</span>
                <input {...register('title')} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none" placeholder="Sales Executive" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">Avatar URL</span>
                <input {...register('avatar')} className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none" placeholder="https://..." />
              </label>
            </div>

            <label className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-slate-200">
              <input type="checkbox" {...register('isActive')} className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-400" />
              Active employee
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="rounded-2xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200">Cancel</button>
              <button disabled={isSubmitting} type="submit" className="rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 disabled:opacity-70">
                {isSubmitting ? 'Saving...' : 'Save employee'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}