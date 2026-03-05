import Masonry from 'react-masonry-css';
import { PhotoCard } from './PhotoCard';
import type { GooglePhoto } from '../lib/google-photos';

interface MasonryGridProps {
  photos: GooglePhoto[];
  columns: number;
  onPhotoClick: (photo: GooglePhoto) => void;
}

export function MasonryGrid({ photos, columns, onPhotoClick }: MasonryGridProps) {
  const breakpointColumnsObj = {
    default: columns,
    1280: Math.min(columns, 4),
    1024: Math.min(columns, 3),
    768: Math.min(columns, 2),
    640: 1,
  };

  return (
    <Masonry
      breakpointCols={breakpointColumnsObj}
      className="flex -ml-4 w-auto"
      columnClassName="pl-4 bg-clip-padding"
    >
      {photos.map((photo) => (
        <PhotoCard key={photo.id} photo={photo} onClick={onPhotoClick} />
      ))}
    </Masonry>
  );
}
