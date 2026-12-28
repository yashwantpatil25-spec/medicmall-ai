import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { MEDICINES } from '../data/medicines';
import { fetchAllMedicineRecords } from '../services/medicineStore';
import { Medicine, MedicineCategoryName, MedicineRecordDoc } from '../types';

interface CatalogContextValue {
  medicines: Medicine[];
  firestoreRecords: Record<string, MedicineRecordDoc>;
  loading: boolean;
  syncError: string | null;
  refreshCatalog: () => Promise<void>;
  getMedicine: (id: string) => Medicine | undefined;
  getByCategory: (category: MedicineCategoryName) => Medicine[];
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

function mergeRecord(base: Medicine | undefined, rec: MedicineRecordDoc): Medicine {
  const gallery = Array.isArray(rec.imageUrls) ? rec.imageUrls.filter(Boolean) : [];
  const primary = rec.primaryImageUrl || gallery[0] || '';
  return {
    id: rec.medicineId,
    name: rec.name || base?.name || rec.medicineId,
    aliases: base?.aliases ?? [],
    ingredient: rec.ingredient || base?.ingredient || 'Not listed',
    form: rec.dosageForm || base?.form || 'Not listed',
    category: rec.category || base?.category || 'General',
    marketplaceCategory: rec.category || base?.marketplaceCategory || 'Pain relief',
    brand: rec.brand || base?.brand || 'Not listed',
    manufacturer: rec.manufacturer || base?.manufacturer || 'Not listed',
    strength: rec.strength || base?.strength || 'Not listed',
    packSize: rec.packSize || base?.packSize || 'Not listed',
    mrp: rec.mrp > 0 ? rec.mrp : base?.mrp,
    lowestPrice: rec.lowestPrice > 0 ? rec.lowestPrice : base?.lowestPrice,
    lowestPharmacy: rec.lowestPharmacy || base?.lowestPharmacy,
    lowestPharmacyUrl: rec.lowestPharmacyUrl || base?.lowestPharmacyUrl,
    commonUses: base?.commonUses ?? [],
    sideEffects: base?.sideEffects ?? [],
    warnings: base?.warnings ?? [],
    visual: base?.visual ?? 'paracetamol',
    imageUrl: primary || undefined,
    imageUrls: gallery.length > 0 ? gallery : primary ? [primary] : undefined,
    imageCaptions: Array.isArray(rec.imageCaptions) ? rec.imageCaptions : undefined,
    imageSource: rec.imageSource || undefined,
    imageVerified: Boolean(rec.imageVerified && primary),
    baselineHistory: base?.baselineHistory,
  };
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [firestoreRecords, setFirestoreRecords] = useState<Record<string, MedicineRecordDoc>>({});
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);

  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    setSyncError(null);
    try {
      const docs = await fetchAllMedicineRecords();
      const map: Record<string, MedicineRecordDoc> = {};
      for (const rec of docs) {
        map[rec.medicineId] = rec;
      }
      setFirestoreRecords(map);
    } catch {
      setSyncError('Showing baseline catalog while Firestore sync is unavailable.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const medicines = useMemo(() => {
    const seen = new Set<string>();
    const merged: Medicine[] = MEDICINES.map((base) => {
      seen.add(base.id);
      const rec = firestoreRecords[base.id];
      return rec ? mergeRecord(base, rec) : base;
    });
    for (const [id, rec] of Object.entries(firestoreRecords)) {
      if (!seen.has(id)) {
        merged.push(mergeRecord(undefined, rec));
      }
    }
    return merged;
  }, [firestoreRecords]);

  const getMedicine = useCallback(
    (id: string) => medicines.find((m) => m.id === id),
    [medicines]
  );

  const getByCategory = useCallback(
    (category: MedicineCategoryName) =>
      medicines.filter((m) => m.marketplaceCategory === category),
    [medicines]
  );

  return (
    <CatalogContext.Provider
      value={{
        medicines,
        firestoreRecords,
        loading,
        syncError,
        refreshCatalog,
        getMedicine,
        getByCategory,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
