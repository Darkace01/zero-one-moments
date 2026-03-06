import type { EmblaOptionsType } from 'embla-carousel';
import useEmblaCarousel from 'embla-carousel-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';

interface FeaturedPhoto {
  id: string;
  baseUrl: string;
  title?: string | null;
  googlePhotoId: string;
}

interface CarouselProps {
  photos: FeaturedPhoto[];
  transition?: 'slide' | 'fade' | 'zoom';
  autoplayInterval?: number;
}

export function Carousel({ photos, transition = 'slide', autoplayInterval = 5000 }: CarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const autoplayRef = useRef<ReturnType<typeof setTimeout>>();

  const options: EmblaOptionsType = {
    loop: true,
    duration: 30,
  };

  const [emblaRef, emblaApi] = useEmblaCarousel(options);

  const advance = useCallback(() => {
    if (photos.length === 0) return;
    if (transition === 'slide' && emblaApi) {
      emblaApi.scrollNext();
    } else {
      setCurrentIndex((i) => (i + 1) % photos.length);
    }
  }, [emblaApi, transition, photos.length]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', () => {
      setCurrentIndex(emblaApi.selectedScrollSnap());
    });
  }, [emblaApi]);

  useEffect(() => {
    if (photos.length === 0) return;
    autoplayRef.current = setTimeout(advance, autoplayInterval);
    return () => clearTimeout(autoplayRef.current);
  }, [advance, autoplayInterval, photos.length]);

  if (photos.length === 0) {
    return (
      <div className="h-64 bg-amber-100 border-4 border-amber-800 flex items-center justify-center">
        <span className="font-mono text-amber-600">[ NO FEATURED PHOTOS ]</span>
      </div>
    );
  }

  if (transition === 'fade' || transition === 'zoom') {
    return (
      <div className="relative overflow-hidden border-4 border-amber-800 shadow-[8px_8px_0px_#92400e]">
        <div className="relative aspect-[16/9] bg-amber-950">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={transition === 'zoom' ? { opacity: 0, scale: 1.1 } : { opacity: 0 }}
              animate={transition === 'zoom' ? { opacity: 1, scale: 1 } : { opacity: 1 }}
              exit={transition === 'zoom' ? { opacity: 0, scale: 0.9 } : { opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0"
            >
              <img
                src={`${photos[currentIndex]?.baseUrl}=w1920-h1080-c`}
                alt={photos[currentIndex]?.title || 'Featured photo'}
                className="w-full h-full object-cover"
              />
              {photos[currentIndex]?.title && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-amber-950/90 to-transparent p-6">
                  <h2 className="text-amber-100 font-mono text-xl">{photos[currentIndex].title}</h2>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <CarouselControls
          total={photos.length}
          current={currentIndex}
          onPrev={() => setCurrentIndex((i) => (i - 1 + photos.length) % photos.length)}
          onNext={() => setCurrentIndex((i) => (i + 1) % photos.length)}
          onDot={(i) => setCurrentIndex(i)}
        />
      </div>
    );
  }

  return (
    <div className="relative border-4 border-amber-800 shadow-[8px_8px_0px_#92400e]">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {photos.map((photo, i) => (
            <div key={photo.id} className="flex-none w-full">
              <div className="relative aspect-[16/9]">
                <img
                  src={`${photo.baseUrl}=w1920-h1080-c`}
                  alt={photo.title || `Photo ${i + 1}`}
                  className="w-full h-full object-cover"
                />
                {photo.title && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-amber-950/90 to-transparent p-6">
                    <h2 className="text-amber-100 font-mono text-xl">{photo.title}</h2>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <CarouselControls
        total={photos.length}
        current={currentIndex}
        onPrev={() => emblaApi?.scrollPrev()}
        onNext={() => emblaApi?.scrollNext()}
        onDot={(i) => emblaApi?.scrollTo(i)}
      />
    </div>
  );
}

function CarouselControls({
  total,
  current,
  onPrev,
  onNext,
  onDot,
}: {
  total: number;
  current: number;
  onPrev: () => void;
  onNext: () => void;
  onDot: (i: number) => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={onPrev}
        className="absolute left-3 top-1/2 -translate-y-1/2 bg-amber-900/80 border-2 border-amber-600 text-amber-100 px-3 py-2 font-mono hover:bg-amber-800 transition-colors z-10"
      >
        ◄
      </button>
      <button
        type="button"
        onClick={onNext}
        className="absolute right-3 top-1/2 -translate-y-1/2 bg-amber-900/80 border-2 border-amber-600 text-amber-100 px-3 py-2 font-mono hover:bg-amber-800 transition-colors z-10"
      >
        ►
      </button>
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {Array.from({ length: total }).map((_, i) => (
          <button
            // biome-ignore lint/suspicious/noArrayIndexKey: dot indicators have no natural id
            key={i}
            type="button"
            onClick={() => onDot(i)}
            className={`w-3 h-3 border-2 border-amber-600 transition-colors ${
              i === current ? 'bg-amber-400' : 'bg-amber-900/50'
            }`}
          />
        ))}
      </div>
    </>
  );
}
