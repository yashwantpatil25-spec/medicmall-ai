import { MedicineVisualKey } from '../types';

interface MedicineIllustrationProps {
  visual: MedicineVisualKey;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Clean geometric pharmacy visuals using the MedicMall brand palette.
 */
export function MedicineIllustration({ visual, size = 'md' }: MedicineIllustrationProps) {
  const wrapperClass =
    size === 'sm'
      ? 'h-12 w-12 rounded-xl'
      : size === 'lg'
        ? 'h-20 w-20 rounded-2xl'
        : 'h-16 w-16 rounded-2xl';

  const svgClass = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';

  return (
    <div
      aria-hidden="true"
      className={`${wrapperClass} flex shrink-0 items-center justify-center border border-[#E2ECF9] bg-[#F5F9FF]`}
    >
      {visual === 'paracetamol' && (
        <svg viewBox="0 0 40 40" className={svgClass} fill="none">
          <circle cx="20" cy="20" r="12" fill="#FFFFFF" stroke="#2465B5" strokeWidth="2.5" />
          <path d="M12.5 20H27.5" stroke="#2465B5" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="20" cy="14" r="2.2" fill="#FFD54A" />
        </svg>
      )}
      {visual === 'vitamin-d3' && (
        <svg viewBox="0 0 40 40" className={svgClass} fill="none">
          <circle cx="20" cy="20" r="9.5" fill="#FFD54A" stroke="#2465B5" strokeWidth="2.2" />
          <path
            d="M20 5V8M20 32V35M5 20H8M32 20H35M9.4 9.4L11.5 11.5M28.5 28.5L30.6 30.6M30.6 9.4L28.5 11.5M11.5 28.5L9.4 30.6"
            stroke="#2465B5"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      )}
      {visual === 'cetirizine' && (
        <svg viewBox="0 0 40 40" className={svgClass} fill="none">
          <rect
            x="9"
            y="14"
            width="22"
            height="12"
            rx="6"
            fill="#FFFFFF"
            stroke="#2465B5"
            strokeWidth="2.5"
          />
          <path
            d="M20 14H25C28.3137 14 31 16.6863 31 20C31 23.3137 28.3137 26 25 26H20V14Z"
            fill="#2465B5"
          />
          <circle cx="14.5" cy="20" r="2" fill="#FFD54A" />
        </svg>
      )}
      {visual === 'ors' && (
        <svg viewBox="0 0 40 40" className={svgClass} fill="none">
          <rect
            x="10"
            y="7"
            width="20"
            height="26"
            rx="3.5"
            fill="#FFFFFF"
            stroke="#2465B5"
            strokeWidth="2.4"
          />
          <path d="M10 13H30" stroke="#2465B5" strokeWidth="2" />
          <path
            d="M20 18C20 18 15.5 23 15.5 25.8C15.5 28.3 17.5 30 20 30C22.5 30 24.5 28.3 24.5 25.8C24.5 23 20 18 20 18Z"
            fill="#FFD54A"
            stroke="#2465B5"
            strokeWidth="1.8"
          />
        </svg>
      )}
      {visual === 'ibuprofen' && (
        <svg viewBox="0 0 40 40" className={svgClass} fill="none">
          <rect
            x="10"
            y="10"
            width="20"
            height="20"
            rx="5"
            transform="rotate(15 20 20)"
            fill="#FFFFFF"
            stroke="#2465B5"
            strokeWidth="2.5"
          />
          <path d="M17 20H23M20 17V23" stroke="#2465B5" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="26" cy="14" r="2.2" fill="#FFD54A" />
        </svg>
      )}
      {visual === 'saline' && (
        <svg viewBox="0 0 40 40" className={svgClass} fill="none">
          <rect x="16" y="7" width="8" height="6" rx="1.5" fill="#FFD54A" stroke="#2465B5" strokeWidth="2" />
          <rect
            x="12"
            y="13"
            width="16"
            height="20"
            rx="4"
            fill="#FFFFFF"
            stroke="#2465B5"
            strokeWidth="2.4"
          />
          <path
            d="M20 19C20 19 16.5 23 16.5 25.3C16.5 27.3 18.1 28.8 20 28.8C21.9 28.8 23.5 27.3 23.5 25.3C23.5 23 20 19 20 19Z"
            fill="#2465B5"
          />
        </svg>
      )}
    </div>
  );
}
