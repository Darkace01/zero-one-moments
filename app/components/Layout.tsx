import { Link } from '@tanstack/react-router';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#fdf6e3] text-amber-900">
      <header className="border-b-4 border-amber-800 bg-amber-950 text-amber-100">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <Link
            to="/"
            className="font-mono text-2xl tracking-widest text-amber-300 hover:text-amber-100 transition-colors"
          >
            ◈ ZERO·ONE·MOMENTS ◈
          </Link>
          <nav className="flex gap-4 font-mono text-sm">
            <Link
              to="/"
              className="border-2 border-amber-700 px-3 py-1 hover:bg-amber-800 transition-colors [&.active]:bg-amber-800 [&.active]:text-amber-200"
            >
              GALLERY
            </Link>
            <Link
              to="/albums"
              className="border-2 border-amber-700 px-3 py-1 hover:bg-amber-800 transition-colors [&.active]:bg-amber-800 [&.active]:text-amber-200"
            >
              ALBUMS
            </Link>
          </nav>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>
      <footer className="border-t-4 border-amber-800 bg-amber-950 text-amber-600 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center font-mono text-sm">
          <p>◈ ZERO·ONE·MOMENTS ◈ — A RETRO PHOTO GALLERY</p>
          <p className="mt-1 text-xs">CAPTURED MOMENTS IN TIME</p>
        </div>
      </footer>
    </div>
  );
}
