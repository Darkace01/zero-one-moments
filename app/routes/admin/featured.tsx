import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';

export const Route = createFileRoute('/admin/featured')({
  component: AdminFeatured,
});

function AdminFeatured() {
  const queryClient = useQueryClient();
  const [albumId, setAlbumId] = useState('');
  const [message, setMessage] = useState('');

  const {
    data: photosData,
    isLoading: loadingPhotos,
    refetch,
  } = useQuery({
    queryKey: ['browse-photos', albumId],
    queryFn: async () => {
      const url = albumId
        ? `/api/google/photos?action=albumPhotos&albumId=${albumId}`
        : '/api/google/photos?action=allPhotos';
      const res = await fetch(url);
      if (!res.ok) return { photos: [] };
      return res.json();
    },
    enabled: false,
  });

  const { data: featuredData } = useQuery({
    queryKey: ['featured'],
    queryFn: async () => {
      const res = await fetch('/api/featured');
      if (!res.ok) return { photos: [] };
      return res.json();
    },
  });

  const addFeatured = useMutation({
    mutationFn: async (photo: { id: string; baseUrl: string; filename: string }) => {
      const res = await fetch('/api/featured', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          googlePhotoId: photo.id,
          baseUrl: photo.baseUrl,
          title: photo.filename,
        }),
      });
      if (!res.ok) throw new Error('Failed to add');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['featured'] });
      setMessage('Photo added to featured!');
      setTimeout(() => setMessage(''), 3000);
    },
  });

  const removeFeatured = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/featured/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to remove');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['featured'] }),
  });

  const featuredIds = new Set(
    featuredData?.photos?.map((p: { googlePhotoId: string }) => p.googlePhotoId) || [],
  );
  const photos = photosData?.photos || [];
  const featured = featuredData?.photos || [];

  return (
    <div>
      <h1 className="font-mono text-2xl text-amber-300 mb-6 tracking-wider">FEATURED PHOTOS</h1>

      {message && (
        <div className="mb-4 border border-green-600 bg-green-950 text-green-400 px-4 py-2 font-mono text-sm">
          ✓ {message}
        </div>
      )}

      <div className="mb-6 border-2 border-amber-700 p-4 bg-amber-900/30">
        <h2 className="font-mono text-sm text-amber-500 mb-3">BROWSE PHOTOS</h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={albumId}
            onChange={(e) => setAlbumId(e.target.value)}
            placeholder="Album ID (leave blank for all)"
            className="flex-1 bg-amber-950 border border-amber-700 text-amber-100 font-mono text-sm px-3 py-1.5 focus:outline-none focus:border-amber-400"
          />
          <button
            type="button"
            onClick={() => refetch()}
            className="font-mono text-sm border border-amber-600 px-4 py-1.5 hover:bg-amber-800 transition-colors"
          >
            LOAD
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="font-mono text-sm text-amber-500 mb-4 border-b border-amber-800 pb-2">
            GOOGLE PHOTOS [{photos.length}]
          </h2>
          {loadingPhotos ? (
            <p className="font-mono text-amber-600 text-sm">Loading...</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 max-h-96 overflow-y-auto">
              {photos.map((photo: { id: string; baseUrl: string; filename: string }) => (
                <div key={photo.id} className="relative group">
                  <img
                    src={`${photo.baseUrl}=w150-h150-c`}
                    alt={photo.filename}
                    className="w-full aspect-square object-cover border border-amber-800"
                    loading="lazy"
                  />
                  {featuredIds.has(photo.id) ? (
                    <div className="absolute inset-0 bg-green-900/60 flex items-center justify-center">
                      <span className="text-green-400 font-mono text-xs">★</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addFeatured.mutate(photo)}
                      className="absolute inset-0 bg-amber-900/0 group-hover:bg-amber-900/70 transition-colors flex items-center justify-center"
                    >
                      <span className="opacity-0 group-hover:opacity-100 font-mono text-xs text-amber-200 border border-amber-500 px-2 py-0.5">
                        FEATURE
                      </span>
                    </button>
                  )}
                </div>
              ))}
              {photos.length === 0 && (
                <p className="font-mono text-amber-600 text-sm col-span-3">Load photos above</p>
              )}
            </div>
          )}
        </div>

        <div>
          <h2 className="font-mono text-sm text-amber-500 mb-4 border-b border-amber-800 pb-2">
            FEATURED [{featured.length}]
          </h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {featured.map(
              (photo: { id: string; baseUrl: string; title?: string; googlePhotoId: string }) => (
                <div
                  key={photo.id}
                  className="flex items-center gap-3 border border-amber-800 p-2 bg-amber-900/30"
                >
                  <img
                    src={`${photo.baseUrl}=w60-h60-c`}
                    alt={photo.title || ''}
                    className="w-12 h-12 object-cover border border-amber-700 flex-none"
                  />
                  <span className="font-mono text-xs text-amber-300 flex-1 truncate">
                    {photo.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFeatured.mutate(photo.id)}
                    className="font-mono text-xs border border-red-800 text-red-400 px-2 py-1 hover:bg-red-900 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              ),
            )}
            {featured.length === 0 && (
              <p className="font-mono text-amber-600 text-sm">No featured photos yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
