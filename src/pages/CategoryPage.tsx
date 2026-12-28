import { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { getCategoryBySlug, MEDICINE_CATEGORIES } from '../data/categories';
import { MedicineCard } from '../components/MedicineCard';

interface CategoryPageProps {
  categorySlug: string;
  onBackHome: () => void;
  onSelectCategory: (categorySlug: string) => void;
  onSelectMedicine: (medicineId: string) => void;
  onComparePrices: (medicineId: string) => void;
}

type SortKey = 'name' | 'price-asc' | 'discount-desc';

export function CategoryPage({
  categorySlug,
  onBackHome,
  onSelectCategory,
  onSelectMedicine,
  onComparePrices,
}: CategoryPageProps) {
  const { getByCategory, loading } = useCatalog();
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('name');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const activeCategory = getCategoryBySlug(categorySlug) ?? MEDICINE_CATEGORIES[0];
  const categoryMedicines = getByCategory(activeCategory.name);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = categoryMedicines.filter((m) => {
      if (verifiedOnly && !(m.imageVerified && m.imageUrl)) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.ingredient.toLowerCase().includes(q) ||
        (m.brand ? m.brand.toLowerCase().includes(q) : false) ||
        (m.manufacturer ? m.manufacturer.toLowerCase().includes(q) : false)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') {
        return (a.lowestPrice ?? Number.MAX_SAFE_INTEGER) - (b.lowestPrice ?? Number.MAX_SAFE_INTEGER);
      }
      if (sortBy === 'discount-desc') {
        const da = a.mrp && a.lowestPrice && a.mrp > a.lowestPrice ? (a.mrp - a.lowestPrice) / a.mrp : 0;
        const db = b.mrp && b.lowestPrice && b.mrp > b.lowestPrice ? (b.mrp - b.lowestPrice) / b.mrp : 0;
        return db - da;
      }
      return a.name.localeCompare(b.name);
    });
  }, [categoryMedicines, query, sortBy, verifiedOnly]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <button
        type="button"
        onClick={onBackHome}
        className="mb-6 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg pr-2 text-sm font-medium text-[#4A5E7A] transition-colors hover:text-[#2465B5]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      <header className="mb-6">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#13263E]">
          {activeCategory.name}
        </h1>
        <p className="mt-1.5 text-sm text-[#4A5E7A]">{activeCategory.shortDescription}</p>
      </header>

      {/* Interactive 12-category bar */}
      <div
        className="mb-6 flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Medicine categories"
      >
        {MEDICINE_CATEGORIES.map((cat) => {
          const isActive = cat.slug === activeCategory.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                onSelectCategory(cat.slug);
                setQuery('');
              }}
              className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#2465B5] text-white'
                  : 'border border-[#DCE7F5] bg-white text-[#4A5E7A] hover:border-[#2465B5] hover:text-[#2465B5]'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Filter & sort bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647894]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search in ${activeCategory.name}`}
            aria-label={`Search in ${activeCategory.name}`}
            className="h-11 w-full rounded-xl border border-[#DCE7F5] bg-white pl-10 pr-10 text-sm text-[#13263E] placeholder:text-[#647894] focus:border-[#2465B5] focus:outline-none focus:ring-2 focus:ring-[#2465B5]/10"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#647894] hover:bg-[#F5F9FF]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-sm text-[#4A5E7A]">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 rounded border-[#C9DCF3] accent-[#2465B5]"
            />
            Verified photos only
          </label>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Sort medicines"
            className="h-11 rounded-xl border border-[#DCE7F5] bg-white px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
          >
            <option value="name">Sort: Name</option>
            <option value="price-asc">Sort: Lowest price</option>
            <option value="discount-desc">Sort: Highest discount</option>
          </select>
        </div>
      </div>

      {loading && filtered.length === 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-96 animate-pulse rounded-2xl border border-[#DCE7F5] bg-white"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white px-6 py-14 text-center">
          <p className="font-heading text-base font-semibold text-[#13263E]">
            No medicines match your filter
          </p>
          <p className="mt-1 text-sm text-[#647894]">
            Try clearing the search term or turning off the verified-photos filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setVerifiedOnly(false);
            }}
            className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-xl border border-[#DCE7F5] px-4 py-2 text-sm font-medium text-[#2465B5] hover:border-[#2465B5]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((medicine) => (
            <MedicineCard
              key={medicine.id}
              medicine={medicine}
              onSelectMedicine={onSelectMedicine}
              onComparePrices={onComparePrices}
            />
          ))}
        </div>
      )}
    </div>
  );
}
