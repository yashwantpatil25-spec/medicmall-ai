import { MedicineCategoryInfo, MedicineCategoryName } from '../types';

export const MEDICINE_CATEGORIES: MedicineCategoryInfo[] = [
  {
    slug: 'pain-relief',
    name: 'Pain relief',
    shortDescription: 'Headache, muscle, and body ache medicines',
  },
  {
    slug: 'fever',
    name: 'Fever',
    shortDescription: 'Fever-reducing tablets, drops, and syrups',
  },
  {
    slug: 'cold-and-cough',
    name: 'Cold and cough',
    shortDescription: 'Nasal care, cough syrups, and cold relief',
  },
  {
    slug: 'allergy',
    name: 'Allergy',
    shortDescription: 'Antihistamines for sneezing, itching, and hives',
  },
  {
    slug: 'diabetes',
    name: 'Diabetes',
    shortDescription: 'Glucose management tablets and formulations',
  },
  {
    slug: 'blood-pressure',
    name: 'Blood pressure',
    shortDescription: 'Hypertension and heart care tablets',
  },
  {
    slug: 'vitamins-and-supplements',
    name: 'Vitamins and supplements',
    shortDescription: 'Daily vitamins, minerals, and nutritional support',
  },
  {
    slug: 'digestive-health',
    name: 'Digestive health',
    shortDescription: 'Acidity relief, ORS, probiotics, and gut care',
  },
  {
    slug: 'skin-care',
    name: 'Skin care',
    shortDescription: 'Creams, gels, lotions, and medicated soaps',
  },
  {
    slug: 'first-aid',
    name: 'First aid',
    shortDescription: 'Antiseptic solutions, ointments, and wound care',
  },
  {
    slug: 'baby-care',
    name: 'Baby care',
    shortDescription: 'Gentle baby cleansing and pediatric essentials',
  },
  {
    slug: 'personal-care',
    name: 'Personal care',
    shortDescription: 'Oral care, hygiene, and everyday wellness',
  },
];

export const MEDICINE_CATEGORY_NAMES: MedicineCategoryName[] = MEDICINE_CATEGORIES.map(
  (c) => c.name
);

export function getCategoryBySlug(slug: string): MedicineCategoryInfo | undefined {
  return MEDICINE_CATEGORIES.find((c) => c.slug === slug);
}

export function getCategorySlugByName(name: string): string {
  return MEDICINE_CATEGORIES.find((c) => c.name === name)?.slug ?? 'pain-relief';
}
