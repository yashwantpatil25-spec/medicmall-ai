import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Check, Plus } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { PHARMACIES } from '../data/pharmacies';
import { formatInr } from '../data/pharmacyProducts';
import { formatDisplayPrice, getPriceEntry, hasNumericPrice } from '../data/prices';
import { fetchPriceHistory } from '../services/medicineStore';
import { PharmacyBadge } from '../components/PharmacyBadge';
import { PriceHistoryChart } from '../components/PriceHistoryChart';
import { ProductImage } from '../components/ProductImage';
import { CartItem, PriceHistoryPoint } from '../types';

interface ComparePageProps {
  initialMedicineId?: string;
  cartItems: CartItem[];
  onBackHome: () => void;
  onSelectMedicine: (medicineId: string) => void;
  onSelectPharmacy: (pharmacyId: string) => void;
  onAddToCart: (pharmacyId: string, medicineId: string) => void;
}

export function ComparePage({
  initialMedicineId,
  cartItems,
  onBackHome,
  onSelectMedicine,
  onSelectPharmacy,
  onAddToCart,
}: ComparePageProps) {
  const { medicines } = useCatalog();
  const [primaryId, setPrimaryId] = useState<string>(
    initialMedicineId && medicines.some((m) => m.id === initialMedicineId)
      ? initialMedicineId
      : medicines[0]?.id ?? ''
  );
  const [compareWithId, setCompareWithId] = useState<string>('');
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);
  const [remoteHistory, setRemoteHistory] = useState<PriceHistoryPoint[]>([]);

  useEffect(() => {
    if (initialMedicineId && medicines.some((m) => m.id === initialMedicineId)) {
      setPrimaryId(initialMedicineId);
    }
  }, [initialMedicineId, medicines]);

  const primary = medicines.find((m) => m.id === primaryId) ?? medicines[0];
  const secondary = compareWithId ? medicines.find((m) => m.id === compareWithId) : undefined;

  useEffect(() => {
    if (!primary) return;
    let active = true;
    fetchPriceHistory(primary.id)
      .then((rows) => {
        if (active) setRemoteHistory(rows);
      })
      .catch(() => {
        if (active) setRemoteHistory([]);
      });
    return () => {
      active = false;
    };
  }, [primary]);

  const combinedHistory = useMemo(() => {
    if (!primary) return [];
    const base = primary.baselineHistory ?? [];
    const seen = new Set(base.map((p) => `${p.recordedDate}-${p.pharmacyName}-${p.price}`));
    const merged = [...base];
    for (const p of remoteHistory) {
      const key = `${p.recordedDate}-${p.pharmacyName}-${p.price}`;
      if (!seen.has(key)) merged.push(p);
    }
    return merged.sort((a, b) => a.recordedDate.localeCompare(b.recordedDate));
  }, [primary, remoteHistory]);

  if (!primary) return null;

  const handleAdd = (pharmacyId: string, medicineId: string) => {
    const key = `${pharmacyId}-${medicineId}`;
    onAddToCart(pharmacyId, medicineId);
    setJustAddedKey(key);
    window.setTimeout(() => {
      setJustAddedKey((curr) => (curr === key ? null : curr));
    }, 1000);
  };

  const getDiscountPct = (mrp?: number, lowest?: number) =>
    mrp && lowest && mrp > lowest ? Math.round(((mrp - lowest) / mrp) * 100) : 0;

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

      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#13263E]">
            Compare Prices
          </h1>
          <p className="mt-1 text-sm text-[#4A5E7A]">
            Compare packaging details, MRP, lowest listed pharmacy prices, and recorded history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={primary.id}
            onChange={(e) => setPrimaryId(e.target.value)}
            aria-label="Select medicine to compare"
            className="h-11 max-w-xs rounded-xl border border-[#DCE7F5] bg-white px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
          >
            {medicines.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            value={compareWithId}
            onChange={(e) => setCompareWithId(e.target.value)}
            aria-label="Compare side by side with another medicine"
            className="h-11 max-w-xs rounded-xl border border-[#DCE7F5] bg-white px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
          >
            <option value="">Optional: compare side by side</option>
            {medicines
              .filter((m) => m.id !== primary.id)
              .map((m) => (
                <option key={m.id} value={m.id}>
                  vs. {m.name}
                </option>
              ))}
          </select>
        </div>
      </header>

      {/* Visual Medicine Summary / Side-by-Side Comparison */}
      <section
        className={`mb-8 grid grid-cols-1 gap-5 ${secondary ? 'md:grid-cols-2' : ''}`}
      >
        {[primary, ...(secondary ? [secondary] : [])].map((med) => {
          const disc = getDiscountPct(med.mrp, med.lowestPrice);
          return (
            <div
              key={med.id}
              className="flex flex-col gap-5 rounded-2xl border border-[#DCE7F5] bg-white p-5 sm:flex-row sm:items-center sm:p-6"
            >
              <button
                type="button"
                onClick={() => onSelectMedicine(med.id)}
                className="shrink-0 cursor-pointer"
              >
                <ProductImage
                  src={med.imageUrl}
                  alt={med.name}
                  formHint={`${med.form} ${med.marketplaceCategory}`}
                  fit="contain"
                  placeholderLabel="No verified photo"
                  className="h-36 w-full rounded-xl border border-[#EEF3FA] sm:h-32 sm:w-36"
                />
              </button>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-[#2465B5]">{med.marketplaceCategory}</p>
                <button
                  type="button"
                  onClick={() => onSelectMedicine(med.id)}
                  className="mt-0.5 cursor-pointer text-left font-heading text-lg font-semibold leading-snug text-[#13263E] hover:text-[#2465B5]"
                >
                  {med.name}
                </button>
                <p className="mt-1 text-xs text-[#4A5E7A]">
                  {[med.brand, med.manufacturer].filter((v) => v && v !== 'Not listed').join(' · ') ||
                    'Manufacturer not listed'}
                </p>
                <p className="mt-1 text-xs text-[#647894]">
                  {[med.strength, med.form, med.packSize]
                    .filter((v) => v && v !== 'Not listed')
                    .join(' · ')}
                </p>

                <div className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 tabular-nums">
                  {med.lowestPrice ? (
                    <span className="text-xl font-bold text-[#13263E]">
                      {formatInr(med.lowestPrice)}
                    </span>
                  ) : (
                    <span className="text-sm font-semibold text-[#4A5E7A]">
                      See price on website
                    </span>
                  )}
                  {med.mrp && (!med.lowestPrice || med.mrp > med.lowestPrice) && (
                    <span className="text-xs text-[#647894] line-through">
                      MRP {formatInr(med.mrp)}
                    </span>
                  )}
                  {disc > 0 && (
                    <span className="text-xs font-semibold text-[#1D7A4C]">{disc}% off</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Price History Chart for Primary Medicine */}
      <section className="mb-8 rounded-2xl border border-[#DCE7F5] bg-white p-6">
        <h2 className="font-heading text-lg font-semibold text-[#13263E]">
          Price history · {primary.name}
        </h2>
        <p className="mt-1 text-xs text-[#647894]">
          Includes documented GST MRP revision entries and admin-recorded Firestore snapshots.
        </p>
        <div className="mt-4">
          <PriceHistoryChart points={combinedHistory} />
        </div>
      </section>

      {/* 12-Pharmacy Comparison Table */}
      <section className="overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white">
        <div className="border-b border-[#DCE7F5] px-5 py-4 sm:px-6">
          <h2 className="font-heading text-lg font-semibold text-[#13263E]">
            Pharmacy comparison · {primary.name}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EEF3FA] bg-[#F9FCFF] text-xs font-medium text-[#647894]">
                <th className="px-5 py-3 sm:px-6">Pharmacy</th>
                <th className="px-4 py-3">Listed price</th>
                <th className="px-4 py-3">Date checked</th>
                <th className="px-5 py-3 text-right sm:px-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3FA]">
              {PHARMACIES.map((pharmacy) => {
                const entry = getPriceEntry(pharmacy.id, primary.id);
                const isLowestMatch =
                  !hasNumericPrice(entry) &&
                  primary.lowestPharmacy === pharmacy.name &&
                  typeof primary.lowestPrice === 'number' &&
                  primary.lowestPrice > 0;
                const priceLabel = isLowestMatch
                  ? formatInr(primary.lowestPrice!)
                  : formatDisplayPrice(entry);
                const targetUrl =
                  entry.productUrl.trim() ||
                  (isLowestMatch && primary.lowestPharmacyUrl
                    ? primary.lowestPharmacyUrl
                    : pharmacy.websiteUrl);
                const qty =
                  cartItems.find(
                    (i) =>
                      i.pharmacyId === pharmacy.id &&
                      i.medicineId === primary.id &&
                      (i.itemType ?? 'medicine') === 'medicine'
                  )?.quantity ?? 0;
                const isAdded = justAddedKey === `${pharmacy.id}-${primary.id}`;

                return (
                  <tr key={pharmacy.id} className="hover:bg-[#F9FCFF]">
                    <td className="px-5 py-3.5 sm:px-6">
                      <button
                        type="button"
                        onClick={() => onSelectPharmacy(pharmacy.id)}
                        className="flex cursor-pointer items-center gap-3 text-left"
                      >
                        <PharmacyBadge pharmacy={pharmacy} size="sm" />
                        <span className="font-heading font-semibold text-[#13263E] hover:text-[#2465B5]">
                          {pharmacy.name}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">
                      <span
                        className={
                          isLowestMatch || hasNumericPrice(entry)
                            ? 'font-semibold text-[#13263E]'
                            : 'text-[#647894]'
                        }
                      >
                        {priceLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#647894] tabular-nums">
                      {entry.dateChecked.trim() || (isLowestMatch ? '2025-09-22' : 'Not checked')}
                    </td>
                    <td className="px-5 py-3.5 text-right sm:px-6">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap rounded-xl border border-[#DCE7F5] px-3 text-xs font-medium text-[#2465B5] hover:border-[#2465B5]"
                        >
                          Visit
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleAdd(pharmacy.id, primary.id)}
                          className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors ${
                            isAdded
                              ? 'bg-[#FFD54A] text-[#13263E]'
                              : 'bg-[#2465B5] text-white hover:bg-[#1B4F8F]'
                          }`}
                        >
                          {isAdded ? (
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
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
