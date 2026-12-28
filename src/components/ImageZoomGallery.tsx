import { MouseEvent, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ProductImage } from './ProductImage';

interface ImageZoomGalleryProps {
  alt: string;
  images: string[];
  captions?: string[];
  source?: string;
  verified?: boolean;
  formHint?: string;
}

export function ImageZoomGallery({
  alt,
  images,
  captions = [],
  source,
  verified = false,
  formHint,
}: ImageZoomGalleryProps) {
  const cleanImages = images.filter((url) => url.trim().length > 0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHoverZoom, setIsHoverZoom] = useState(false);
  const [origin, setOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);

  useEffect(() => {
    setActiveIndex(0);
  }, [alt, cleanImages.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight' && cleanImages.length > 1) {
        setActiveIndex((prev) => (prev + 1) % cleanImages.length);
      }
      if (e.key === 'ArrowLeft' && cleanImages.length > 1) {
        setActiveIndex((prev) => (prev - 1 + cleanImages.length) % cleanImages.length);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxOpen, cleanImages.length]);

  const activeSrc = cleanImages[activeIndex];
  const activeCaption = captions[activeIndex] || '';

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  if (cleanImages.length === 0) {
    return (
      <div className="w-full">
        <ProductImage
          src={undefined}
          alt={alt}
          formHint={formHint}
          placeholderLabel="No verified packaging photo uploaded yet"
          className="aspect-[4/3] w-full rounded-2xl border border-[#DCE7F5]"
        />
        <p className="mt-2.5 text-xs text-[#647894]">
          Neutral placeholder shown until a genuine manufacturer or authorized supplier photo is
          uploaded by an admin.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Main interactive zoom frame */}
      <div
        className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white"
        onMouseEnter={() => setIsHoverZoom(true)}
        onMouseLeave={() => setIsHoverZoom(false)}
        onMouseMove={handleMouseMove}
      >
        <div
          className="h-full w-full transition-transform duration-150 ease-out"
          style={{
            transform: isHoverZoom ? 'scale(1.85)' : 'scale(1)',
            transformOrigin: `${origin.x}% ${origin.y}%`,
          }}
        >
          <ProductImage
            src={activeSrc}
            alt={activeCaption ? `${alt} — ${activeCaption}` : alt}
            formHint={formHint}
            fit="contain"
            className="h-full w-full"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setZoomScale(1);
            setLightboxOpen(true);
          }}
          aria-label="Open full-screen zoomed image"
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white/95 px-3 py-1.5 text-xs font-medium text-[#13263E] shadow-sm transition-colors hover:border-[#2465B5] hover:text-[#2465B5] absolute bottom-3 right-3"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          Zoom
        </button>

        {cleanImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) => (prev - 1 + cleanImages.length) % cleanImages.length)
              }
              aria-label="Previous image"
              className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#DCE7F5] bg-white/95 text-[#13263E] shadow-sm hover:border-[#2465B5] hover:text-[#2465B5]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % cleanImages.length)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#DCE7F5] bg-white/95 text-[#13263E] shadow-sm hover:border-[#2465B5] hover:text-[#2465B5]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Caption & source attribution */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#647894]">
        <span>
          {activeCaption || 'Hover over image to inspect packaging details.'}
        </span>
        <span>
          {verified ? 'Verified photo' : 'Admin-supplied photo'}
          {source ? ` · ${source}` : ''}
        </span>
      </div>

      {/* Thumbnails for multi-image galleries */}
      {cleanImages.length > 1 && (
        <div
          className="mt-3 flex flex-wrap items-center gap-2.5"
          role="group"
          aria-label="Medicine gallery thumbnails"
        >
          {cleanImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1} of ${cleanImages.length}`}
              aria-pressed={idx === activeIndex}
              className={`h-16 w-16 cursor-pointer overflow-hidden rounded-xl border bg-white transition-colors ${
                idx === activeIndex
                  ? 'border-2 border-[#2465B5]'
                  : 'border-[#DCE7F5] hover:border-[#2465B5]'
              }`}
            >
              <ProductImage src={img} alt={`${alt} view ${idx + 1}`} compact fit="contain" className="h-full w-full" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Zoom Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed view of ${alt}`}
          className="fixed inset-0 z-50 flex flex-col bg-[#0E1B2D]/95 p-4 sm:p-6"
        >
          <div className="flex items-center justify-between gap-4 pb-3 text-white">
            <p className="truncate font-heading text-sm font-semibold sm:text-base">
              {alt}
              {cleanImages.length > 1 ? ` (${activeIndex + 1} / ${cleanImages.length})` : ''}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.max(1, Number((s - 0.5).toFixed(2))))}
                aria-label="Zoom out"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[48px] text-center text-xs font-medium tabular-nums">
                {Math.round(zoomScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.min(3, Number((s + 0.5).toFixed(2))))}
                aria-label="Zoom in"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close zoomed image"
                className="ml-2 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center overflow-auto rounded-2xl bg-white p-4">
            <img
              src={activeSrc}
              alt={activeCaption ? `${alt} — ${activeCaption}` : alt}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain transition-transform duration-150"
              style={{ transform: `scale(${zoomScale})` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
