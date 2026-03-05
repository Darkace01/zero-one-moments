import { useState } from 'react';

interface BlurHashImageProps {
  src: string;
  alt: string;
  blurhash?: string;
  width?: number;
  height?: number;
  className?: string;
  onClick?: () => void;
}

export function BlurHashImage({
  src,
  alt,
  width = 400,
  height = 300,
  className = '',
  onClick,
}: BlurHashImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <button
      type="button"
      className={`relative overflow-hidden cursor-pointer w-full text-left ${className}`}
      style={{ aspectRatio: `${width}/${height}` }}
      onClick={onClick}
    >
      {!loaded && <div className="absolute inset-0 bg-amber-100 animate-pulse" />}
      <img
        src={`${src}=w${width}-h${height}-c`}
        alt={alt}
        className={`w-full h-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setLoaded(true)}
        loading="lazy"
      />
    </button>
  );
}
