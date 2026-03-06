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

  const inner = (
    <>
      {!loaded && <div className="absolute inset-0 bg-amber-100 animate-pulse" />}
      <img
        src={`${src}=w${width}-h${height}-c`}
        alt={alt}
        className={`w-full h-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setLoaded(true)}
        loading="lazy"
      />
    </>
  );

  const sharedClass = `relative overflow-hidden w-full ${className}`;
  const style = { aspectRatio: `${width}/${height}` };

  if (onClick) {
    return (
      <button
        type="button"
        className={`${sharedClass} cursor-pointer text-left`}
        style={style}
        onClick={onClick}
      >
        {inner}
      </button>
    );
  }

  return (
    <div className={sharedClass} style={style}>
      {inner}
    </div>
  );
}
