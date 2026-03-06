import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Carousel } from '../components/Carousel';
import { Layout } from '../components/Layout';
import { MasonryGrid } from '../components/MasonryGrid';
import { PhotoViewer } from '../components/PhotoViewer';
import type { GooglePhoto } from '../lib/google-photos';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage() {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [columns, setColumns] = useState(3);

  const { data: featuredData } = useQuery({
    queryKey: ['featured'],
    queryFn: async () => {
      const res = await fetch('/api/featured');
      if (!res.ok) return { photos: [], settings: {} };
      return res.json();
    },
  });

  const { data: photosData, isLoading } = useQuery({
    queryKey: ['photos'],
    queryFn: async () => {
      const res = await fetch('/api/google/photos?action=allPhotos');
      if (!res.ok) return { photos: [] };
      return res.json();
    },
  });

  const photos: GooglePhoto[] = photosData?.photos || [];
  const featuredPhotos = featuredData?.photos || [];
  const carouselTransition = featuredData?.settings?.carouselTransition || 'slide';
  const autoplayInterval = featuredData?.settings?.autoplayInterval ?? 5000;

  return (
    <Layout>
      {featuredPhotos.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px flex-1 bg-amber-800" />
            <h2 className="font-mono text-sm tracking-widest text-amber-700">
              ◈ FEATURED MOMENTS ◈
            </h2>
            <div className="h-px flex-1 bg-amber-800" />
          </div>
          <Carousel
            photos={featuredPhotos}
            transition={carouselTransition}
            autoplayInterval={autoplayInterval}
          />
        </section>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="h-4 w-1 bg-amber-800" />
          <h1 className="font-mono text-2xl tracking-wider text-amber-900">ALL MOMENTS</h1>
          {photos.length > 0 && (
            <span className="font-mono text-sm text-amber-600">[ {photos.length} ]</span>
          )}
        </div>
        <div className="flex items-center gap-2 font-mono text-sm">
          <span className="text-amber-700">COLUMNS:</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setColumns(n)}
              className={`w-8 h-8 border-2 transition-colors ${
                columns === n
                  ? 'border-amber-800 bg-amber-800 text-amber-100'
                  : 'border-amber-600 hover:border-amber-800 hover:bg-amber-100'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11'].map((id) => (
            <div
              key={id}
              className="aspect-square bg-amber-100 animate-pulse border-2 border-amber-200"
            />
          ))}
        </div>
      ) : photos.length > 0 ? (
        <MasonryGrid
          photos={photos}
          columns={columns}
          onPhotoClick={(photo) => {
            const idx = photos.findIndex((p) => p.id === photo.id);
            setViewerIndex(idx);
          }}
        />
      ) : (
        <div className="text-center py-24 font-mono">
          <div className="text-6xl mb-4">◈</div>
          <p className="text-amber-700 text-lg tracking-wider">NO MOMENTS YET</p>
          <p className="text-amber-500 text-sm mt-2">
            Connect your Google Photos in the admin panel
          </p>
        </div>
      )}

      {viewerIndex !== null && (
        <PhotoViewer
          photos={photos}
          currentIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
          onNavigate={setViewerIndex}
        />
      )}
    </Layout>
  );
}
