import { useState } from 'react';
import { Pharmacy } from '../types';

interface PharmacyBadgeProps {
  pharmacy: Pharmacy;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Renders the pharmacy's uploaded logo when available, otherwise falls back
 * to the uniform MedicMall-style initials badge.
 */
export function PharmacyBadge({ pharmacy, size = 'md' }: PharmacyBadgeProps) {
  const [imageError, setImageError] = useState(false);

  const dimensions =
    size === 'sm'
      ? 'h-9 w-9 rounded-lg text-xs'
      : size === 'lg'
        ? 'h-14 w-14 rounded-2xl text-lg'
        : 'h-11 w-11 rounded-xl text-sm';

  if (pharmacy.logoUrl && !imageError) {
    const fitClass = pharmacy.logoFit === 'cover' ? 'object-cover' : 'object-contain p-1';
    return (
      <div
        className={`${dimensions} relative flex shrink-0 items-center justify-center overflow-hidden border border-[#DCE7F5] bg-white select-none`}
      >
        <img
          src={pharmacy.logoUrl}
          alt={`${pharmacy.name} logo`}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className={`h-full w-full ${fitClass}`}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${dimensions} relative flex shrink-0 items-center justify-center border border-[#D4E3F6] bg-[#EBF3FD] font-heading font-bold tracking-tight text-[#2465B5] select-none`}
    >
      <span>{pharmacy.initials}</span>
      <span className="absolute bottom-1 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full bg-[#FFD54A]" />
    </div>
  );
}
