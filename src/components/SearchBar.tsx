import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Camera, Search, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { searchMedicines } from '../data/medicines';
import { getPharmacyById } from '../data/pharmacies';
import { formatInr, searchPharmacyProducts } from '../data/pharmacyProducts';
import { Medicine, PharmacyProduct } from '../types';
import { ProductImage } from './ProductImage';

interface SearchBarProps {
  onSelectMedicine: (medicineId: string) => void;
  onSelectProduct: (productId: string) => void;
  autoFocus?: boolean;
}

export function SearchBar({
  onSelectMedicine,
  onSelectProduct,
  autoFocus = false,
}: SearchBarProps) {
  const { medicines } = useCatalog();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [cameraNoticeOpen, setCameraNoticeOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const medicineSuggestions = useMemo(
    () => searchMedicines(query, medicines),
    [query, medicines]
  );
  const productSuggestions = useMemo(
    () => (query.trim() ? searchPharmacyProducts(query) : []),
    [query]
  );

  const hasResults = medicineSuggestions.length > 0 || productSuggestions.length > 0;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setCameraNoticeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChooseMedicine = (medicine: Medicine) => {
    setQuery('');
    setIsOpen(false);
    setCameraNoticeOpen(false);
    onSelectMedicine(medicine.id);
  };

  const handleChooseProduct = (product: PharmacyProduct) => {
    setQuery('');
    setIsOpen(false);
    setCameraNoticeOpen(false);
    onSelectProduct(product.id);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (medicineSuggestions.length > 0) {
      handleChooseMedicine(medicineSuggestions[0]);
    } else if (productSuggestions.length > 0) {
      handleChooseProduct(productSuggestions[0]);
    } else {
      setIsOpen(true);
    }
  };

  return (
    <div ref={containerRef} className="relative mx-auto w-full max-w-2xl">
      <form
        onSubmit={handleSubmit}
        role="search"
        className="flex h-14 items-center gap-2 rounded-2xl border border-[#C9DCF3] bg-white px-4 shadow-sm transition-shadow focus-within:border-[#2465B5] focus-within:ring-4 focus-within:ring-[#2465B5]/10"
      >
        <Search className="h-5 w-5 shrink-0 text-[#2465B5]" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          autoFocus={autoFocus}
          onFocus={() => {
            setIsOpen(true);
            setCameraNoticeOpen(false);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setCameraNoticeOpen(false);
          }}
          placeholder="Search medicine, brand, ingredient, or product"
          aria-label="Search medicines and products"
          aria-expanded={isOpen}
          aria-controls="medicine-search-suggestions"
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-[#13263E] placeholder:text-[#647894] focus:outline-none"
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#647894] transition-colors hover:bg-[#F5F9FF] hover:text-[#13263E]"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <span className="h-6 w-px shrink-0 bg-[#DCE7F5]" aria-hidden="true" />

        <button
          type="button"
          onClick={() => {
            setCameraNoticeOpen((prev) => !prev);
            setIsOpen(false);
          }}
          aria-label="Scan medicine with camera (future feature)"
          aria-expanded={cameraNoticeOpen}
          title="Scan medicine with camera (coming soon)"
          className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors ${
            cameraNoticeOpen
              ? 'bg-[#FFD54A] text-[#13263E]'
              : 'text-[#2465B5] hover:bg-[#EBF3FD]'
          }`}
        >
          <Camera className="h-5 w-5" strokeWidth={2} />
        </button>
      </form>

      {/* Inline future-feature popover for camera icon */}
      {cameraNoticeOpen && (
        <div
          role="status"
          className="absolute right-0 top-[calc(100%+10px)] z-30 w-full max-w-xs rounded-2xl border border-[#DCE7F5] bg-white p-4 text-left shadow-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-heading text-sm font-semibold text-[#13263E]">
                Camera scan coming soon
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#4A5E7A]">
                Scanning a medicine pack with your camera is planned for a future update. For now,
                type a medicine name to view its details.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCameraNoticeOpen(false)}
              aria-label="Dismiss message"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#647894] hover:bg-[#F5F9FF]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Search suggestions dropdown with product images */}
      {isOpen && (
        <div
          id="medicine-search-suggestions"
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-[calc(100%+10px)] z-30 max-h-[400px] overflow-y-auto rounded-2xl border border-[#DCE7F5] bg-white shadow-lg"
        >
          {hasResults ? (
            <ul className="divide-y divide-[#EEF3FA]">
              {medicineSuggestions.slice(0, 12).map((medicine) => {
                const subtitle = [
                  medicine.marketplaceCategory,
                  medicine.strength && medicine.strength !== 'Not listed' ? medicine.strength : '',
                  medicine.lowestPrice ? formatInr(medicine.lowestPrice) : '',
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <li key={`med-${medicine.id}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      onClick={() => handleChooseMedicine(medicine)}
                      className="flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#F5F9FF]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <ProductImage
                          src={medicine.imageUrl}
                          alt={medicine.name}
                          formHint={`${medicine.form} ${medicine.marketplaceCategory}`}
                          compact
                          fit="contain"
                          className="h-11 w-11 shrink-0 rounded-lg border border-[#E7EFFA]"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-heading text-sm font-semibold text-[#13263E]">
                            {medicine.name}
                          </p>
                          <p className="truncate text-xs text-[#647894] tabular-nums">{subtitle}</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#2465B5]" />
                    </button>
                  </li>
                );
              })}

              {productSuggestions.slice(0, 15).map((product) => {
                const pharmacy = getPharmacyById(product.pharmacyId);
                const meta = [
                  pharmacy?.name ?? product.pharmacyId,
                  product.pack || product.sourceGroup,
                  formatInr(product.price),
                ]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <li key={`prod-${product.id}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      onClick={() => handleChooseProduct(product)}
                      className="flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#F5F9FF]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <ProductImage
                          src={product.imageUrl}
                          alt={product.name}
                          compact
                          fit="contain"
                          className="h-11 w-11 shrink-0 rounded-lg border border-[#E7EFFA]"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-heading text-sm font-semibold text-[#13263E]">
                            {product.name}
                          </p>
                          <p className="truncate text-xs text-[#647894] tabular-nums">{meta}</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#2465B5]" />
                    </button>
                  </li>
                );
              })}

              {productSuggestions.length > 15 && (
                <li className="px-4 py-2.5 text-center text-xs text-[#647894] tabular-nums">
                  Showing first 15 of {productSuggestions.length} matching pharmacy products. Type
                  more to narrow results.
                </li>
              )}
            </ul>
          ) : (
            <div className="px-4 py-5 text-left">
              <p className="text-sm font-medium text-[#13263E]">
                No matching medicine or product found
              </p>
              <p className="mt-1 text-xs text-[#647894]">
                Try Paracetamol, Ibuprofen, Vitamin D3, Cetirizine, ORS, Saline, or any brand name.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
