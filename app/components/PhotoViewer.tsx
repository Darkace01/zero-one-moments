import { useGesture } from '@use-gesture/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef } from 'react';
import type { GooglePhoto } from '../lib/google-photos';

interface PhotoViewerProps {
  photos: GooglePhoto[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export function PhotoViewer({ photos, currentIndex, onClose, onNavigate }: PhotoViewerProps) {
  const photo = photos[currentIndex];
  const containerRef = useRef<HTMLDivElement>(null);

  const goNext = useCallback(() => {
    if (currentIndex < photos.length - 1) onNavigate(currentIndex + 1);
  }, [currentIndex, photos.length, onNavigate]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) onNavigate(currentIndex - 1);
  }, [currentIndex, onNavigate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          goNext();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          goPrev();
          break;
        case 'Escape':
          onClose();
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev, onClose]);

  const bind = useGesture({
    onDrag: ({ swipe: [swipeX] }) => {
      if (swipeX === -1) goNext();
      if (swipeX === 1) goPrev();
    },
  });

  if (!photo) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        ref={containerRef}
        {...(bind() as Record<string, unknown>)}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 text-amber-100 bg-amber-900/80 border-2 border-amber-600 px-3 py-1 font-mono text-sm hover:bg-amber-800 transition-colors"
        >
          [ESC] CLOSE
        </button>

        <div className="absolute top-4 left-4 z-10 text-amber-400 font-mono text-sm">
          {currentIndex + 1} / {photos.length}
        </div>

        {currentIndex > 0 && (
          <button
            type="button"
            onClick={goPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-amber-100 bg-amber-900/80 border-2 border-amber-600 px-3 py-2 font-mono text-lg hover:bg-amber-800 transition-colors"
          >
            ◄
          </button>
        )}

        {currentIndex < photos.length - 1 && (
          <button
            type="button"
            onClick={goNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-amber-100 bg-amber-900/80 border-2 border-amber-600 px-3 py-2 font-mono text-lg hover:bg-amber-800 transition-colors"
          >
            ►
          </button>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.25 }}
            className="max-w-5xl max-h-[85vh] relative"
          >
            <img
              src={`${photo.baseUrl}=w1920-h1080`}
              alt={photo.filename}
              className="max-w-full max-h-[80vh] object-contain border-4 border-amber-800 shadow-[8px_8px_0px_#92400e]"
            />
            <div className="bg-amber-950 border-x-4 border-b-4 border-amber-800 p-3 flex justify-between items-center">
              <span className="font-mono text-amber-300 text-sm">{photo.filename}</span>
              <span className="font-mono text-amber-600 text-xs">
                {photo.mediaMetadata.width}×{photo.mediaMetadata.height}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}
