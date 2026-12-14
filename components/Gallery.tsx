'use client';
import { useState } from 'react';
import { isSvg } from './ProductCard';

export function Gallery({ images, name, color }: { images: string[]; name: string; color?: string }) {
  const [i, setI] = useState(0);
  const cur = images[i];
  return (
    <div>
      <div className="gallery-main" style={{ ['--pc' as any]: color ? `${color}55` : undefined }}>
        {cur && <img key={cur} src={cur} alt={name} className={isSvg(cur) ? 'contain' : ''} />}
      </div>
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((src, k) => (
            <button key={src + k} className={`thumb ${k === i ? 'active' : ''}`} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}>
              <img src={src} alt="" style={isSvg(src) ? { objectFit: 'contain', padding: 6 } : undefined} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
