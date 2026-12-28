import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { MEDICINE_CATEGORY_NAMES } from '../data/categories';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from '../lib/firebase';
import { MedicineCategoryName, MedicineRecordDoc, PriceHistoryPoint } from '../types';

export const MAX_IMAGE_COUNT = 8;
export const MAX_IMAGE_URL_LENGTH = 600;
export const MAX_CAPTION_LENGTH = 160;
export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export function sanitizeId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export function isValidHttpsUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > MAX_IMAGE_URL_LENGTH) return false;
  return /^https:\/\/.+/.test(trimmed);
}

export async function checkIsAdmin(uid: string | undefined, email: string | null | undefined, emailVerified: boolean): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchAllMedicineRecords(): Promise<MedicineRecordDoc[]> {
  const path = 'medicines';
  try {
    const q = query(
      collection(db, path),
      where('category', 'in', MEDICINE_CATEGORY_NAMES),
      limit(100)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as MedicineRecordDoc);
  } catch (error) {
    // Do not break public UI if Firestore rules/network temporarily deny; surface structured log
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPriceHistory(medicineId: string): Promise<PriceHistoryPoint[]> {
  if (!ID_REGEX.test(medicineId)) return [];
  const path = `medicines/${medicineId}/priceHistory`;
  try {
    const q = query(collection(db, path), where('medicineId', '==', medicineId), limit(24));
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          pharmacyName: String(data.pharmacyName ?? ''),
          price: Number(data.price ?? 0),
          mrp: Number(data.mrp ?? 0),
          recordedDate: String(data.recordedDate ?? ''),
          note: String(data.note ?? ''),
        };
      })
      .sort((a, b) => a.recordedDate.localeCompare(b.recordedDate));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface SaveMedicineInput {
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
}

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function clampNumber(val: number): number {
  if (!Number.isFinite(val) || val < 0) return 0;
  return Math.min(1000000, Number(val.toFixed(2)));
}

export async function saveMedicineRecord(input: SaveMedicineInput): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Sign in with an admin Google account before saving.');
  }
  const medicineId = sanitizeId(input.medicineId);
  if (!medicineId || !ID_REGEX.test(medicineId)) {
    throw new Error('Invalid medicine ID.');
  }

  const cleanedUrls = input.imageUrls
    .map((u) => u.trim())
    .filter((u) => u.length > 0 && /^https:\/\/.+/.test(u) && u.length <= MAX_IMAGE_URL_LENGTH)
    .slice(0, MAX_IMAGE_COUNT);

  const cleanedCaptions = input.imageCaptions
    .slice(0, cleanedUrls.length)
    .map((c) => clampString(c, MAX_CAPTION_LENGTH));
  while (cleanedCaptions.length < cleanedUrls.length) {
    cleanedCaptions.push('');
  }

  const primaryTrimmed = input.primaryImageUrl.trim();
  const safePrimary =
    primaryTrimmed && /^https:\/\/.+/.test(primaryTrimmed) && primaryTrimmed.length <= MAX_IMAGE_URL_LENGTH
      ? primaryTrimmed
      : cleanedUrls[0] ?? '';

  if (safePrimary && !cleanedUrls.includes(safePrimary) && cleanedUrls.length < MAX_IMAGE_COUNT) {
    cleanedUrls.unshift(safePrimary);
    cleanedCaptions.unshift('');
  }

  const safeLowestUrl =
    input.lowestPharmacyUrl.trim() && /^https:\/\/.+/.test(input.lowestPharmacyUrl.trim())
      ? clampString(input.lowestPharmacyUrl, 500)
      : '';

  const docRef = doc(db, 'medicines', medicineId);
  const path = `medicines/${medicineId}`;

  const basePayload = {
    medicineId,
    name: clampString(input.name, 200),
    brand: clampString(input.brand, 120),
    manufacturer: clampString(input.manufacturer, 120),
    ingredient: clampString(input.ingredient, 240),
    strength: clampString(input.strength, 80),
    dosageForm: clampString(input.dosageForm, 120),
    packSize: clampString(input.packSize, 80),
    category: input.category,
    mrp: clampNumber(input.mrp),
    lowestPrice: clampNumber(input.lowestPrice),
    lowestPharmacy: clampString(input.lowestPharmacy, 80),
    lowestPharmacyUrl: safeLowestUrl,
    primaryImageUrl: safePrimary,
    imageUrls: cleanedUrls,
    imageCaptions: cleanedCaptions,
    imageSource: clampString(input.imageSource, 160),
    imageVerified: Boolean(input.imageVerified && safePrimary),
    updatedBy: uid,
  };

  if (!basePayload.name) {
    throw new Error('Medicine name is required.');
  }

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        ...basePayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...basePayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      path
    );
  }
}

export async function addPriceHistorySnapshot(
  medicineId: string,
  entry: Omit<PriceHistoryPoint, 'id'>
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Sign in with an admin Google account before saving price history.');
  }
  const safeMedId = sanitizeId(medicineId);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.recordedDate)) {
    throw new Error('Recorded date must use YYYY-MM-DD format.');
  }
  const entryId = sanitizeId(`${entry.recordedDate}-${entry.pharmacyName}-${Date.now()}`);
  const path = `medicines/${safeMedId}/priceHistory/${entryId}`;

  try {
    await setDoc(doc(db, 'medicines', safeMedId, 'priceHistory', entryId), {
      medicineId: safeMedId,
      pharmacyName: clampString(entry.pharmacyName, 80),
      price: clampNumber(entry.price),
      mrp: clampNumber(entry.mrp),
      recordedDate: entry.recordedDate,
      note: clampString(entry.note, 160),
      recordedBy: uid,
      createdAt: serverTimestamp(),
    });
    return entryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteMedicineRecord(medicineId: string): Promise<void> {
  const safeMedId = sanitizeId(medicineId);
  const path = `medicines/${safeMedId}`;
  try {
    await deleteDoc(doc(db, 'medicines', safeMedId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function uploadMedicineImageFile(medicineId: string, file: File): Promise<string> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP image file.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be 5 MB or smaller.');
  }
  const safeMedId = sanitizeId(medicineId) || 'medicine';
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const storagePath = `medicines/${safeMedId}/${Date.now()}.${ext}`;
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, file, {
    contentType: file.type,
    cacheControl: 'public,max-age=31536000',
  });
  return getDownloadURL(storageRef);
}
