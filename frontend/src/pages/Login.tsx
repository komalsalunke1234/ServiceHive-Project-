import { useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login(){
  const auth = useContext(AuthContext)!;
  const nav = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  });

  async function submit(values: LoginFormValues){
    try {
      await auth.login(values.email, values.password);
      toast.success('Welcome back');
      nav('/dashboard');
    } catch {
      toast.error('Login failed. Check your credentials.');
    }
  }

  return (
    <div className="w-full max-w-md rounded-[1.75rem] border border-white/10 bg-slate-950/70 p-8 text-white shadow-2xl shadow-cyan-950/30 backdrop-blur-xl sm:p-10">
      <div className="mb-8">
        <div className="text-xs uppercase tracking-[0.35em] text-cyan-300/80">Access Portal</div>
        <h2 className="mt-3 text-3xl font-semibold">Sign in to your workspace</h2>
        <p className="mt-2 text-sm text-slate-300">Use your sales credentials to continue into the dashboard.</p>
      </div>

      <form onSubmit={handleSubmit(submit)} className="space-y-5">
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
            placeholder="••••••••"
          />
          {errors.password && <span className="mt-2 block text-sm text-rose-300">{errors.password.message}</span>}
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center rounded-2xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-sm text-slate-300">
        New here? <Link to="/register" className="font-semibold text-cyan-300 hover:text-cyan-200">Create an account</Link>
      </p>
    </div>
  )
}
