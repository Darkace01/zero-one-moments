import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Layout } from '../../components/Layout';

export const Route = createFileRoute('/albums/')({
  component: AlbumsPage,
});

function AlbumsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['albums'],
    queryFn: async () => {
      const res = await fetch('/api/albums');
      if (!res.ok) return { albums: [] };
      return res.json();
    },
  });

  const albums = data?.albums || [];

  return (
    <Layout>
      <div className="flex items-center gap-3 mb-8">
        <div className="h-4 w-1 bg-amber-800" />
        <h1 className="font-mono text-2xl tracking-wider text-amber-900">ALBUMS</h1>
        {albums.length > 0 && (
          <span className="font-mono text-sm text-amber-600">[ {albums.length} ]</span>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7'].map((id) => (
            <div
              key={id}
              className="aspect-square bg-amber-100 animate-pulse border-2 border-amber-200"
            />
          ))}
        </div>
      ) : albums.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {albums.map(
            (
              album: {
                id: string;
                googleAlbumId: string;
                title: string;
                coverPhoto?: { baseUrl: string };
              },
              i: number,
            ) => (
              <motion.div
                key={album.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to="/albums/$albumId"
                  params={{ albumId: album.googleAlbumId }}
                  className="block group"
                >
                  <div className="border-2 border-amber-800 shadow-[4px_4px_0px_#92400e] hover:shadow-[2px_2px_0px_#92400e] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-200">
                    {album.coverPhoto?.baseUrl ? (
                      <div className="aspect-square overflow-hidden">
                        <img
                          src={`${album.coverPhoto.baseUrl}=w400-h400-c`}
                          alt={album.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="aspect-square bg-amber-100 flex items-center justify-center">
                        <span className="text-4xl text-amber-400">◈</span>
                      </div>
                    )}
                    <div className="p-3 bg-amber-50 border-t-2 border-amber-800">
                      <h3 className="font-mono text-sm font-bold text-amber-900 truncate">
                        {album.title}
                      </h3>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ),
          )}
        </div>
      ) : (
        <div className="text-center py-24 font-mono">
          <div className="text-6xl mb-4">◈</div>
          <p className="text-amber-700 text-lg tracking-wider">NO ALBUMS</p>
          <p className="text-amber-500 text-sm mt-2">Add albums in the admin panel</p>
        </div>
      )}
    </Layout>
  );
}
