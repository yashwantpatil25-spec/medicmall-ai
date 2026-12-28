import { Menu, ShoppingCart } from 'lucide-react';
import { MedicMallLogo } from './MedicMallLogo';
import { ViewRoute } from '../types';

interface HeaderProps {
  route: ViewRoute;
  cartCount: number;
  onNavigateHome: () => void;
  onSelectCategories: () => void;
  onSelectCompare: () => void;
  onJumpToPharmacies: () => void;
  onSelectAdmin: () => void;
  onOpenCart: () => void;
  onOpenMenu: () => void;
}

export function Header({
  route,
  cartCount,
  onNavigateHome,
  onSelectCategories,
  onSelectCompare,
  onJumpToPharmacies,
  onSelectAdmin,
  onOpenCart,
  onOpenMenu,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#DCE7F5] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark & wordmark */}
        <MedicMallLogo onClick={onNavigateHome} />

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 text-sm font-medium text-[#4A5E7A] md:flex"
        >
          <button
            type="button"
            onClick={onNavigateHome}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
              route.page === 'home'
                ? 'border-[#2465B5] text-[#2465B5]'
                : 'border-transparent hover:text-[#13263E]'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={onSelectCategories}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
              route.page === 'category'
                ? 'border-[#2465B5] text-[#2465B5]'
                : 'border-transparent hover:text-[#13263E]'
            }`}
          >
            Categories
          </button>
          <button
            type="button"
            onClick={onSelectCompare}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
              route.page === 'compare'
                ? 'border-[#2465B5] text-[#2465B5]'
                : 'border-transparent hover:text-[#13263E]'
            }`}
          >
            Compare
          </button>
          <button
            type="button"
            onClick={onJumpToPharmacies}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
              route.page === 'pharmacy'
                ? 'border-[#2465B5] text-[#2465B5]'
                : 'border-transparent hover:text-[#13263E]'
            }`}
          >
            Pharmacies
          </button>
          <button
            type="button"
            onClick={onSelectAdmin}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
              route.page === 'admin'
                ? 'border-[#2465B5] text-[#2465B5]'
                : 'border-transparent hover:text-[#13263E]'
            }`}
          >
            Admin
          </button>
        </nav>

        {/* Zone 3: Cart icon & Menu button */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={cartCount > 0 ? `Open cart, ${cartCount} items` : 'Open cart'}
            className={`relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl transition-colors ${
              route.page === 'cart'
                ? 'bg-[#EBF3FD] text-[#2465B5]'
                : 'text-[#13263E] hover:bg-[#F5F9FF] hover:text-[#2465B5]'
            }`}
          >
            <ShoppingCart className="h-5 w-5" strokeWidth={2} />
            {cartCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FFD54A] px-1 text-[11px] font-semibold leading-none text-[#13263E] tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open menu"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-[#13263E] transition-colors hover:bg-[#F5F9FF] hover:text-[#2465B5]"
          >
            <Menu className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>
      </div>
    </header>
  );
}
