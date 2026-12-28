import { PriceEntry, PriceMap } from '../types';

/**
 * Editable MedicMall Prices File
 * --------------------------------------------------------------------------
 * Edit any entry below when you check a pharmacy website:
 *   price:       Numeric price string in INR without "₹", e.g. "32.50"
 *                Leave "" to show "See price on website".
 *   productUrl:  Direct URL to that medicine page on the pharmacy's website.
 *                Leave "" to open the pharmacy's official homepage.
 *   dateChecked: Date you last checked the price, e.g. "2026-12-27".
 *                Leave "" when not yet checked.
 */
export const EMPTY_PRICE_ENTRY: PriceEntry = {
  price: '',
  productUrl: '',
  dateChecked: '',
};

export const PRICES: PriceMap = {
  'tata-1mg': {
    paracetamol: { price: '', productUrl: '', dateChecked: '' },
    'vitamin-d3': { price: '', productUrl: '', dateChecked: '' },
    cetirizine: { price: '', productUrl: '', dateChecked: '' },
    ors: { price: '', productUrl: '', dateChecked: '' },
    ibuprofen: { price: '', productUrl: '', dateChecked: '' },
    saline: { price: '', productUrl: '', dateChecked: '' },
  },
  pharmeasy: {
    paracetamol: { price: '', productUrl: '', dateChecked: '' },
    'vitamin-d3': { price: '', productUrl: '', dateChecked: '' },
    cetirizine: { price: '', productUrl: '', dateChecked: '' },
    ors: { price: '', productUrl: '', dateChecked: '' },
    ibuprofen: { price: '', productUrl: '', dateChecked: '' },
    saline: { price: '', productUrl: '', dateChecked: '' },
  },
  apollo: {
    paracetamol: { price: '', productUrl: '', dateChecked: '' },
    'vitamin-d3': { price: '', productUrl: '', dateChecked: '' },
    cetirizine: { price: '', productUrl: '', dateChecked: '' },
    ors: { price: '', productUrl: '', dateChecked: '' },
    ibuprofen: { price: '', productUrl: '', dateChecked: '' },
    saline: { price: '', productUrl: '', dateChecked: '' },
  },
  netmeds: {
    paracetamol: { price: '', productUrl: '', dateChecked: '' },
    'vitamin-d3': { price: '', productUrl: '', dateChecked: '' },
    cetirizine: { price: '', productUrl: '', dateChecked: '' },
    ors: { price: '', productUrl: '', dateChecked: '' },
    ibuprofen: { price: '', productUrl: '', dateChecked: '' },
    saline: { price: '', productUrl: '', dateChecked: '' },
  },
  'medplus-mart': {
    paracetamol: { price: '', productUrl: '', dateChecked: '' },
    'vitamin-d3': { price: '', productUrl: '', dateChecked: '' },
    cetirizine: { price: '', productUrl: '', dateChecked: '' },
    ors: { price: '', productUrl: '', dateChecked: '' },
    ibuprofen: { price: '', productUrl: '', dateChecked: '' },
    saline: { price: '', productUrl: '', dateChecked: '' },
  },
  truemeds: {
    paracetamol: { price: '', productUrl: '', dateChecked: '' },
    'vitamin-d3': { price: '', productUrl: '', dateChecked: '' },
    cetirizine: { price: '', productUrl: '', dateChecked: '' },
    ors: { price: '', productUrl: '', dateChecked: '' },
    ibuprofen: { price: '', productUrl: '', dateChecked: '' },
    saline: { price: '', productUrl: '', dateChecked: '' },
  },
  'wellness-forever': {
    paracetamol: { price: '', productUrl: '', dateChecked: '' },
    'vitamin-d3': { price: '', productUrl: '', dateChecked: '' },
    cetirizine: { price: '', productUrl: '', dateChecked: '' },
    ors: { price: '', productUrl: '', dateChecked: '' },
    ibuprofen: { price: '', productUrl: '', dateChecked: '' },
    saline: { price: '', productUrl: '', dateChecked: '' },
  },
  sastasundar: {
    paracetamol: { price: '', productUrl: '', dateChecked: '' },
    'vitamin-d3': { price: '', productUrl: '', dateChecked: '' },
    cetirizine: { price: '', productUrl: '', dateChecked: '' },
    ors: { price: '', productUrl: '', dateChecked: '' },
    ibuprofen: { price: '', productUrl: '', dateChecked: '' },
    saline: { price: '', productUrl: '', dateChecked: '' },
  },
  medkart: {
    paracetamol: { price: '', productUrl: '', dateChecked: '' },
    'vitamin-d3': { price: '', productUrl: '', dateChecked: '' },
    cetirizine: { price: '', productUrl: '', dateChecked: '' },
    ors: { price: '', productUrl: '', dateChecked: '' },
    ibuprofen: { price: '', productUrl: '', dateChecked: '' },
    saline: { price: '', productUrl: '', dateChecked: '' },
  },
  'zeno-health': {
    paracetamol: { price: '', productUrl: '', dateChecked: '' },
    'vitamin-d3': { price: '', productUrl: '', dateChecked: '' },
    cetirizine: { price: '', productUrl: '', dateChecked: '' },
    ors: { price: '', productUrl: '', dateChecked: '' },
    ibuprofen: { price: '', productUrl: '', dateChecked: '' },
    saline: { price: '', productUrl: '', dateChecked: '' },
  },
  metromedi: {
    paracetamol: { price: '', productUrl: '', dateChecked: '' },
    'vitamin-d3': { price: '', productUrl: '', dateChecked: '' },
    cetirizine: { price: '', productUrl: '', dateChecked: '' },
    ors: { price: '', productUrl: '', dateChecked: '' },
    ibuprofen: { price: '', productUrl: '', dateChecked: '' },
    saline: { price: '', productUrl: '', dateChecked: '' },
  },
  'digi-prex': {
    paracetamol: { price: '', productUrl: '', dateChecked: '' },
    'vitamin-d3': { price: '', productUrl: '', dateChecked: '' },
    cetirizine: { price: '', productUrl: '', dateChecked: '' },
    ors: { price: '', productUrl: '', dateChecked: '' },
    ibuprofen: { price: '', productUrl: '', dateChecked: '' },
    saline: { price: '', productUrl: '', dateChecked: '' },
  },
};

export function getPriceEntry(pharmacyId: string, medicineId: string): PriceEntry {
  return PRICES[pharmacyId]?.[medicineId] ?? EMPTY_PRICE_ENTRY;
}

export function hasNumericPrice(entry: PriceEntry): boolean {
  const cleaned = entry.price.trim().replace(/,/g, '');
  if (!cleaned) return false;
  return !Number.isNaN(Number(cleaned)) && Number(cleaned) >= 0;
}

export function formatDisplayPrice(entry: PriceEntry): string {
  const raw = entry.price.trim();
  if (!raw) return 'See price on website';
  const cleaned = raw.replace(/,/g, '');
  const numeric = Number(cleaned);
  if (!Number.isNaN(numeric) && numeric >= 0) {
    return `₹${numeric.toFixed(numeric % 1 === 0 ? 0 : 2)}`;
  }
  return raw;
}
