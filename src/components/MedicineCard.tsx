import { ArrowRight } from 'lucide-react';
import { formatInr } from '../data/pharmacyProducts';
import { Medicine } from '../types';
import { ProductImage } from './ProductImage';

interface MedicineCardProps {
  medicine: Medicine;
  onSelectMedicine: (medicineId: string) => void;
  onComparePrices: (medicineId: string) => void;
}

export function MedicineCard({
  medicine,
  onSelectMedicine,
  onComparePrices,
}: MedicineCardProps) {
  const hasMrp = typeof medicine.mrp === 'number' && medicine.mrp > 0;
  const hasLowest = typeof medicine.lowestPrice === 'number' && medicine.lowestPrice > 0;
  const discountPct =
    hasMrp && hasLowest && medicine.mrp! > medicine.lowestPrice!
      ? Math.round(((medicine.mrp! - medicine.lowestPrice!) / medicine.mrp!) * 100)
      : 0;

  const strengthAndForm = [
    medicine.strength && medicine.strength !== 'Not listed' ? medicine.strength : '',
    medicine.form,
  ]
    .filter(Boolean)
    .join(' · ');

  const brandAndMfg = [medicine.brand, medicine.manufacturer]
    .filter((v) => v && v !== 'Not listed')
    .join(' · ');

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white transition-all duration-150 hover:-translate-y-0.5 hover:border-[#B8D0EC] hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelectMedicine(medicine.id)}
        className="flex flex-1 cursor-pointer flex-col text-left"
      >
        {/* Top Packaging Photograph / Honest Placeholder */}
        <div className="relative border-b border-[#EEF3FA] bg-white">
          <ProductImage
            src={medicine.imageUrl}
            alt={medicine.name}
            formHint={`${medicine.form} ${medicine.marketplaceCategory}`}
            fit="contain"
            placeholderLabel="No verified photo yet"
            className="aspect-[4/3] w-full"
          />
          {medicine.imageVerified && medicine.imageUrl && (
            <span className="absolute bottom-2 left-2 rounded bg-white/95 px-2 py-0.5 text-[11px] font-medium text-[#2465B5]">
              Verified photo
            </span>
          )}
          {medicine.imageUrls && medicine.imageUrls.length > 1 && (
            <span className="absolute bottom-2 right-2 rounded bg-[#13263E]/80 px-2 py-0.5 text-[11px] font-medium text-white tabular-nums">
              {medicine.imageUrls.length} photos
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <p className="text-xs font-medium text-[#2465B5]">
            {medicine.marketplaceCategory}
          </p>

          <h3 className="mt-1 font-heading text-base font-semibold leading-snug text-[#13263E] group-hover:text-[#2465B5]">
            {medicine.name}
          </h3>

          {brandAndMfg && (
            <p className="mt-1 text-xs text-[#4A5E7A]">{brandAndMfg}</p>
          )}

          <dl className="mt-3 space-y-1 text-xs text-[#647894]">
            <div className="flex gap-1.5">
              <dt className="shrink-0 font-medium text-[#4A5E7A]">Ingredient:</dt>
              <dd className="line-clamp-1">{medicine.ingredient || 'Not listed'}</dd>
            </div>
            {strengthAndForm && (
              <div className="flex gap-1.5">
                <dt className="shrink-0 font-medium text-[#4A5E7A]">Form:</dt>
                <dd className="line-clamp-1">{strengthAndForm}</dd>
              </div>
            )}
            <div className="flex gap-1.5">
              <dt className="shrink-0 font-medium text-[#4A5E7A]">Pack:</dt>
              <dd className="truncate">{medicine.packSize || 'Not listed'}</dd>
            </div>
          </dl>

          {/* Pricing summary block */}
          <div className="mt-auto border-t border-[#EEF3FA] pt-3.5 mt-4">
            {hasLowest || hasMrp ? (
              <div className="flex flex-col gap-0.5">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
                  {hasLowest ? (
                    <span className="text-lg font-bold text-[#13263E]">
                      {formatInr(medicine.lowestPrice!)}
                    </span>
                  ) : (
                    <span className="text-sm font-semibold text-[#4A5E7A]">
                      See price on website
                    </span>
                  )}
                  {hasMrp && (!hasLowest || medicine.mrp! > medicine.lowestPrice!) && (
                    <span className="text-xs text-[#647894] line-through">
                      MRP {formatInr(medicine.mrp!)}
                    </span>
                  )}
                  {discountPct > 0 && (
                    <span className="text-xs font-semibold text-[#1D7A4C]">
                      {discountPct}% off
                    </span>
                  )}
                </div>
                {medicine.lowestPharmacy && hasLowest && (
                  <p className="text-[11px] text-[#647894]">
                    Lowest listed · {medicine.lowestPharmacy}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm font-medium text-[#4A5E7A]">
                See price on website
              </p>
            )}
          </div>
        </div>
      </button>

      <div className="border-t border-[#EEF3FA] px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => onComparePrices(medicine.id)}
          className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#FFD54A] px-4 py-2 text-sm font-semibold text-[#13263E] transition-colors hover:bg-[#F2C430]"
        >
          Compare prices
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
