import { motion } from 'framer-motion';
import type { GooglePhoto } from '../lib/google-photos';
import { BlurHashImage } from './BlurHashImage';

interface PhotoCardProps {
  photo: GooglePhoto;
  onClick: (photo: GooglePhoto) => void;
}

export function PhotoCard({ photo, onClick }: PhotoCardProps) {
  const width = parseInt(photo.mediaMetadata.width, 10) || 400;
  const height = parseInt(photo.mediaMetadata.height, 10) || 300;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="mb-4 break-inside-avoid"
    >
      <button
        type="button"
        className="group relative border-2 border-amber-800 shadow-[4px_4px_0px_#92400e] hover:shadow-[2px_2px_0px_#92400e] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-200 cursor-pointer bg-amber-50 w-full text-left"
        onClick={() => onClick(photo)}
      >
        <BlurHashImage
          src={photo.baseUrl}
          alt={photo.filename}
          width={Math.min(width, 800)}
          height={Math.min(height, 600)}
          className="w-full"
        />
        <div className="absolute inset-0 bg-amber-900/0 group-hover:bg-amber-900/20 transition-all duration-300 pointer-events-none" />
        {photo.description && (
          <div className="absolute bottom-0 left-0 right-0 bg-amber-900/80 text-amber-100 p-2 text-xs font-mono translate-y-full group-hover:translate-y-0 transition-transform duration-300 pointer-events-none">
            {photo.description}
          </div>
        )}
      </button>
    </motion.div>
  );
}
