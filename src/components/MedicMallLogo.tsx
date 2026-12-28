interface MedicMallLogoProps {
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export function MedicMallLogo({ onClick, size = 'md' }: MedicMallLogoProps) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-[#2465B5]"
      aria-label="MedicMall Home"
    >
      <span
        className={`${iconSize} relative flex items-center justify-center rounded-xl bg-[#2465B5] text-white transition-transform duration-150 group-hover:scale-[1.03]`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
          <rect x="13" y="6" width="6" height="20" rx="2" fill="#FFFFFF" />
          <rect x="6" y="13" width="20" height="6" rx="2" fill="#FFFFFF" />
          <circle cx="24" cy="8" r="3" fill="#FFD54A" />
        </svg>
      </span>
      <span className={`font-heading ${textSize} font-bold tracking-tight text-[#13263E]`}>
        Medic<span className="text-[#2465B5]">Mall</span>
      </span>
    </button>
  );
}
