import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { authClient } from '../lib/auth-client';
import { createServerFn } from '@tanstack/react-start';

const checkAdminEmail = createServerFn({ method: 'GET' })
  .validator((email: string) => z.string().parse(email))
  .handler(async ({ data: email }) => {
    return email === process.env.ADMIN_EMAIL;
  });

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type SignupFormValues = z.infer<typeof signupSchema>;

export const Route = createFileRoute('/signup')({
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: 'Admin',
    },
  });

  const onSubmit = async (data: SignupFormValues) => {
    setLoading(true);
    console.log('Starting signup submission...');

    try {
      console.log('Checking admin email validity...');
      const isAdmin = await checkAdminEmail({ data: data.email });
      console.log('Is admin response:', isAdmin);

      if (!isAdmin) {
        toast.error('Only the administrator email defined in the system is allowed to sign up.');
        setLoading(false);
        return;
      }

      console.log('Calling signUp.email...');
      const result = await authClient.signUp.email({
        email: data.email,
        password: data.password,
        name: data.name,
      });

      console.log('Signup raw result:', result);

      if (result?.error) {
        console.error('Signup error object:', result.error);
        toast.error(result.error.message || 'Signup failed');
        setLoading(false);
      } else {
        toast.success('Account created successfully! Redirecting...');
        setTimeout(() => {
          navigate({ to: '/admin' });
        }, 1500);
      }
    } catch (err: any) {
      console.error('Signup catch block error:', err);
      toast.error(err.message || 'An unexpected error occurred');
      setLoading(false);
    }
  };

  const onFormSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    handleSubmit(onSubmit)(e);
  };

  return (
    <div className="min-h-screen bg-amber-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-mono text-3xl tracking-widest text-amber-300">◈ SIGNUP ◈</h1>
          <p className="font-mono text-sm text-amber-600 mt-2">CREATE ADMIN CONSOLE ACCESS</p>
        </div>

        <div className="border-4 border-amber-700 bg-amber-900 shadow-[8px_8px_0px_#78350f] p-6">
          <form onSubmit={onFormSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="font-mono text-xs text-amber-400 block mb-1">
                NAME
              </label>
              <input
                id="name"
                type="text"
                {...register('name')}
                className={`w-full bg-amber-950 border-2 ${
                  errors.name ? 'border-red-500' : 'border-amber-700'
                } text-amber-100 font-mono px-3 py-2 focus:outline-none focus:border-amber-400`}
                placeholder="Admin"
              />
              {errors.name && (
                <p className="text-red-400 font-mono text-[10px] mt-1 uppercase">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="email" className="font-mono text-xs text-amber-400 block mb-1">
                EMAIL (MUST MATCH ENV)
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
              {loading ? 'CREATING ACCOUNT...' : 'REGISTER ADMIN'}
            </button>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="font-mono text-xs text-amber-500 hover:text-amber-300 underline"
              >
                ALREADY HAVE AN ACCOUNT? LOGIN
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
