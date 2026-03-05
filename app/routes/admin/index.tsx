import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/admin/')({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data: albumsData } = useQuery({
    queryKey: ['admin-albums'],
    queryFn: async () => {
      const res = await fetch('/api/albums');
      if (!res.ok) return { albums: [] };
      return res.json();
    },
  });

  const { data: featuredData } = useQuery({
    queryKey: ['featured'],
    queryFn: async () => {
      const res = await fetch('/api/featured');
      if (!res.ok) return { photos: [] };
      return res.json();
    },
  });

  const albumCount = albumsData?.albums?.length || 0;
  const featuredCount = featuredData?.photos?.length || 0;

  return (
    <div>
      <h1 className="font-mono text-2xl text-amber-300 mb-8 tracking-wider">DASHBOARD</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <StatCard label="ACTIVE ALBUMS" value={albumCount} />
        <StatCard label="FEATURED PHOTOS" value={featuredCount} />
        <StatCard label="STATUS" value="ONLINE" isText />
      </div>

      <div className="border-2 border-amber-700 p-4 bg-amber-900/50">
        <h2 className="font-mono text-amber-400 text-sm mb-3">QUICK START</h2>
        <ul className="font-mono text-sm text-amber-300 space-y-2">
          <li>1. Go to SETTINGS → Connect Google Photos</li>
          <li>2. Go to ALBUMS → Add albums to display</li>
          <li>3. Go to FEATURED → Set featured photos for carousel</li>
        </ul>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  isText = false,
}: {
  label: string;
  value: number | string;
  isText?: boolean;
}) {
  return (
    <div className="border-2 border-amber-700 p-4 bg-amber-900/50">
      <div className="font-mono text-xs text-amber-500 mb-2">{label}</div>
      <div className={`font-mono text-2xl ${isText ? 'text-green-400' : 'text-amber-300'}`}>
        {isText ? value : String(value).padStart(3, '0')}
      </div>
    </div>
  );
}
