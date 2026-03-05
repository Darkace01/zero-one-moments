import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';

export const Route = createFileRoute('/admin/settings')({
  component: AdminSettings,
});

function AdminSettings() {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);
  const [carouselTransition, setCarouselTransition] = useState('slide');
  const [autoplayInterval, setAutoplayInterval] = useState('5000');

  const { data } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const res = await fetch('/api/settings');
      if (!res.ok) return {};
      return res.json();
    },
  });

  useEffect(() => {
    if (data) {
      setCarouselTransition(data.carouselTransition || 'slide');
      setAutoplayInterval(data.autoplayInterval || '5000');
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ carouselTransition, autoplayInterval }),
      });
      if (!res.ok) throw new Error('Failed to save');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      queryClient.invalidateQueries({ queryKey: ['featured'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  return (
    <div>
      <h1 className="font-mono text-2xl text-amber-300 mb-6 tracking-wider">SETTINGS</h1>

      {saved && (
        <div className="mb-4 border border-green-600 bg-green-950 text-green-400 px-4 py-2 font-mono text-sm">
          ✓ Settings saved
        </div>
      )}

      <section className="border-2 border-amber-700 p-4 mb-6 bg-amber-900/30">
        <h2 className="font-mono text-sm text-amber-400 mb-4">GOOGLE PHOTOS CONNECTION</h2>
        <p className="font-mono text-xs text-amber-600 mb-4">
          Connect your Google Photos account to allow the gallery to display your photos and albums.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => { window.location.href = '/api/google/auth'; }}
            className="font-mono text-sm border-2 border-amber-600 px-4 py-2 hover:bg-amber-800 transition-colors"
          >
            CONNECT GOOGLE PHOTOS
          </button>
          {data?.googleConnected && (
            <span className="font-mono text-sm text-green-400 flex items-center">✓ CONNECTED</span>
          )}
        </div>
      </section>

      <section className="border-2 border-amber-700 p-4 mb-6 bg-amber-900/30">
        <h2 className="font-mono text-sm text-amber-400 mb-4">CAROUSEL SETTINGS</h2>
        <div className="space-y-4">
          <div>
            <label className="font-mono text-xs text-amber-500 block mb-2">TRANSITION EFFECT</label>
            <div className="flex gap-3">
              {(['slide', 'fade', 'zoom'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setCarouselTransition(t)}
                  className={`font-mono text-xs border-2 px-4 py-2 uppercase transition-colors ${
                    carouselTransition === t
                      ? 'border-amber-400 bg-amber-700 text-amber-100'
                      : 'border-amber-700 hover:border-amber-500'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="font-mono text-xs text-amber-500 block mb-2">AUTOPLAY INTERVAL (ms)</label>
            <input
              type="number"
              value={autoplayInterval}
              onChange={(e) => setAutoplayInterval(e.target.value)}
              min="1000"
              max="30000"
              step="500"
              className="bg-amber-950 border-2 border-amber-700 text-amber-100 font-mono px-3 py-2 w-32 focus:outline-none focus:border-amber-400"
            />
          </div>
          <button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            className="font-mono text-sm border-2 border-amber-600 bg-amber-700 text-amber-100 px-6 py-2 hover:bg-amber-600 transition-colors disabled:opacity-50"
          >
            {saveMutation.isPending ? 'SAVING...' : 'SAVE SETTINGS'}
          </button>
        </div>
      </section>
    </div>
  );
}
