import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'

const registerSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register(){
  const auth = useContext(AuthContext)!;
  const nav = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' }
  });

  async function submit(values: RegisterFormValues){
    try {
      await auth.register(values.email, values.password, values.name);
      toast.success('Account created');
      nav('/dashboard');
    } catch {
      toast.error('Registration failed');
    }
  }

  return (
    <div className="w-full max-w-md rounded-[1.75rem] border border-white/10 bg-slate-950/70 p-8 text-white shadow-2xl shadow-cyan-950/30 backdrop-blur-xl sm:p-10">
      <div className="mb-8">
        <div className="text-xs uppercase tracking-[0.35em] text-cyan-300/80">Create Account</div>
        <h2 className="mt-3 text-3xl font-semibold">Join the sales workspace</h2>
        <p className="mt-2 text-sm text-slate-300">Set up your profile to start managing leads and follow-ups.</p>
      </div>

      <form onSubmit={handleSubmit(submit)} className="space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-200">Name</span>
          <input
            {...register('name')}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/70 focus:bg-white/10"
            placeholder="Taylor Morgan"
          />
          {errors.name && <span className="mt-2 block text-sm text-rose-300">{errors.name.message}</span>}
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-200">Email</span>
          <input
            {...register('email')}
            type="email"
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/70 focus:bg-white/10"
            placeholder="you@company.com"
          />
          {errors.email && <span className="mt-2 block text-sm text-rose-300">{errors.email.message}</span>}
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-200">Password</span>
          <input
            {...register('password')}
            type="password"
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/70 focus:bg-white/10"
            placeholder="Create a strong password"
          />
          {errors.password && <span className="mt-2 block text-sm text-rose-300">{errors.password.message}</span>}
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center rounded-2xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </div>
  )
}
