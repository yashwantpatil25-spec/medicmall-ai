import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Baby,
  ChevronRight,
  Droplets,
  HeartPulse,
  Pill,
  ShieldPlus,
  Sparkles,
  Stethoscope,
  SunMedium,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { MEDICINE_CATEGORIES } from '../data/categories';
import { PHARMACIES } from '../data/pharmacies';
import { MedicineCard } from '../components/MedicineCard';
import { PharmacyBadge } from '../components/PharmacyBadge';
import { SearchBar } from '../components/SearchBar';
import { MedicineCategoryName } from '../types';

interface HomePageProps {
  onSelectPharmacy: (pharmacyId: string) => void;
  onSelectMedicine: (medicineId: string) => void;
  onSelectCategory: (categorySlug: string) => void;
  onComparePrices: (medicineId?: string) => void;
  onSelectProduct: (productId: string) => void;
}

const CATEGORY_ICON_MAP: Record<MedicineCategoryName, typeof Pill> = {
  'Pain relief': Pill,
  Fever: Thermometer,
  'Cold and cough': Wind,
  Allergy: Droplets,
  Diabetes: Activity,
  'Blood pressure': HeartPulse,
  'Vitamins and supplements': SunMedium,
  'Digestive health': Stethoscope,
  'Skin care': Sparkles,
  'First aid': ShieldPlus,
  'Baby care': Baby,
  'Personal care': Sparkles,
};

export function HomePage({
  onSelectPharmacy,
  onSelectMedicine,
  onSelectCategory,
  onComparePrices,
  onSelectProduct,
}: HomePageProps) {
  const { medicines, loading } = useCatalog();

  // Prioritize medicines with verified photos first, then priced entries, then starter generics
  const featuredMedicines = [...medicines]
    .sort((a, b) => {
      const av = a.imageVerified && a.imageUrl ? 2 : a.lowestPrice ? 1 : 0;
      const bv = b.imageVerified && b.imageUrl ? 2 : b.lowestPrice ? 1 : 0;
      return bv - av;
    })
    .slice(0, 8);

  return (
    <div className="flex flex-col">
      {/* Storefront Hero & Medicine Search */}
      <section className="relative border-b border-[#DCE7F5] bg-gradient-to-b from-white via-[#F5F9FF] to-[#F5F9FF] pb-12 pt-10 sm:pb-16 sm:pt-14">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="mx-auto max-w-3xl text-balance font-heading text-3xl font-bold leading-tight tracking-tight text-[#13263E] sm:text-5xl">
            Every medicine source,{' '}
            <span className="text-[#2465B5]">one place.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#4A5E7A] sm:text-lg">
            Browse by category, inspect verified packaging photos, compare pharmacy prices, and
            track recorded MRP changes before you buy.
          </p>

          <div className="mt-8">
            <SearchBar
              onSelectMedicine={onSelectMedicine}
              onSelectProduct={onSelectProduct}
            />
          </div>

          <div className="mx-auto mt-5 flex max-w-2xl flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-medium text-[#2465B5]">
            <button
              type="button"
              onClick={() => onComparePrices()}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 hover:underline"
            >
              Compare prices
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 hover:underline"
            >
              Browse categories
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('pharmacies')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 hover:underline"
            >
              Online pharmacies
            </button>
          </div>
        </div>
      </section>

      {/* 12 Medicine Categories */}
      <section
        id="categories"
        className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pt-12 sm:px-6 sm:pt-14 lg:px-8"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-[#13263E] sm:text-[26px]">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-[#4A5E7A]">
              Explore medicines across all 12 everyday health categories.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {MEDICINE_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICON_MAP[category.name] ?? Pill;
            return (
              <button
                key={category.slug}
                type="button"
                onClick={() => onSelectCategory(category.slug)}
                className="group flex min-h-[104px] cursor-pointer flex-col items-start justify-between rounded-2xl border border-[#DCE7F5] bg-white p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#2465B5] hover:shadow-sm"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EBF3FD] text-[#2465B5] transition-colors group-hover:bg-[#2465B5] group-hover:text-white">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="mt-3 font-heading text-sm font-semibold leading-snug text-[#13263E]">
                  {category.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Medicines Marketplace Grid */}
      <section
        id="medicines"
        className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pt-12 sm:px-6 sm:pt-14 lg:px-8"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-[#13263E] sm:text-[26px]">
              Featured Medicines
            </h2>
            <p className="mt-1 text-sm text-[#4A5E7A]">
              Neutral placeholders appear until a verified manufacturer or authorized supplier photo
              is added.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('pain-relief')}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 whitespace-nowrap text-sm font-medium text-[#2465B5] hover:underline"
          >
            View all categories
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {loading && featuredMedicines.length === 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-96 animate-pulse rounded-2xl border border-[#DCE7F5] bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredMedicines.map((medicine) => (
              <MedicineCard
                key={medicine.id}
                medicine={medicine}
                onSelectMedicine={onSelectMedicine}
                onComparePrices={(id) => onComparePrices(id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Online Pharmacies Grid */}
      <section
        id="pharmacies"
        className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="mb-8 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-[#13263E] sm:text-[26px]">
              Online Pharmacies
            </h2>
            <p className="mt-1 text-sm text-[#4A5E7A]">
              Choose a pharmacy to browse listed items or open its official website.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {PHARMACIES.map((pharmacy) => (
            <div
              key={pharmacy.id}
              className="group flex flex-col rounded-2xl border border-[#DCE7F5] bg-white p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#B8D0EC] hover:shadow-md"
            >
              <button
                type="button"
                onClick={() => onSelectPharmacy(pharmacy.id)}
                className="flex flex-1 cursor-pointer flex-col items-start text-left"
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <PharmacyBadge pharmacy={pharmacy} size="md" />
                  <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#9FB2CB] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#2465B5]" />
                </div>

                <h3 className="mt-4 font-heading text-base font-semibold leading-snug text-[#13263E]">
                  {pharmacy.name}
                </h3>
                <p className="mt-1 text-xs text-[#647894]">{pharmacy.domain}</p>
              </button>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#EEF3FA] pt-3.5">
                <button
                  type="button"
                  onClick={() => onSelectPharmacy(pharmacy.id)}
                  className="cursor-pointer whitespace-nowrap text-sm font-medium text-[#2465B5] transition-colors hover:text-[#1B4F8F]"
                >
                  Open page
                </button>
                <a
                  href={pharmacy.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-medium text-[#4A5E7A] transition-colors hover:bg-[#F5F9FF] hover:text-[#2465B5]"
                >
                  Website
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
