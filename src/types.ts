export type MedicineCategoryName =
  | 'Pain relief'
  | 'Fever'
  | 'Cold and cough'
  | 'Allergy'
  | 'Diabetes'
  | 'Blood pressure'
  | 'Vitamins and supplements'
  | 'Digestive health'
  | 'Skin care'
  | 'First aid'
  | 'Baby care'
  | 'Personal care';

export interface MedicineCategoryInfo {
  slug: string;
  name: MedicineCategoryName;
  shortDescription: string;
}

export interface Pharmacy {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  websiteUrl: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  domain: string;
  regionNote: string;
  logoUrl?: string;
  logoFit?: 'cover' | 'contain';
}

export type MedicineVisualKey =
  | 'paracetamol'
  | 'vitamin-d3'
  | 'cetirizine'
  | 'ors'
  | 'ibuprofen'
  | 'saline';

export interface Medicine {
  id: string;
  name: string;
  aliases: string[];
  ingredient: string;
  form: string;
  category: string;
  marketplaceCategory: MedicineCategoryName;
  brand?: string;
  manufacturer?: string;
  strength?: string;
  packSize?: string;
  mrp?: number;
  lowestPrice?: number;
  lowestPharmacy?: string;
  lowestPharmacyUrl?: string;
  commonUses: string[];
  sideEffects: string[];
  warnings: string[];
  visual: MedicineVisualKey;
  /** Only populated with a genuine manufacturer or authorized supplier photo URL from Firestore. */
  imageUrl?: string;
  /** Additional gallery photos when available in Firestore. */
  imageUrls?: string[];
  imageCaptions?: string[];
  imageSource?: string;
  imageVerified?: boolean;
  /** Optional real baseline price history (e.g., documented GST MRP revision). */
  baselineHistory?: PriceHistoryPoint[];
}

export interface MedicineRecordDoc {
  medicineId: string;
  name: string;
  brand: string;
  manufacturer: string;
  ingredient: string;
  strength: string;
  dosageForm: string;
  packSize: string;
  category: MedicineCategoryName;
  mrp: number;
  lowestPrice: number;
  lowestPharmacy: string;
  lowestPharmacyUrl: string;
  primaryImageUrl: string;
  imageUrls: string[];
  imageCaptions: string[];
  imageSource: string;
  imageVerified: boolean;
  updatedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PriceHistoryPoint {
  id: string;
  pharmacyName: string;
  price: number;
  mrp: number;
  recordedDate: string; // YYYY-MM-DD
  note: string;
}

export interface PharmacyProduct {
  id: string;
  pharmacyId: string;
  name: string;
  pack: string;
  sourceGroup?: string;
  price: number;
  originalPrice?: number;
  discountPercent?: string;
  rating?: number;
  reviewCount?: number;
  isBestseller?: boolean;
  imageUrl?: string;
  priceCheckedDate: string;
  productUrl: string;
  ingredients?: string;
  uses?: string;
  doses?: string;
  sideEffects?: string;
  warnings?: string;
}

export interface PriceEntry {
  /** Leave empty ("") to show "See price on website". Example when editing: "45" or "45.00" */
  price: string;
  /** Optional direct product URL on the pharmacy's website. Leave empty ("") to fall back to the pharmacy homepage. */
  productUrl: string;
  /** Date you last checked the price, e.g. "2026-12-27". Leave empty ("") when not checked. */
  dateChecked: string;
}

export type PriceMap = Record<string, Record<string, PriceEntry>>;

export interface CartItem {
  pharmacyId: string;
  medicineId: string;
  itemType?: 'medicine' | 'product';
  quantity: number;
}

export type ViewRoute =
  | { page: 'home' }
  | { page: 'category'; categorySlug: string }
  | { page: 'pharmacy'; pharmacyId: string }
  | { page: 'medicine'; medicineId: string }
  | { page: 'compare'; medicineId?: string }
  | { page: 'product'; productId: string }
  | { page: 'cart' }
  | { page: 'admin' };
