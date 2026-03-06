import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { authClient } from '../lib/auth-client';

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await authClient.signIn.email({ email, password });

    if (result.error) {
      setError(result.error.message || 'Invalid credentials');
      setLoading(false);
    } else {
      navigate({ to: '/admin' });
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
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="font-mono text-xs text-amber-400 block mb-1">
                EMAIL
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-amber-950 border-2 border-amber-700 text-amber-100 font-mono px-3 py-2 focus:outline-none focus:border-amber-400"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="font-mono text-xs text-amber-400 block mb-1">
                PASSWORD
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-amber-950 border-2 border-amber-700 text-amber-100 font-mono px-3 py-2 focus:outline-none focus:border-amber-400"
                required
              />
            </div>

            {error && (
              <p className="font-mono text-xs text-red-400 border border-red-800 px-3 py-2 bg-red-950">
                ERROR: {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-700 border-2 border-amber-500 text-amber-100 font-mono py-2 hover:bg-amber-600 transition-colors disabled:opacity-50"
            >
              {loading ? 'AUTHENTICATING...' : 'ENTER CONSOLE'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
