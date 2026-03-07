import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { authClient } from '../lib/auth-client';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);

    const result = await authClient.signIn.email({
      email: data.email,
      password: data.password,
    });

    if (result.error) {
      toast.error(result.error.message || 'Invalid credentials');
      setLoading(false);
    } else {
      toast.success('Login successful! Redirecting...');
      // Small delay to let the toast be seen
      setTimeout(() => {
        navigate({ to: '/admin' });
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen bg-amber-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-mono text-3xl tracking-widest text-amber-300">◈ ADMIN ◈</h1>
          <p className="font-mono text-sm text-amber-600 mt-2">ZERO·ONE·MOMENTS</p>
        </div>

        <div className="border-4 border-amber-700 bg-amber-900 shadow-[8px_8px_0px_#78350f] p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="email" className="font-mono text-xs text-amber-400 block mb-1">
                EMAIL
              </label>
              <input
                id="email"
                type="email"
                {...register('email')}
                className={`w-full bg-amber-950 border-2 ${
                  errors.email ? 'border-red-500' : 'border-amber-700'
                } text-amber-100 font-mono px-3 py-2 focus:outline-none focus:border-amber-400`}
              />
              {errors.email && (
                <p className="text-red-400 font-mono text-[10px] mt-1 uppercase">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="password" className="font-mono text-xs text-amber-400 block mb-1">
                PASSWORD
              </label>
              <input
                id="password"
                type="password"
                {...register('password')}
                className={`w-full bg-amber-950 border-2 ${
                  errors.password ? 'border-red-500' : 'border-amber-700'
                } text-amber-100 font-mono px-3 py-2 focus:outline-none focus:border-amber-400`}
              />
              {errors.password && (
                <p className="text-red-400 font-mono text-[10px] mt-1 uppercase">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-700 border-2 border-amber-500 text-amber-100 font-mono py-2 hover:bg-amber-600 transition-colors disabled:opacity-50"
            >
              {loading ? 'AUTHENTICATING...' : 'ENTER CONSOLE'}
            </button>

            <div className="text-center pt-2">
              <Link
                to="/signup"
                className="font-mono text-xs text-amber-500 hover:text-amber-300 underline"
              >
                NEED AN ACCOUNT? SIGNUP
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
