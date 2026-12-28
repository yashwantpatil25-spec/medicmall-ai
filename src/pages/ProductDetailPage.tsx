import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Check, Plus, Star } from 'lucide-react';
import { getPharmacyById } from '../data/pharmacies';
import { formatInr } from '../data/pharmacyProducts';
import { PharmacyBadge } from '../components/PharmacyBadge';
import { ProductImage } from '../components/ProductImage';
import { CartItem, PharmacyProduct } from '../types';

interface ProductDetailPageProps {
  product: PharmacyProduct;
  cartItems: CartItem[];
  onBackPharmacy: (pharmacyId: string) => void;
  onAddToCart: (
    pharmacyId: string,
    medicineId: string,
    itemType?: 'medicine' | 'product'
  ) => void;
}

export function ProductDetailPage({
  product,
  cartItems,
  onBackPharmacy,
  onAddToCart,
}: ProductDetailPageProps) {
  const [justAdded, setJustAdded] = useState(false);
  const pharmacy = getPharmacyById(product.pharmacyId);
  const buyUrl = product.productUrl.trim() || pharmacy?.websiteUrl || 'https://www.1mg.com';
  const hasRating = typeof product.rating === 'number';

  const qty =
    cartItems.find(
      (item) =>
        item.pharmacyId === product.pharmacyId &&
        item.medicineId === product.id &&
        (item.itemType ?? 'medicine') === 'product'
    )?.quantity ?? 0;

  const handleAdd = () => {
    onAddToCart(product.pharmacyId, product.id, 'product');
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <button
        type="button"
        onClick={() => onBackPharmacy(product.pharmacyId)}
        className="mb-6 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg pr-2 text-sm font-medium text-[#4A5E7A] transition-colors hover:text-[#2465B5]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {pharmacy?.shortName ?? 'Pharmacy'}
      </button>

      <article className="rounded-2xl border border-[#DCE7F5] bg-white p-6 sm:p-8">
        {pharmacy && (
          <div className="mb-5 flex items-center gap-3">
            <PharmacyBadge pharmacy={pharmacy} size="sm" />
            <span className="text-sm font-medium text-[#4A5E7A]">{pharmacy.name}</span>
          </div>
        )}

        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          formHint={`${product.name} ${product.pack ?? ''} ${product.sourceGroup ?? ''}`}
          className="mb-6 aspect-[4/3] w-full max-w-md rounded-2xl border border-[#E7EFFA]"
        />

        {(product.isBestseller || hasRating) && (
          <div className="mb-2.5 flex flex-wrap items-center gap-2 text-sm text-[#647894]">
            {product.isBestseller && (
              <span className="font-semibold text-[#2465B5]">Bestseller</span>
            )}
            {product.isBestseller && hasRating && <span aria-hidden="true">·</span>}
            {hasRating && (
              <span className="inline-flex items-center gap-1 tabular-nums text-[#13263E]">
                <Star
                  className="h-4 w-4 fill-[#FFD54A] text-[#C99600]"
                  aria-hidden="true"
                />
                <span className="font-medium">{product.rating}</span>
                {typeof product.reviewCount === 'number' && (
                  <span className="text-[#647894]">({product.reviewCount})</span>
                )}
              </span>
            )}
          </div>
        )}

        <h1 className="font-heading text-2xl font-bold leading-snug tracking-tight text-[#13263E] sm:text-3xl">
          {product.name}
        </h1>
        {(product.pack || product.sourceGroup) && (
          <p className="mt-2 text-base text-[#4A5E7A]">{product.pack || product.sourceGroup}</p>
        )}

        <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-y border-[#EEF3FA] py-5">
          <span className="text-2xl font-bold text-[#13263E] tabular-nums">
            {formatInr(product.price)}
          </span>
          {typeof product.originalPrice === 'number' && (
            <span className="text-base text-[#647894] line-through tabular-nums">
              {formatInr(product.originalPrice)}
            </span>
          )}
          {product.discountPercent && (
            <span className="text-sm font-semibold text-[#2465B5] tabular-nums">
              {product.discountPercent}
            </span>
          )}
          <span className="text-sm text-[#647894]">
            Price checked on {product.priceCheckedDate}
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
              justAdded
                ? 'bg-[#FFD54A] text-[#13263E]'
                : 'bg-[#2465B5] text-white hover:bg-[#1B4F8F]'
            }`}
          >
            {justAdded ? (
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
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#FFD54A] px-5 py-2.5 text-sm font-semibold text-[#13263E] transition-colors hover:bg-[#F2C430]"
          >
            Buy on {pharmacy?.shortName ?? 'website'}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {/* Do not invent ingredients, uses, doses, side effects, or warnings */}
        <dl className="mt-8 space-y-5 border-t border-[#EEF3FA] pt-6">
          <div>
            <dt className="font-heading text-sm font-semibold text-[#13263E]">Ingredients</dt>
            <dd className="mt-1 text-sm text-[#647894]">{product.ingredients || 'Not listed'}</dd>
          </div>
          <div>
            <dt className="font-heading text-sm font-semibold text-[#13263E]">Uses</dt>
            <dd className="mt-1 text-sm text-[#647894]">{product.uses || 'Not listed'}</dd>
          </div>
          <div>
            <dt className="font-heading text-sm font-semibold text-[#13263E]">Doses</dt>
            <dd className="mt-1 text-sm text-[#647894]">{product.doses || 'Not listed'}</dd>
          </div>
          <div>
            <dt className="font-heading text-sm font-semibold text-[#13263E]">Side effects</dt>
            <dd className="mt-1 text-sm text-[#647894]">{product.sideEffects || 'Not listed'}</dd>
          </div>
          <div>
            <dt className="font-heading text-sm font-semibold text-[#13263E]">Warnings</dt>
            <dd className="mt-1 text-sm text-[#647894]">{product.warnings || 'Not listed'}</dd>
          </div>
        </dl>
      </article>
    </div>
  );
}
