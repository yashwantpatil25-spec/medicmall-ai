import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Plus,
  Search,
  ShoppingCart,
  Star,
  X,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { formatInr, getProductsByPharmacy } from '../data/pharmacyProducts';
import { formatDisplayPrice, getPriceEntry, hasNumericPrice } from '../data/prices';
import { PharmacyBadge } from '../components/PharmacyBadge';
import { ProductImage } from '../components/ProductImage';
import { CartItem, Pharmacy } from '../types';

const PAGE_SIZE = 24;
const FEATURED_FILTER = 'Featured / OTC';

interface PharmacyPageProps {
  pharmacy: Pharmacy;
  cartItems: CartItem[];
  onBackHome: () => void;
  onAddToCart: (
    pharmacyId: string,
    medicineId: string,
    itemType?: 'medicine' | 'product'
  ) => void;
  onSelectMedicine: (medicineId: string) => void;
  onSelectProduct: (productId: string) => void;
  onOpenCart: () => void;
}

export function PharmacyPage({
  pharmacy,
  cartItems,
  onBackHome,
  onAddToCart,
  onSelectMedicine,
  onSelectProduct,
  onOpenCart,
}: PharmacyPageProps) {
  const { medicines } = useCatalog();
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);
  const [productQuery, setProductQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('All');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const pharmacyProducts = useMemo(() => getProductsByPharmacy(pharmacy.id), [pharmacy.id]);

  const filterGroups = useMemo(() => {
    const groups = new Set<string>();
    let hasFeatured = false;
    for (const product of pharmacyProducts) {
      if (product.sourceGroup) {
        groups.add(product.sourceGroup);
      } else {
        hasFeatured = true;
      }
    }
    const ordered: string[] = ['All'];
    if (hasFeatured && groups.size > 0) ordered.push(FEATURED_FILTER);
    for (const g of groups) ordered.push(g);
    return ordered;
  }, [pharmacyProducts]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return pharmacyProducts.filter((product) => {
      if (selectedGroup === FEATURED_FILTER && product.sourceGroup) return false;
      if (
        selectedGroup !== 'All' &&
        selectedGroup !== FEATURED_FILTER &&
        product.sourceGroup !== selectedGroup
      ) {
        return false;
      }
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.pack.toLowerCase().includes(q) ||
        (product.sourceGroup ? product.sourceGroup.toLowerCase().includes(q) : false)
      );
    });
  }, [pharmacyProducts, productQuery, selectedGroup]);

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const hasMoreProducts = visibleProducts.length < filteredProducts.length;

  const handleAdd = (id: string, itemType: 'medicine' | 'product' = 'medicine') => {
    const key = `${itemType}-${id}`;
    onAddToCart(pharmacy.id, id, itemType);
    setJustAddedKey(key);
    window.setTimeout(() => {
      setJustAddedKey((curr) => (curr === key ? null : curr));
    }, 1100);
  };

  const getItemQty = (id: string, itemType: 'medicine' | 'product' = 'medicine') =>
    cartItems.find(
      (item) =>
        item.pharmacyId === pharmacy.id &&
        item.medicineId === id &&
        (item.itemType ?? 'medicine') === itemType
    )?.quantity ?? 0;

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

      {/* Pharmacy Header Card */}
      <section className="flex flex-col gap-5 rounded-2xl border border-[#DCE7F5] bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-center gap-4">
          <PharmacyBadge pharmacy={pharmacy} size="lg" />
          <div className="min-w-0">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#13263E] sm:text-3xl">
              {pharmacy.name}
            </h1>
            <p className="mt-1 text-sm text-[#647894]">{pharmacy.domain}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={pharmacy.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#FFD54A] px-5 py-2.5 text-sm font-semibold text-[#13263E] transition-colors hover:bg-[#F2C430]"
          >
            Official website
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>

          {pharmacy.secondaryUrl && pharmacy.secondaryLabel && (
            <a
              href={pharmacy.secondaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#DCE7F5] bg-[#F5F9FF] px-4 py-2.5 text-sm font-medium text-[#2465B5] transition-colors hover:border-[#2465B5]"
            >
              {pharmacy.secondaryLabel}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </section>

      {/* Pharmacy-Specific Listed Products (Tata 1mg only) */}
      {pharmacyProducts.length > 0 && (
        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-semibold text-[#13263E] sm:text-2xl">
              Products on {pharmacy.shortName}
            </h2>
            {cartItems.some((item) => item.pharmacyId === pharmacy.id) && (
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-[#2465B5] transition-colors hover:bg-[#EBF3FD]"
              >
                <ShoppingCart className="h-4 w-4" />
                View cart
              </button>
            )}
          </div>

          {/* Search & division filter controls */}
          {pharmacyProducts.length > PAGE_SIZE && (
            <div className="mb-6 space-y-3">
              <div className="relative max-w-md">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647894]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={productQuery}
                  onChange={(e) => {
                    setProductQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder={`Filter products on ${pharmacy.shortName}`}
                  aria-label={`Filter products on ${pharmacy.shortName}`}
                  className="h-11 w-full rounded-xl border border-[#DCE7F5] bg-white pl-10 pr-10 text-sm text-[#13263E] placeholder:text-[#647894] focus:border-[#2465B5] focus:outline-none focus:ring-2 focus:ring-[#2465B5]/10"
                />
                {productQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setProductQuery('');
                      setVisibleCount(PAGE_SIZE);
                    }}
                    aria-label="Clear filter"
                    className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#647894] hover:bg-[#F5F9FF] hover:text-[#13263E]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {filterGroups.length > 2 && (
                <div
                  className="flex flex-wrap items-center gap-2"
                  role="tablist"
                  aria-label="Filter by product group"
                >
                  {filterGroups.map((group) => {
                    const isActive = selectedGroup === group;
                    return (
                      <button
                        key={group}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => {
                          setSelectedGroup(group);
                          setVisibleCount(PAGE_SIZE);
                        }}
                        className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#2465B5] text-white'
                            : 'border border-[#DCE7F5] bg-white text-[#4A5E7A] hover:border-[#2465B5] hover:text-[#2465B5]'
                        }`}
                      >
                        {group}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {visibleProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#DCE7F5] bg-white px-6 py-12 text-center">
              <p className="font-heading text-base font-semibold text-[#13263E]">
                No matching products found
              </p>
              <p className="mt-1 text-sm text-[#647894]">
                Try a different keyword or select another group above.
              </p>
              <button
                type="button"
                onClick={() => {
                  setProductQuery('');
                  setSelectedGroup('All');
                  setVisibleCount(PAGE_SIZE);
                }}
                className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-xl border border-[#DCE7F5] px-4 py-2 text-sm font-medium text-[#2465B5] hover:border-[#2465B5]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {visibleProducts.map((product) => {
                  const qty = getItemQty(product.id, 'product');
                  const isJustAdded = justAddedKey === `product-${product.id}`;
                  const buyUrl = product.productUrl.trim() || pharmacy.websiteUrl;
                  const hasRating = typeof product.rating === 'number';
                  const subtitle = product.pack || product.sourceGroup;

                  return (
                    <article
                      key={product.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white p-5 transition-shadow duration-150 hover:shadow-md"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product.id)}
                        className="flex flex-1 cursor-pointer flex-col text-left"
                      >
                        <ProductImage
                          src={product.imageUrl}
                          alt={product.name}
                          formHint={`${product.name} ${product.pack ?? ''} ${product.sourceGroup ?? ''}`}
                          className="mb-4 aspect-[4/3] w-full rounded-xl border border-[#E7EFFA]"
                        />

                        {(product.isBestseller || hasRating) && (
                          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-[#647894]">
                            {product.isBestseller && (
                              <span className="font-semibold text-[#2465B5]">Bestseller</span>
                            )}
                            {product.isBestseller && hasRating && (
                              <span aria-hidden="true">·</span>
                            )}
                            {hasRating && (
                              <span className="inline-flex items-center gap-1 tabular-nums text-[#13263E]">
                                <Star
                                  className="h-3.5 w-3.5 fill-[#FFD54A] text-[#C99600]"
                                  aria-hidden="true"
                                />
                                <span className="font-medium">{product.rating}</span>
                                {typeof product.reviewCount === 'number' && (
                                  <span className="text-[#647894]">
                                    ({product.reviewCount})
                                  </span>
                                )}
                              </span>
                            )}
                          </div>
                        )}

                        <h3 className="font-heading text-base font-semibold leading-snug text-[#13263E] hover:text-[#2465B5]">
                          {product.name}
                        </h3>
                        {subtitle && (
                          <p className="mt-1.5 text-sm text-[#4A5E7A]">{subtitle}</p>
                        )}
                      </button>

                      <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 border-t border-[#EEF3FA] pt-4">
                        <span className="text-lg font-semibold text-[#13263E] tabular-nums">
                          {formatInr(product.price)}
                        </span>
                        {typeof product.originalPrice === 'number' && (
                          <span className="text-sm text-[#647894] line-through tabular-nums">
                            {formatInr(product.originalPrice)}
                          </span>
                        )}
                        {product.discountPercent && (
                          <span className="text-xs font-semibold text-[#2465B5] tabular-nums">
                            {product.discountPercent}
                          </span>
                        )}
                        <span className="text-xs text-[#647894]">
                          Price checked on {product.priceCheckedDate}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAdd(product.id, 'product')}
                          className={`inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                            isJustAdded
                              ? 'bg-[#FFD54A] text-[#13263E]'
                              : 'bg-[#2465B5] text-white hover:bg-[#1B4F8F]'
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="h-4 w-4" />
                              Added
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4" />
                              Add to cart{qty > 0 ? ` (${qty})` : ''}
                            </>
                          )}
                        </button>

                        <a
                          href={buyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-[#FFD54A] px-3.5 py-2.5 text-sm font-semibold text-[#13263E] transition-colors hover:bg-[#F2C430]"
                        >
                          Buy on {pharmacy.shortName}
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>

              {hasMoreProducts && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-xl border border-[#2465B5] bg-white px-6 py-2.5 text-sm font-semibold text-[#2465B5] transition-colors hover:bg-[#EBF3FD]"
                  >
                    Show more products
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* Medicines Grid */}
      <section className="mt-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-xl font-semibold text-[#13263E] sm:text-2xl">
            Medicines
          </h2>
          {pharmacyProducts.length === 0 &&
            cartItems.some((item) => item.pharmacyId === pharmacy.id) && (
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-[#2465B5] transition-colors hover:bg-[#EBF3FD]"
              >
                <ShoppingCart className="h-4 w-4" />
                View cart
              </button>
            )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {medicines.map((medicine) => {
            const entry = getPriceEntry(pharmacy.id, medicine.id);
            const displayPrice = formatDisplayPrice(entry);
            const isNumeric = hasNumericPrice(entry);
            const qty = getItemQty(medicine.id, 'medicine');
            const isJustAdded = justAddedKey === `medicine-${medicine.id}`;
            const targetUrl = entry.productUrl.trim() || pharmacy.websiteUrl;

            return (
              <article
                key={medicine.id}
                className="flex flex-col rounded-2xl border border-[#DCE7F5] bg-white p-5 transition-shadow duration-150 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onSelectMedicine(medicine.id)}
                  className="flex cursor-pointer flex-col items-start text-left"
                >
                  <ProductImage
                    src={medicine.imageUrl}
                    alt={medicine.name}
                    formHint={`${medicine.form} ${medicine.marketplaceCategory}`}
                    className="mb-4 aspect-[4/3] w-full rounded-xl border border-[#E7EFFA]"
                  />
                  <div className="min-w-0 w-full">
                    <h3 className="font-heading text-lg font-semibold text-[#13263E]">
                      {medicine.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#4A5E7A]">{medicine.category}</p>
                    <p className="mt-1.5 text-xs text-[#647894]">{medicine.form}</p>
                  </div>
                </button>

                <div className="mt-5 flex flex-col gap-1 border-t border-[#EEF3FA] pt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        isNumeric ? 'text-base text-[#13263E]' : 'text-[#4A5E7A]'
                      }`}
                    >
                      {displayPrice}
                    </span>
                    <a
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-[#2465B5] hover:underline"
                    >
                      Check link
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                  {entry.dateChecked.trim() && (
                    <p className="text-xs text-[#647894]">Checked {entry.dateChecked.trim()}</p>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleAdd(medicine.id, 'medicine')}
                    className={`inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                      isJustAdded
                        ? 'bg-[#FFD54A] text-[#13263E]'
                        : 'bg-[#2465B5] text-white hover:bg-[#1B4F8F]'
                    }`}
                  >
                    {isJustAdded ? (
                      <>
                        <Check className="h-4 w-4" />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        Add to cart
                        {qty > 0 ? ` (${qty})` : ''}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectMedicine(medicine.id)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border border-[#DCE7F5] px-4 py-2.5 text-sm font-medium text-[#4A5E7A] transition-colors hover:border-[#2465B5] hover:text-[#2465B5]"
                  >
                    Details
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
