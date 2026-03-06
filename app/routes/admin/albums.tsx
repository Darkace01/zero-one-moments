import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';

export const Route = createFileRoute('/admin/albums')({
  component: AdminAlbums,
});

function AdminAlbums() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');

  const {
    data: googleAlbumsData,
    isLoading: loadingGoogle,
    refetch: refetchGoogle,
  } = useQuery({
    queryKey: ['google-albums'],
    queryFn: async () => {
      const res = await fetch('/api/google/photos?action=albums');
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to fetch');
      }
      return res.json();
    },
    retry: false,
  });

  const { data: managedData, isLoading: loadingManaged } = useQuery({
    queryKey: ['admin-albums'],
    queryFn: async () => {
      const res = await fetch('/api/albums');
      if (!res.ok) return { albums: [] };
      return res.json();
    },
  });

  const addAlbum = useMutation({
    mutationFn: async (album: { id: string; title: string; coverPhotoBaseUrl?: string }) => {
      const res = await fetch('/api/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          googleAlbumId: album.id,
          title: album.title,
          coverPhotoBaseUrl: album.coverPhotoBaseUrl,
        }),
      });
      if (!res.ok) throw new Error('Failed to add album');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-albums'] });
      queryClient.invalidateQueries({ queryKey: ['albums'] });
      setMessage('Album added successfully!');
      setTimeout(() => setMessage(''), 3000);
    },
  });

  const removeAlbum = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/albums/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to remove album');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-albums'] });
      queryClient.invalidateQueries({ queryKey: ['albums'] });
    },
  });

  const managedIds = new Set(
    managedData?.albums?.map((a: { googleAlbumId: string }) => a.googleAlbumId) || [],
  );
  const googleAlbums = googleAlbumsData?.albums || [];
  const isGooglePhotosNotConnected = !loadingGoogle && googleAlbumsData === undefined;

  return (
    <div>
      <h1 className="font-mono text-2xl text-amber-300 mb-6 tracking-wider">ALBUMS</h1>

      {message && (
        <div className="mb-4 border border-green-600 bg-green-950 text-green-400 px-4 py-2 font-mono text-sm">
          ✓ {message}
        </div>
      )}

      {isGooglePhotosNotConnected && (
        <div className="border-2 border-yellow-700 bg-yellow-950/50 p-4 mb-6">
          <p className="font-mono text-yellow-400 text-sm">
            ⚠ Google Photos not connected. Go to SETTINGS to connect.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="font-mono text-sm text-amber-500 mb-4 border-b border-amber-800 pb-2">
            GOOGLE PHOTOS ALBUMS
            <button
              type="button"
              onClick={() => refetchGoogle()}
              className="ml-3 text-amber-600 hover:text-amber-400 text-xs"
            >
              [REFRESH]
            </button>
          </h2>
          {loadingGoogle ? (
            <p className="font-mono text-amber-600 text-sm">Loading...</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {googleAlbums.map(
                (album: {
                  id: string;
                  title: string;
                  coverPhotoBaseUrl?: string;
                  mediaItemsCount?: string;
                }) => (
                  <div
                    key={album.id}
                    className="flex items-center justify-between border border-amber-800 p-3 bg-amber-900/30 hover:bg-amber-900/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {album.coverPhotoBaseUrl && (
                        <img
                          src={`${album.coverPhotoBaseUrl}=w50-h50-c`}
                          alt=""
                          className="w-10 h-10 object-cover flex-none border border-amber-700"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-mono text-sm text-amber-200 truncate">{album.title}</p>
                        {album.mediaItemsCount && (
                          <p className="font-mono text-xs text-amber-600">
                            {album.mediaItemsCount} items
                          </p>
                        )}
                      </div>
                    </div>
                    {managedIds.has(album.id) ? (
                      <span className="font-mono text-xs text-green-400 ml-2 flex-none">
                        ✓ ADDED
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addAlbum.mutate(album)}
                        disabled={addAlbum.isPending}
                        className="ml-2 flex-none font-mono text-xs border border-amber-600 px-2 py-1 hover:bg-amber-800 transition-colors disabled:opacity-50"
                      >
                        ADD
                      </button>
                    )}
                  </div>
                ),
              )}
              {googleAlbums.length === 0 && !loadingGoogle && (
                <p className="font-mono text-amber-600 text-sm">No albums found</p>
              )}
            </div>
          )}
        </div>

        <div>
          <h2 className="font-mono text-sm text-amber-500 mb-4 border-b border-amber-800 pb-2">
            MANAGED ALBUMS
          </h2>
          {loadingManaged ? (
            <p className="font-mono text-amber-600 text-sm">Loading...</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {managedData?.albums?.map(
                (album: { id: string; title: string; isVisible: boolean }) => (
                  <div
                    key={album.id}
                    className="flex items-center justify-between border border-amber-800 p-3 bg-amber-900/30"
                  >
                    <span className="font-mono text-sm text-amber-200">{album.title}</span>
                    <button
                      type="button"
                      onClick={() => removeAlbum.mutate(album.id)}
                      className="font-mono text-xs border border-red-800 text-red-400 px-2 py-1 hover:bg-red-900 transition-colors"
                    >
                      REMOVE
                    </button>
                  </div>
                ),
              )}
              {(!managedData?.albums || managedData.albums.length === 0) && (
                <p className="font-mono text-amber-600 text-sm">No albums managed yet</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
