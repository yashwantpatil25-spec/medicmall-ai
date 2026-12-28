import { ArrowLeft, ArrowUpRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { getPharmacyById } from '../data/pharmacies';
import { formatInr, getPharmacyProductById } from '../data/pharmacyProducts';
import { formatDisplayPrice, getPriceEntry, hasNumericPrice } from '../data/prices';
import { PharmacyBadge } from '../components/PharmacyBadge';
import { ProductImage } from '../components/ProductImage';
import { CartItem } from '../types';

interface CartPageProps {
  cartItems: CartItem[];
  onBackHome: () => void;
  onSelectPharmacy: (pharmacyId: string) => void;
  onSelectMedicine: (medicineId: string) => void;
  onSelectProduct: (productId: string) => void;
  onUpdateQuantity: (
    pharmacyId: string,
    medicineId: string,
    delta: number,
    itemType?: 'medicine' | 'product'
  ) => void;
  onRemoveItem: (
    pharmacyId: string,
    medicineId: string,
    itemType?: 'medicine' | 'product'
  ) => void;
  onClearCart: () => void;
}

export function CartPage({
  cartItems,
  onBackHome,
  onSelectPharmacy,
  onSelectMedicine,
  onSelectProduct,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartPageProps) {
  const { getMedicine } = useCatalog();
  const grouped = new Map<string, CartItem[]>();
  for (const item of cartItems) {
    const existing = grouped.get(item.pharmacyId) ?? [];
    existing.push(item);
    grouped.set(item.pharmacyId, existing);
  }

  const groups = Array.from(grouped.entries())
    .map(([pharmacyId, items]) => ({
      pharmacy: getPharmacyById(pharmacyId),
      items,
    }))
    .filter((group): group is { pharmacy: NonNullable<typeof group.pharmacy>; items: CartItem[] } =>
      Boolean(group.pharmacy)
    );

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <button
        type="button"
        onClick={onBackHome}
        className="mb-6 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg pr-2 text-sm font-medium text-[#4A5E7A] transition-colors hover:text-[#2465B5]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#13263E]">
            Your Cart
          </h1>
          <p className="mt-1 text-sm text-[#4A5E7A]">
            Grouped by pharmacy. Continue on each pharmacy&apos;s official website to complete your
            purchase.
          </p>
        </div>

        {groups.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="min-h-[40px] cursor-pointer rounded-xl px-3 text-sm font-medium text-[#647894] transition-colors hover:bg-white hover:text-[#C43C35]"
          >
            Clear cart
          </button>
        )}
      </div>

      {groups.length === 0 ? (
        <section className="flex flex-col items-center rounded-2xl border border-[#DCE7F5] bg-white px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EBF3FD] text-[#2465B5]">
            <ShoppingCart className="h-7 w-7" />
          </div>
          <h2 className="mt-5 font-heading text-xl font-semibold text-[#13263E]">
            Your cart is empty
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#4A5E7A]">
            Open any pharmacy or search for a medicine to add items to your list.
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-[#2465B5] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B4F8F]"
          >
            Browse pharmacies
          </button>
        </section>
      ) : (
        <div className="space-y-6">
          {groups.map(({ pharmacy, items }) => {
            const getItemNumericPrice = (item: CartItem): number | null => {
              if ((item.itemType ?? 'medicine') === 'product') {
                const prod = getPharmacyProductById(item.medicineId);
                return prod ? prod.price : null;
              }
              const entry = getPriceEntry(pharmacy.id, item.medicineId);
              if (!hasNumericPrice(entry)) return null;
              return Number(entry.price.trim().replace(/,/g, ''));
            };

            const prices = items.map(getItemNumericPrice);
            const allHaveNumericPrices = prices.every((p): p is number => p !== null);
            const numericSubtotal = allHaveNumericPrices
              ? items.reduce((sum, item, idx) => sum + (prices[idx] ?? 0) * item.quantity, 0)
              : null;

            const singleBuyUrl =
              items.length === 1
                ? (items[0].itemType ?? 'medicine') === 'product'
                  ? getPharmacyProductById(items[0].medicineId)?.productUrl.trim() ||
                    pharmacy.websiteUrl
                  : getPriceEntry(pharmacy.id, items[0].medicineId).productUrl.trim() ||
                    pharmacy.websiteUrl
                : pharmacy.websiteUrl;

            return (
              <section
                key={pharmacy.id}
                className="overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE7F5] bg-[#F9FCFF] px-5 py-4 sm:px-6">
                  <button
                    type="button"
                    onClick={() => onSelectPharmacy(pharmacy.id)}
                    className="flex min-w-0 cursor-pointer items-center gap-3 text-left"
                  >
                    <PharmacyBadge pharmacy={pharmacy} size="sm" />
                    <div className="min-w-0">
                      <h2 className="truncate font-heading text-base font-semibold text-[#13263E] hover:text-[#2465B5]">
                        {pharmacy.name}
                      </h2>
                      <p className="text-xs text-[#647894]">{pharmacy.domain}</p>
                    </div>
                  </button>

                  <a
                    href={singleBuyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#FFD54A] px-4 py-2 text-sm font-semibold text-[#13263E] transition-colors hover:bg-[#F2C430]"
                  >
                    Buy on {pharmacy.shortName}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>

                <ul className="divide-y divide-[#EEF3FA]">
                  {items.map((item) => {
                    const itemType = item.itemType ?? 'medicine';

                    if (itemType === 'product') {
                      const product = getPharmacyProductById(item.medicineId);
                      if (!product) return null;

                      return (
                        <li
                          key={`${item.pharmacyId}-product-${item.medicineId}`}
                          className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product.id)}
                            className="flex min-w-0 cursor-pointer items-center gap-3.5 text-left"
                          >
                            <ProductImage
                              src={product.imageUrl}
                              alt={product.name}
                              formHint={`${product.name} ${product.pack ?? ''} ${product.sourceGroup ?? ''}`}
                              compact
                              className="h-14 w-14 shrink-0 rounded-xl border border-[#E7EFFA]"
                            />
                            <div className="min-w-0">
                              <p className="font-heading text-base font-semibold text-[#13263E] hover:text-[#2465B5]">
                                {product.name}
                              </p>
                              {(product.pack || product.sourceGroup) && (
                                <p className="text-xs text-[#647894]">
                                  {product.pack || product.sourceGroup}
                                </p>
                              )}
                              <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-xs tabular-nums">
                                <span className="font-semibold text-[#13263E]">
                                  {formatInr(product.price)}
                                </span>
                                {typeof product.originalPrice === 'number' && (
                                  <span className="text-[#647894] line-through">
                                    {formatInr(product.originalPrice)}
                                  </span>
                                )}
                                {product.discountPercent && (
                                  <span className="font-semibold text-[#2465B5]">
                                    {product.discountPercent}
                                  </span>
                                )}
                                <span className="text-[#647894]">
                                  Price checked on {product.priceCheckedDate}
                                </span>
                              </p>
                            </div>
                          </button>

                          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                            <div
                              className="inline-flex items-center rounded-xl border border-[#DCE7F5] bg-[#F5F9FF] p-0.5"
                              role="group"
                              aria-label={`Quantity for ${product.name}`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(item.pharmacyId, item.medicineId, -1, 'product')
                                }
                                aria-label={`Decrease quantity of ${product.name}`}
                                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#13263E] transition-colors hover:bg-white hover:text-[#2465B5]"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="min-w-[32px] text-center text-sm font-semibold text-[#13263E] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(item.pharmacyId, item.medicineId, 1, 'product')
                                }
                                aria-label={`Increase quantity of ${product.name}`}
                                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#13263E] transition-colors hover:bg-white hover:text-[#2465B5]"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>

                            <a
                              href={product.productUrl.trim() || pharmacy.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-xl border border-[#DCE7F5] px-3 text-xs font-medium text-[#2465B5] transition-colors hover:border-[#2465B5]"
                            >
                              {product.productUrl.trim() ? 'Product link' : pharmacy.shortName}
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>

                            <button
                              type="button"
                              onClick={() =>
                                onRemoveItem(item.pharmacyId, item.medicineId, 'product')
                              }
                              aria-label={`Remove ${product.name} from ${pharmacy.name}`}
                              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[#647894] transition-colors hover:bg-[#FEF2F2] hover:text-[#C43C35]"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </li>
                      );
                    }

                    const medicine = getMedicine(item.medicineId);
                    if (!medicine) return null;
                    const entry = getPriceEntry(pharmacy.id, medicine.id);
                    const priceLabel = formatDisplayPrice(entry);
                    const isNumeric = hasNumericPrice(entry);

                    return (
                      <li
                        key={`${item.pharmacyId}-medicine-${item.medicineId}`}
                        className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectMedicine(medicine.id)}
                          className="flex min-w-0 cursor-pointer items-center gap-3.5 text-left"
                        >
                          <ProductImage
                            src={medicine.imageUrl}
                            alt={medicine.name}
                            formHint={`${medicine.form} ${medicine.marketplaceCategory}`}
                            compact
                            className="h-14 w-14 shrink-0 rounded-xl border border-[#E7EFFA]"
                          />
                          <div className="min-w-0">
                            <p className="font-heading text-base font-semibold text-[#13263E] hover:text-[#2465B5]">
                              {medicine.name}
                            </p>
                            <p className="truncate text-xs text-[#647894]">{medicine.form}</p>
                            <p
                              className={`mt-1 text-xs tabular-nums ${
                                isNumeric ? 'font-semibold text-[#13263E]' : 'text-[#4A5E7A]'
                              }`}
                            >
                              {priceLabel}
                              {entry.dateChecked.trim()
                                ? ` · Checked ${entry.dateChecked.trim()}`
                                : ''}
                            </p>
                          </div>
                        </button>

                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                          <div
                            className="inline-flex items-center rounded-xl border border-[#DCE7F5] bg-[#F5F9FF] p-0.5"
                            role="group"
                            aria-label={`Quantity for ${medicine.name}`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.pharmacyId, item.medicineId, -1, 'medicine')
                              }
                              aria-label={`Decrease quantity of ${medicine.name}`}
                              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#13263E] transition-colors hover:bg-white hover:text-[#2465B5]"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="min-w-[32px] text-center text-sm font-semibold text-[#13263E] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.pharmacyId, item.medicineId, 1, 'medicine')
                              }
                              aria-label={`Increase quantity of ${medicine.name}`}
                              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#13263E] transition-colors hover:bg-white hover:text-[#2465B5]"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onRemoveItem(item.pharmacyId, item.medicineId, 'medicine')
                            }
                            aria-label={`Remove ${medicine.name} from ${pharmacy.name}`}
                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[#647894] transition-colors hover:bg-[#FEF2F2] hover:text-[#C43C35]"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF3FA] bg-white px-5 py-3.5 text-sm sm:px-6">
                  <span className="text-[#647894]">Estimated total</span>
                  <span className="font-semibold text-[#13263E] tabular-nums">
                    {numericSubtotal !== null ? formatInr(Number(numericSubtotal.toFixed(2))) : 'See price on website'}
                  </span>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
