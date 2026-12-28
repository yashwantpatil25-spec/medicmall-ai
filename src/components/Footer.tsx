import { MedicMallLogo } from './MedicMallLogo';

interface FooterProps {
  onNavigateHome: () => void;
  onSelectCategories: () => void;
  onSelectCompare: () => void;
  onJumpToPharmacies: () => void;
  onSelectAdmin: () => void;
  onOpenCart: () => void;
}

export function Footer({
  onNavigateHome,
  onSelectCategories,
  onSelectCompare,
  onJumpToPharmacies,
  onSelectAdmin,
  onOpenCart,
}: FooterProps) {
  return (
    <footer className="mt-auto border-t border-[#DCE7F5] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <MedicMallLogo size="sm" onClick={onNavigateHome} />
          <p className="mt-2 text-sm text-[#647894]">Every medicine source, one place.</p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-sm text-[#4A5E7A]"
        >
          <button
            type="button"
            onClick={onNavigateHome}
            className="cursor-pointer whitespace-nowrap transition-colors hover:text-[#2465B5]"
          >
            Home
          </button>
          <button
            type="button"
            onClick={onSelectCategories}
            className="cursor-pointer whitespace-nowrap transition-colors hover:text-[#2465B5]"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={onSelectCompare}
            className="cursor-pointer whitespace-nowrap transition-colors hover:text-[#2465B5]"
          >
            Compare
          </button>
          <button
            type="button"
            onClick={onJumpToPharmacies}
            className="cursor-pointer whitespace-nowrap transition-colors hover:text-[#2465B5]"
          >
            Pharmacies
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className="cursor-pointer whitespace-nowrap transition-colors hover:text-[#2465B5]"
          >
            Cart
          </button>
          <button
            type="button"
            onClick={onSelectAdmin}
            className="cursor-pointer whitespace-nowrap transition-colors hover:text-[#2465B5]"
          >
            Admin
          </button>
        </nav>
      </div>
    </footer>
  );
}
