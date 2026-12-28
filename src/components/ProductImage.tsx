import { useEffect, useState } from 'react';
import {
  Droplets,
  Package,
  Pill,
  ShieldPlus,
  Sparkles,
  Thermometer,
} from 'lucide-react';

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
  /** Optional dosage form label to pick a neutral clinical placeholder icon. */
  formHint?: string;
  /** Optional compact mode for search thumbnails or cart rows. */
  compact?: boolean;
  /** Use contain for real packaging boxes/bottles so labels never get cropped. */
  fit?: 'cover' | 'contain';
  /** Optional subtle caption displayed inside the neutral placeholder when missing. */
  placeholderLabel?: string;
}

function getPlaceholderIcon(formHint?: string) {
  const f = (formHint ?? '').toLowerCase();
  if (f.includes('syrup') || f.includes('drop') || f.includes('spray') || f.includes('solution') || f.includes('shampoo')) {
    return Droplets;
  }
  if (f.includes('ointment') || f.includes('first aid') || f.includes('antiseptic')) {
    return ShieldPlus;
  }
  if (f.includes('cream') || f.includes('gel') || f.includes('soap')) {
    return Sparkles;
  }
  if (f.includes('fever')) {
    return Thermometer;
  }
  if (f.includes('tablet') || f.includes('capsule') || f.includes('softgel')) {
    return Pill;
  }
  return Package;
}

/**
 * Displays a medicine or product image with a loading skeleton and a
 * neutral, honest fallback placeholder whenever no verified packaging
 * photograph is stored or an image fails to load.
 */
export function ProductImage({
  src,
  alt,
  className = '',
  formHint,
  compact = false,
  fit = 'contain',
  placeholderLabel = 'No packaging photo',
}: ProductImageProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(src ? 'loading' : 'error');

  useEffect(() => {
    setStatus(src ? 'loading' : 'error');
  }, [src]);

  const FallbackIcon = getPlaceholderIcon(formHint);

  if (!src || status === 'error') {
    return (
      <div
        role="img"
        aria-label={`${alt} — ${placeholderLabel}`}
        className={`flex flex-col items-center justify-center bg-[#F3F6FA] px-3 text-center text-[#647894] ${className}`}
      >
        <FallbackIcon
          className={compact ? 'h-5 w-5 opacity-60' : 'h-8 w-8 opacity-55'}
          strokeWidth={1.6}
          aria-hidden="true"
        />
        {!compact && (
          <span className="mt-2 max-w-[160px] text-xs leading-snug text-[#647894]">
            {placeholderLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-white ${className}`}>
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-[#EEF3FA]"
        />
      )}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        className={`h-full w-full transition-opacity duration-200 ${
          fit === 'cover' ? 'object-cover' : 'object-contain p-2'
        } ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
