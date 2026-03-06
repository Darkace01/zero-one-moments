import { Link, useNavigate } from '@tanstack/react-router';
import { authClient } from '../../lib/auth-client';

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await authClient.signOut();
    navigate({ to: '/login' });
  };

  return (
    <div className="min-h-screen bg-amber-950 text-amber-100">
      <header className="border-b-4 border-amber-700 bg-amber-900">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <span className="font-mono text-xl tracking-widest text-amber-300">
            ◈ ADMIN CONSOLE ◈
          </span>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="font-mono text-sm text-amber-400 hover:text-amber-200 border border-amber-700 px-2 py-1"
            >
              ← GALLERY
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="font-mono text-sm border-2 border-amber-700 px-3 py-1 hover:bg-amber-800 transition-colors"
            >
              SIGN OUT
            </button>
          </div>
        </div>
      </header>
      <div className="max-w-7xl mx-auto flex">
        <nav className="w-48 min-h-[calc(100vh-73px)] border-r-4 border-amber-800 p-4">
          <ul className="space-y-2 font-mono text-sm">
            <li>
              <Link
                to="/admin"
                className="block px-3 py-2 hover:bg-amber-800 border border-transparent hover:border-amber-700 transition-all [&.active]:bg-amber-800 [&.active]:border-amber-700"
              >
                DASHBOARD
              </Link>
            </li>
            <li>
              <Link
                to="/admin/albums"
                className="block px-3 py-2 hover:bg-amber-800 border border-transparent hover:border-amber-700 transition-all [&.active]:bg-amber-800 [&.active]:border-amber-700"
              >
                ALBUMS
              </Link>
            </li>
            <li>
              <Link
                to="/admin/featured"
                className="block px-3 py-2 hover:bg-amber-800 border border-transparent hover:border-amber-700 transition-all [&.active]:bg-amber-800 [&.active]:border-amber-700"
              >
                FEATURED
              </Link>
            </li>
            <li>
              <Link
                to="/admin/settings"
                className="block px-3 py-2 hover:bg-amber-800 border border-transparent hover:border-amber-700 transition-all [&.active]:bg-amber-800 [&.active]:border-amber-700"
              >
                SETTINGS
              </Link>
            </li>
          </ul>
        </nav>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
