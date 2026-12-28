import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Plus } from 'lucide-react';
import { getCategorySlugByName } from '../data/categories';
import { PHARMACIES } from '../data/pharmacies';
import { formatInr } from '../data/pharmacyProducts';
import { formatDisplayPrice, getPriceEntry, hasNumericPrice } from '../data/prices';
import { fetchPriceHistory } from '../services/medicineStore';
import { ImageZoomGallery } from '../components/ImageZoomGallery';
import { PharmacyBadge } from '../components/PharmacyBadge';
import { PriceHistoryChart } from '../components/PriceHistoryChart';
import { CartItem, Medicine, PriceHistoryPoint } from '../types';

interface MedicineDetailPageProps {
  medicine: Medicine;
  cartItems: CartItem[];
  onBackHome: () => void;
  onSelectCategory: (categorySlug: string) => void;
  onSelectPharmacy: (pharmacyId: string) => void;
  onComparePrices: (medicineId: string) => void;
  onAddToCart: (pharmacyId: string, medicineId: string) => void;
}

export function MedicineDetailPage({
  medicine,
  cartItems,
  onBackHome,
  onSelectCategory,
  onSelectPharmacy,
  onComparePrices,
  onAddToCart,
}: MedicineDetailPageProps) {
  const [justAddedPharmacyId, setJustAddedPharmacyId] = useState<string | null>(null);
  const [remoteHistory, setRemoteHistory] = useState<PriceHistoryPoint[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setHistoryLoading(true);
    fetchPriceHistory(medicine.id)
      .then((rows) => {
        if (active) setRemoteHistory(rows);
      })
      .catch(() => {
        if (active) setRemoteHistory([]);
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [medicine.id]);

  const combinedHistory = useMemo(() => {
    const base = medicine.baselineHistory ?? [];
    const seen = new Set(base.map((p) => `${p.recordedDate}-${p.pharmacyName}-${p.price}`));
    const merged = [...base];
    for (const p of remoteHistory) {
      const key = `${p.recordedDate}-${p.pharmacyName}-${p.price}`;
      if (!seen.has(key)) {
        merged.push(p);
      }
    }
    return merged.sort((a, b) => a.recordedDate.localeCompare(b.recordedDate));
  }, [medicine.baselineHistory, remoteHistory]);

  const galleryImages = useMemo(() => {
    if (medicine.imageUrls && medicine.imageUrls.length > 0) return medicine.imageUrls;
    return medicine.imageUrl ? [medicine.imageUrl] : [];
  }, [medicine.imageUrl, medicine.imageUrls]);

  const hasMrp = typeof medicine.mrp === 'number' && medicine.mrp > 0;
  const hasLowest = typeof medicine.lowestPrice === 'number' && medicine.lowestPrice > 0;
  const discountPct =
    hasMrp && hasLowest && medicine.mrp! > medicine.lowestPrice!
      ? Math.round(((medicine.mrp! - medicine.lowestPrice!) / medicine.mrp!) * 100)
      : 0;

  const handleAdd = (pharmacyId: string) => {
    onAddToCart(pharmacyId, medicine.id);
    setJustAddedPharmacyId(pharmacyId);
    window.setTimeout(() => {
      setJustAddedPharmacyId((curr) => (curr === pharmacyId ? null : curr));
    }, 1000);
  };

  const getItemQty = (pharmacyId: string) =>
    cartItems.find(
      (item) =>
        item.pharmacyId === pharmacyId &&
        item.medicineId === medicine.id &&
        (item.itemType ?? 'medicine') === 'medicine'
    )?.quantity ?? 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-[#4A5E7A]">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg pr-2 font-medium transition-colors hover:text-[#2465B5]"
        >
          <ArrowLeft className="h-4 w-4" />
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onSelectCategory(getCategorySlugByName(medicine.marketplaceCategory))}
          className="cursor-pointer font-medium hover:text-[#2465B5] hover:underline"
        >
          {medicine.marketplaceCategory}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Main Medicine Profile + Zoom Gallery + Price History */}
        <article className="space-y-8 rounded-2xl border border-[#DCE7F5] bg-white p-6 sm:p-8 lg:col-span-7">
          <ImageZoomGallery
            alt={medicine.name}
            images={galleryImages}
            captions={medicine.imageCaptions}
            source={medicine.imageSource}
            verified={medicine.imageVerified}
            formHint={`${medicine.form} ${medicine.marketplaceCategory}`}
          />

          <div className="border-b border-[#EEF3FA] pb-6">
            <p className="text-sm font-medium text-[#2465B5]">{medicine.marketplaceCategory}</p>
            <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-[#13263E] sm:text-3xl">
              {medicine.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
              {hasLowest ? (
                <span className="text-2xl font-bold text-[#13263E]">
                  {formatInr(medicine.lowestPrice!)}
                </span>
              ) : (
                <span className="text-lg font-semibold text-[#4A5E7A]">
                  See price on website
                </span>
              )}
              {hasMrp && (!hasLowest || medicine.mrp! > medicine.lowestPrice!) && (
                <span className="text-base text-[#647894] line-through">
                  MRP {formatInr(medicine.mrp!)}
                </span>
              )}
              {discountPct > 0 && (
                <span className="text-sm font-semibold text-[#1D7A4C]">{discountPct}% off</span>
              )}
              {medicine.lowestPharmacy && hasLowest && (
                <span className="text-xs text-[#647894]">
                  Lowest listed · {medicine.lowestPharmacy}
                </span>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onComparePrices(medicine.id)}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFD54A] px-5 py-2.5 text-sm font-semibold text-[#13263E] transition-colors hover:bg-[#F2C430]"
              >
                Compare prices
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              {medicine.lowestPharmacyUrl && (
                <a
                  href={medicine.lowestPharmacyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DCE7F5] px-4 py-2.5 text-sm font-medium text-[#2465B5] transition-colors hover:border-[#2465B5]"
                >
                  Open {medicine.lowestPharmacy || 'pharmacy'}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-5 border-b border-[#EEF3FA] pb-6 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-[#647894]">Brand</dt>
              <dd className="mt-1 text-[15px] font-medium text-[#13263E]">
                {medicine.brand || 'Not listed'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#647894]">Manufacturer</dt>
              <dd className="mt-1 text-[15px] font-medium text-[#13263E]">
                {medicine.manufacturer || 'Not listed'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#647894]">Active ingredient</dt>
              <dd className="mt-1 text-[15px] font-medium leading-snug text-[#13263E]">
                {medicine.ingredient || 'Not listed'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#647894]">Strength</dt>
              <dd className="mt-1 text-[15px] font-medium text-[#13263E]">
                {medicine.strength || 'Not listed'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#647894]">Dosage form</dt>
              <dd className="mt-1 text-[15px] font-medium leading-snug text-[#13263E]">
                {medicine.form || 'Not listed'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#647894]">Pack size</dt>
              <dd className="mt-1 text-[15px] font-medium text-[#13263E]">
                {medicine.packSize || 'Not listed'}
              </dd>
            </div>
          </dl>

          {/* Price History Section */}
          <section className="border-b border-[#EEF3FA] pb-6">
            <h2 className="font-heading text-lg font-semibold text-[#13263E]">Price history</h2>
            <p className="mt-1 text-xs text-[#647894]">
              Recorded MRP revisions and verified snapshots stored in Firestore.
            </p>
            <div className="mt-4">
              {historyLoading && combinedHistory.length === 0 ? (
                <div className="h-44 animate-pulse rounded-xl bg-[#F5F9FF]" />
              ) : (
                <PriceHistoryChart points={combinedHistory} />
              )}
            </div>
          </section>

          {/* Medical info (only rendered when actually present — never invented!) */}
          {(medicine.commonUses.length > 0 ||
            medicine.sideEffects.length > 0 ||
            medicine.warnings.length > 0) && (
            <div className="space-y-7">
              {medicine.commonUses.length > 0 && (
                <section>
                  <h2 className="font-heading text-lg font-semibold text-[#13263E]">Common uses</h2>
                  <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-[#4A5E7A]">
                    {medicine.commonUses.map((use, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2465B5]"
                        />
                        <span>{use}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {medicine.sideEffects.length > 0 && (
                <section className="border-t border-[#EEF3FA] pt-6">
                  <h2 className="font-heading text-lg font-semibold text-[#13263E]">Side effects</h2>
                  <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-[#4A5E7A]">
                    {medicine.sideEffects.map((effect, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#647894]"
                        />
                        <span>{effect}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {medicine.warnings.length > 0 && (
                <section className="border-t border-[#EEF3FA] pt-6">
                  <h2 className="font-heading text-lg font-semibold text-[#13263E]">Warnings</h2>
                  <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-[#4A5E7A]">
                    {medicine.warnings.map((warning, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D99B00]"
                        />
                        <span>{warning}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </article>

        {/* Pharmacy Comparison Sidebar */}
        <aside className="rounded-2xl border border-[#DCE7F5] bg-white p-5 sm:p-6 lg:col-span-5 lg:sticky lg:top-20">
          <h2 className="font-heading text-lg font-semibold text-[#13263E]">
            Check on pharmacy websites
          </h2>
          <p className="mt-1 text-sm text-[#647894]">
            Add {medicine.name} to your cart under any pharmacy below.
          </p>

          <ul className="mt-5 divide-y divide-[#EEF3FA]">
            {PHARMACIES.map((pharmacy) => {
              const entry = getPriceEntry(pharmacy.id, medicine.id);
              const priceLabel =
                !hasNumericPrice(entry) &&
                medicine.lowestPharmacy === pharmacy.name &&
                hasLowest
                  ? formatInr(medicine.lowestPrice!)
                  : formatDisplayPrice(entry);
              const isNumeric =
                hasNumericPrice(entry) ||
                (medicine.lowestPharmacy === pharmacy.name && hasLowest);
              const targetUrl = entry.productUrl.trim() || pharmacy.websiteUrl;
              const qty = getItemQty(pharmacy.id);
              const isJustAdded = justAddedPharmacyId === pharmacy.id;

              return (
                <li
                  key={pharmacy.id}
                  className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <PharmacyBadge pharmacy={pharmacy} size="sm" />
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectPharmacy(pharmacy.id)}
                        className="block max-w-full cursor-pointer truncate text-left font-heading text-sm font-semibold text-[#13263E] hover:text-[#2465B5]"
                      >
                        {pharmacy.name}
                      </button>
                      <p
                        className={`text-xs tabular-nums ${
                          isNumeric ? 'font-semibold text-[#13263E]' : 'text-[#647894]'
                        }`}
                      >
                        {priceLabel}
                        {entry.dateChecked.trim() ? ` · ${entry.dateChecked.trim()}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <a
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${pharmacy.name} website`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE7F5] text-[#4A5E7A] transition-colors hover:border-[#2465B5] hover:text-[#2465B5]"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleAdd(pharmacy.id)}
                      className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                        isJustAdded
                          ? 'bg-[#FFD54A] text-[#13263E]'
                          : 'bg-[#2465B5] text-white hover:bg-[#1B4F8F]'
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Added
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          Add{qty > 0 ? ` (${qty})` : ''}
                        </>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
