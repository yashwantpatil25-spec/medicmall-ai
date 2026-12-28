import { useEffect } from 'react';
import { ChevronRight, Home, Scale, ShieldCheck, ShoppingCart, X } from 'lucide-react';
import { MEDICINE_CATEGORIES } from '../data/categories';
import { PHARMACIES } from '../data/pharmacies';
import { MedicMallLogo } from './MedicMallLogo';
import { PharmacyBadge } from './PharmacyBadge';

interface MenuDrawerProps {
  open: boolean;
  cartCount: number;
  onClose: () => void;
  onSelectHome: () => void;
  onSelectCart: () => void;
  onSelectCompare: () => void;
  onSelectAdmin: () => void;
  onSelectCategory: (categorySlug: string) => void;
  onSelectPharmacy: (pharmacyId: string) => void;
}

export function MenuDrawer({
  open,
  cartCount,
  onClose,
  onSelectHome,
  onSelectCart,
  onSelectCompare,
  onSelectAdmin,
  onSelectCategory,
  onSelectPharmacy,
}: MenuDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="MedicMall navigation menu"
    >
      <div
        className="fixed inset-0 bg-[#13263E]/30 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-sm flex-col bg-white shadow-2xl">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#DCE7F5] px-5">
          <MedicMallLogo
            size="sm"
            onClick={() => {
              onSelectHome();
              onClose();
            }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-[#4A5E7A] transition-colors hover:bg-[#F5F9FF] hover:text-[#13263E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6">
          <div className="flex flex-col gap-1 border-b border-[#DCE7F5] pb-5">
            <button
              type="button"
              onClick={() => {
                onSelectHome();
                onClose();
              }}
              className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#13263E] transition-colors hover:bg-[#F5F9FF]"
            >
              <span className="flex items-center gap-3">
                <Home className="h-4 w-4 text-[#2465B5]" />
                Home
              </span>
              <ChevronRight className="h-4 w-4 text-[#647894]" />
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectCompare();
                onClose();
              }}
              className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#13263E] transition-colors hover:bg-[#F5F9FF]"
            >
              <span className="flex items-center gap-3">
                <Scale className="h-4 w-4 text-[#2465B5]" />
                Compare prices
              </span>
              <ChevronRight className="h-4 w-4 text-[#647894]" />
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectCart();
                onClose();
              }}
              className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#13263E] transition-colors hover:bg-[#F5F9FF]"
            >
              <span className="flex items-center gap-3">
                <ShoppingCart className="h-4 w-4 text-[#2465B5]" />
                Cart
              </span>
              <span className="text-xs font-medium text-[#647894] tabular-nums">
                {cartCount > 0 ? cartCount : 'Empty'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectAdmin();
                onClose();
              }}
              className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#13263E] transition-colors hover:bg-[#F5F9FF]"
            >
              <span className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 text-[#2465B5]" />
                Admin image manager
              </span>
              <ChevronRight className="h-4 w-4 text-[#647894]" />
            </button>
          </div>

          <section className="border-b border-[#DCE7F5] py-5">
            <h2 className="mb-3 px-3 font-heading text-sm font-semibold text-[#13263E]">
              Categories
            </h2>
            <div className="flex flex-col gap-0.5">
              {MEDICINE_CATEGORIES.map((category) => (
                <button
                  key={category.slug}
                  type="button"
                  onClick={() => {
                    onSelectCategory(category.slug);
                    onClose();
                  }}
                  className="flex min-h-[42px] cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-[#4A5E7A] transition-colors hover:bg-[#F5F9FF] hover:text-[#13263E]"
                >
                  <span>{category.name}</span>
                  <ChevronRight className="h-4 w-4 text-[#9FB2CB]" />
                </button>
              ))}
            </div>
          </section>

          <section className="pt-5">
            <h2 className="mb-3 px-3 font-heading text-sm font-semibold text-[#13263E]">
              Pharmacies
            </h2>
            <div className="flex flex-col gap-1">
              {PHARMACIES.map((pharmacy) => (
                <button
                  key={pharmacy.id}
                  type="button"
                  onClick={() => {
                    onSelectPharmacy(pharmacy.id);
                    onClose();
                  }}
                  className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#F5F9FF]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <PharmacyBadge pharmacy={pharmacy} size="sm" />
                    <span className="truncate text-sm font-medium text-[#13263E]">
                      {pharmacy.name}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#9FB2CB]" />
                </button>
              ))}
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
