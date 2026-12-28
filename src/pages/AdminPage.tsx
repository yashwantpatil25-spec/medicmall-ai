import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { MEDICINE_CATEGORIES } from '../data/categories';
import {
  addPriceHistorySnapshot,
  isValidHttpsUrl,
  MAX_IMAGE_COUNT,
  sanitizeId,
  saveMedicineRecord,
  uploadMedicineImageFile,
} from '../services/medicineStore';
import { ProductImage } from '../components/ProductImage';
import { Medicine, MedicineCategoryName } from '../types';

interface AdminPageProps {
  onBackHome: () => void;
  onSelectMedicine: (medicineId: string) => void;
}

interface EditorState {
  medicineId: string;
  name: string;
  brand: string;
  manufacturer: string;
  ingredient: string;
  strength: string;
  dosageForm: string;
  packSize: string;
  category: MedicineCategoryName;
  mrp: string;
  lowestPrice: string;
  lowestPharmacy: string;
  lowestPharmacyUrl: string;
  primaryImageUrl: string;
  imageUrls: string[];
  imageCaptions: string[];
  imageSource: string;
  imageVerified: boolean;
}

function medicineToEditor(m: Medicine): EditorState {
  const urls =
    m.imageUrls && m.imageUrls.length > 0
      ? [...m.imageUrls]
      : m.imageUrl
        ? [m.imageUrl]
        : [];
  const captions = m.imageCaptions ? [...m.imageCaptions] : urls.map(() => '');
  while (captions.length < urls.length) captions.push('');
  return {
    medicineId: m.id,
    name: m.name,
    brand: m.brand && m.brand !== 'Not listed' ? m.brand : '',
    manufacturer: m.manufacturer && m.manufacturer !== 'Not listed' ? m.manufacturer : '',
    ingredient: m.ingredient && m.ingredient !== 'Not listed' ? m.ingredient : '',
    strength: m.strength && m.strength !== 'Not listed' ? m.strength : '',
    dosageForm: m.form && m.form !== 'Not listed' ? m.form : '',
    packSize: m.packSize && m.packSize !== 'Not listed' ? m.packSize : '',
    category: m.marketplaceCategory,
    mrp: typeof m.mrp === 'number' && m.mrp > 0 ? String(m.mrp) : '',
    lowestPrice:
      typeof m.lowestPrice === 'number' && m.lowestPrice > 0 ? String(m.lowestPrice) : '',
    lowestPharmacy: m.lowestPharmacy ?? '',
    lowestPharmacyUrl: m.lowestPharmacyUrl ?? '',
    primaryImageUrl: m.imageUrl ?? urls[0] ?? '',
    imageUrls: urls,
    imageCaptions: captions,
    imageSource: m.imageSource ?? '',
    imageVerified: Boolean(m.imageVerified),
  };
}

function emptyEditor(): EditorState {
  return {
    medicineId: '',
    name: '',
    brand: '',
    manufacturer: '',
    ingredient: '',
    strength: '',
    dosageForm: 'Tablet',
    packSize: '',
    category: 'Pain relief',
    mrp: '',
    lowestPrice: '',
    lowestPharmacy: '',
    lowestPharmacyUrl: '',
    primaryImageUrl: '',
    imageUrls: [],
    imageCaptions: [],
    imageSource: '',
    imageVerified: false,
  };
}

export function AdminPage({ onBackHome, onSelectMedicine }: AdminPageProps) {
  const { user, authReady, isAdmin, authError, signInWithGoogle, signOutUser } = useAuth();
  const { medicines, firestoreRecords, refreshCatalog } = useCatalog();

  const [listQuery, setListQuery] = useState('');
  const [missingOnly, setMissingOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(medicines[0]?.id ?? '');
  const [editor, setEditor] = useState<EditorState>(() =>
    medicines[0] ? medicineToEditor(medicines[0]) : emptyEditor()
  );

  const [newUrl, setNewUrl] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [histDate, setHistDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [histPharmacy, setHistPharmacy] = useState('Tata 1mg');
  const [histPrice, setHistPrice] = useState('');
  const [histNote, setHistNote] = useState('');
  const [savingHistory, setSavingHistory] = useState(false);

  useEffect(() => {
    if (!selectedId) return;
    const med = medicines.find((m) => m.id === selectedId);
    if (med) {
      setEditor(medicineToEditor(med));
    }
  }, [selectedId, medicines]);

  const filteredList = useMemo(() => {
    const q = listQuery.trim().toLowerCase();
    return medicines.filter((m) => {
      if (missingOnly && m.imageUrl) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.marketplaceCategory.toLowerCase().includes(q) ||
        (m.brand ? m.brand.toLowerCase().includes(q) : false)
      );
    });
  }, [medicines, listQuery, missingOnly]);

  const handleSelectNew = () => {
    setSelectedId('');
    setEditor(emptyEditor());
    setFeedback(null);
  };

  const handleAddUrl = () => {
    setFeedback(null);
    const trimmed = newUrl.trim();
    if (!trimmed) return;
    if (!/^https:\/\/.+/.test(trimmed) || !isValidHttpsUrl(trimmed)) {
      setFeedback({ type: 'err', text: 'Enter a valid https:// image URL (max 600 characters).' });
      return;
    }
    if (editor.imageUrls.length >= MAX_IMAGE_COUNT) {
      setFeedback({ type: 'err', text: `Maximum of ${MAX_IMAGE_COUNT} images per medicine.` });
      return;
    }
    const nextUrls = [...editor.imageUrls, trimmed];
    const nextCaptions = [...editor.imageCaptions, newCaption.trim().slice(0, 160)];
    setEditor((prev) => ({
      ...prev,
      imageUrls: nextUrls,
      imageCaptions: nextCaptions,
      primaryImageUrl: prev.primaryImageUrl || trimmed,
    }));
    setNewUrl('');
    setNewCaption('');
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFeedback(null);

    if (editor.imageUrls.length >= MAX_IMAGE_COUNT) {
      setFeedback({ type: 'err', text: `Maximum of ${MAX_IMAGE_COUNT} images per medicine.` });
      return;
    }
    const idForPath = editor.medicineId || sanitizeId(editor.name);
    if (!idForPath) {
      setFeedback({ type: 'err', text: 'Enter a medicine name or ID before uploading a file.' });
      return;
    }

    setUploading(true);
    try {
      const downloadUrl = await uploadMedicineImageFile(idForPath, file);
      setEditor((prev) => ({
        ...prev,
        imageUrls: [...prev.imageUrls, downloadUrl],
        imageCaptions: [...prev.imageCaptions, file.name.replace(/\.[^.]+$/, '').slice(0, 160)],
        primaryImageUrl: prev.primaryImageUrl || downloadUrl,
      }));
      setFeedback({
        type: 'ok',
        text: 'Image uploaded to Firebase Storage. Click Save record to publish to Firestore.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setFeedback({
        type: 'err',
        text: `File upload failed (${msg}). Ensure Firebase Storage rules allow admin uploads, or paste an authorized https:// image URL instead.`,
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (index: number) => {
    setEditor((prev) => {
      const removed = prev.imageUrls[index];
      const nextUrls = prev.imageUrls.filter((_, i) => i !== index);
      const nextCaptions = prev.imageCaptions.filter((_, i) => i !== index);
      return {
        ...prev,
        imageUrls: nextUrls,
        imageCaptions: nextCaptions,
        primaryImageUrl:
          prev.primaryImageUrl === removed ? nextUrls[0] ?? '' : prev.primaryImageUrl,
      };
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const medId = sanitizeId(editor.medicineId || editor.name);
    if (!medId) {
      setFeedback({ type: 'err', text: 'Medicine ID or name is required.' });
      return;
    }
    if (!editor.name.trim()) {
      setFeedback({ type: 'err', text: 'Medicine name is required.' });
      return;
    }
    if (editor.lowestPharmacyUrl && !isValidHttpsUrl(editor.lowestPharmacyUrl)) {
      setFeedback({ type: 'err', text: 'Pharmacy URL must start with https://.' });
      return;
    }

    setSaving(true);
    try {
      await saveMedicineRecord({
        medicineId: medId,
        name: editor.name,
        brand: editor.brand,
        manufacturer: editor.manufacturer,
        ingredient: editor.ingredient,
        strength: editor.strength,
        dosageForm: editor.dosageForm,
        packSize: editor.packSize,
        category: editor.category,
        mrp: Number(editor.mrp || 0),
        lowestPrice: Number(editor.lowestPrice || 0),
        lowestPharmacy: editor.lowestPharmacy,
        lowestPharmacyUrl: editor.lowestPharmacyUrl,
        primaryImageUrl: editor.primaryImageUrl,
        imageUrls: editor.imageUrls,
        imageCaptions: editor.imageCaptions,
        imageSource: editor.imageSource,
        imageVerified: editor.imageVerified,
      });
      await refreshCatalog();
      setSelectedId(medId);
      setFeedback({ type: 'ok', text: `Saved "${editor.name}" to Firestore.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save medicine record.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddHistory = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const medId = sanitizeId(editor.medicineId || editor.name);
    if (!medId || !firestoreRecords[medId]) {
      setFeedback({
        type: 'err',
        text: 'Save this medicine record to Firestore first before adding price history.',
      });
      return;
    }
    const priceNum = Number(histPrice);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setFeedback({ type: 'err', text: 'Enter a valid recorded price greater than 0.' });
      return;
    }

    setSavingHistory(true);
    try {
      await addPriceHistorySnapshot(medId, {
        pharmacyName: histPharmacy.trim() || 'Verified source',
        price: priceNum,
        mrp: Number(editor.mrp || priceNum),
        recordedDate: histDate,
        note: histNote.trim(),
      });
      setHistPrice('');
      setHistNote('');
      setFeedback({ type: 'ok', text: 'Price history snapshot saved to Firestore.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save price history.',
      });
    } finally {
      setSavingHistory(false);
    }
  };

  if (!authReady) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-[#647894]">
        Checking sign-in status...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-16">
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EBF3FD] text-[#2465B5]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-bold text-[#13263E]">
            Admin Image Manager
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4A5E7A]">
            Sign in with your verified admin Google account to upload authorized medicine packaging
            images and update Firestore records.
          </p>
          {authError && (
            <p className="mt-4 rounded-xl bg-[#FEF2F2] px-4 py-2.5 text-xs text-[#C43C35]">
              {authError}
            </p>
          )}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-[#2465B5] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1B4F8F]"
            >
              Sign in with Google
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border border-[#DCE7F5] px-5 py-2.5 text-sm font-medium text-[#4A5E7A] hover:border-[#2465B5]"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-16">
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center">
          <h1 className="font-heading text-2xl font-bold text-[#13263E]">Admin access required</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4A5E7A]">
            Signed in as <span className="font-medium text-[#13263E]">{user.email}</span>. Only
            verified admin accounts listed in Firestore can modify medicine records and images.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#DCE7F5] px-4 py-2 text-sm font-medium text-[#4A5E7A] hover:border-[#2465B5]"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-[#2465B5] px-5 py-2 text-sm font-semibold text-white"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="mb-2 inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-sm font-medium text-[#4A5E7A] hover:text-[#2465B5]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </button>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#13263E] sm:text-3xl">
            Admin Image Manager
          </h1>
          <p className="mt-1 text-sm text-[#4A5E7A]">
            Upload verified manufacturer or authorized supplier packaging images to Firestore.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-[#647894] sm:inline">{user.email}</span>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#DCE7F5] bg-white px-3.5 text-xs font-medium text-[#4A5E7A] hover:border-[#2465B5]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`mb-6 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-[#B9E6CE] bg-[#F2FBF6] text-[#1D7A4C]'
              : 'border-[#F5C6C3] bg-[#FEF2F2] text-[#C43C35]'
          }`}
        >
          {feedback.type === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Medicine Selector */}
        <aside className="rounded-2xl border border-[#DCE7F5] bg-white p-4 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-base font-semibold text-[#13263E]">Medicines</h2>
            <button
              type="button"
              onClick={handleSelectNew}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg bg-[#EBF3FD] px-3 text-xs font-semibold text-[#2465B5] hover:bg-[#DCEBFC]"
            >
              <Plus className="h-3.5 w-3.5" />
              New
            </button>
          </div>

          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647894]" />
            <input
              type="text"
              value={listQuery}
              onChange={(e) => setListQuery(e.target.value)}
              placeholder="Search medicines"
              className="h-10 w-full rounded-xl border border-[#DCE7F5] pl-9 pr-3 text-sm focus:border-[#2465B5] focus:outline-none"
            />
          </div>

          <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs text-[#4A5E7A]">
            <input
              type="checkbox"
              checked={missingOnly}
              onChange={(e) => setMissingOnly(e.target.checked)}
              className="h-4 w-4 accent-[#2465B5]"
            />
            Show missing photo only
          </label>

          <ul className="mt-3 max-h-[520px] divide-y divide-[#EEF3FA] overflow-y-auto">
            {filteredList.map((m) => {
              const isSelected = m.id === selectedId;
              const isSavedInDb = Boolean(firestoreRecords[m.id]);
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(m.id);
                      setFeedback(null);
                    }}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors ${
                      isSelected ? 'bg-[#EBF3FD]' : 'hover:bg-[#F5F9FF]'
                    }`}
                  >
                    <ProductImage
                      src={m.imageUrl}
                      alt={m.name}
                      formHint={`${m.form} ${m.marketplaceCategory}`}
                      compact
                      className="h-10 w-10 shrink-0 rounded-lg border border-[#DCE7F5]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#13263E]">{m.name}</p>
                      <p className="truncate text-[11px] text-[#647894]">
                        {m.marketplaceCategory}
                        {isSavedInDb ? ' · Saved' : ' · Baseline'}
                        {m.imageVerified && m.imageUrl ? ' · Verified photo' : ''}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Right: Image & Metadata Editor */}
        <div className="space-y-6 lg:col-span-8">
          <form
            onSubmit={handleSave}
            className="space-y-6 rounded-2xl border border-[#DCE7F5] bg-white p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF3FA] pb-4">
              <h2 className="font-heading text-lg font-semibold text-[#13263E]">
                {selectedId ? 'Edit medicine & images' : 'Add new medicine'}
              </h2>
              {selectedId && (
                <button
                  type="button"
                  onClick={() => onSelectMedicine(selectedId)}
                  className="text-xs font-medium text-[#2465B5] hover:underline cursor-pointer"
                >
                  Preview public page
                </button>
              )}
            </div>

            {/* Product image gallery manager */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-sm font-semibold text-[#13263E]">
                  Packaging images ({editor.imageUrls.length}/{MAX_IMAGE_COUNT})
                </h3>
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#2465B5] bg-white px-3.5 text-xs font-semibold text-[#2465B5] hover:bg-[#EBF3FD]">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? 'Uploading...' : 'Upload file'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploading}
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {/* Add URL row */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://authorized-source.example/pack.jpg"
                  className="h-10 rounded-xl border border-[#DCE7F5] px-3 text-sm focus:border-[#2465B5] focus:outline-none sm:col-span-6"
                />
                <input
                  type="text"
                  value={newCaption}
                  onChange={(e) => setNewCaption(e.target.value)}
                  placeholder="Caption (e.g. Front box)"
                  className="h-10 rounded-xl border border-[#DCE7F5] px-3 text-sm focus:border-[#2465B5] focus:outline-none sm:col-span-4"
                />
                <button
                  type="button"
                  onClick={handleAddUrl}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#EBF3FD] px-3 text-xs font-semibold text-[#2465B5] hover:bg-[#DCEBFC] sm:col-span-2"
                >
                  <ImagePlus className="h-4 w-4" />
                  Add URL
                </button>
              </div>

              {editor.imageUrls.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#C9DCF3] bg-[#F9FCFF] px-4 py-6 text-center text-xs text-[#647894]">
                  No packaging images added yet. Paste a genuine manufacturer/supplier https:// URL
                  or upload an image file above.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {editor.imageUrls.map((url, idx) => {
                    const isPrimary = editor.primaryImageUrl === url;
                    return (
                      <div
                        key={`${url}-${idx}`}
                        className={`flex gap-3 rounded-xl border p-3 ${
                          isPrimary ? 'border-[#2465B5] bg-[#F5F9FF]' : 'border-[#DCE7F5] bg-white'
                        }`}
                      >
                        <ProductImage
                          src={url}
                          alt={editor.imageCaptions[idx] || editor.name}
                          compact
                          className="h-20 w-20 shrink-0 rounded-lg border border-[#E7EFFA]"
                        />
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <input
                            type="text"
                            value={editor.imageCaptions[idx] ?? ''}
                            onChange={(e) => {
                              const next = [...editor.imageCaptions];
                              next[idx] = e.target.value;
                              setEditor((prev) => ({ ...prev, imageCaptions: next }));
                            }}
                            placeholder="Optional caption"
                            className="h-8 w-full rounded-lg border border-[#DCE7F5] bg-white px-2 text-xs focus:border-[#2465B5] focus:outline-none"
                          />
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setEditor((prev) => ({ ...prev, primaryImageUrl: url }))
                              }
                              className={`inline-flex cursor-pointer items-center gap-1 text-xs font-medium ${
                                isPrimary
                                  ? 'text-[#2465B5]'
                                  : 'text-[#647894] hover:text-[#2465B5]'
                              }`}
                            >
                              <Star className={`h-3.5 w-3.5 ${isPrimary ? 'fill-[#FFD54A] text-[#C99600]' : ''}`} />
                              {isPrimary ? 'Primary' : 'Set primary'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              aria-label="Remove image"
                              className="inline-flex cursor-pointer items-center gap-1 text-xs text-[#647894] hover:text-[#C43C35]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={editor.imageSource}
                  onChange={(e) => setEditor((p) => ({ ...p, imageSource: e.target.value }))}
                  placeholder="Image source (e.g. Manufacturer press kit)"
                  className="h-10 rounded-xl border border-[#DCE7F5] px-3 text-sm focus:border-[#2465B5] focus:outline-none"
                />
                <label className="flex cursor-pointer items-center gap-2 text-xs text-[#4A5E7A]">
                  <input
                    type="checkbox"
                    checked={editor.imageVerified}
                    onChange={(e) => setEditor((p) => ({ ...p, imageVerified: e.target.checked }))}
                    className="h-4 w-4 accent-[#2465B5]"
                  />
                  Verified for exact brand, strength &amp; pack size
                </label>
              </div>
            </div>

            {/* Medicine Details Grid */}
            <div className="grid grid-cols-1 gap-4 border-t border-[#EEF3FA] pt-5 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#4A5E7A]">
                Medicine name *
                <input
                  type="text"
                  required
                  value={editor.name}
                  onChange={(e) => setEditor((p) => ({ ...p, name: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-[#4A5E7A]">
                Record ID
                <input
                  type="text"
                  value={editor.medicineId}
                  disabled={Boolean(selectedId)}
                  onChange={(e) => setEditor((p) => ({ ...p, medicineId: e.target.value }))}
                  placeholder="auto-from-name"
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] px-3 text-sm text-[#13263E] disabled:bg-[#F5F9FF] disabled:text-[#647894] focus:border-[#2465B5] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-[#4A5E7A]">
                Brand
                <input
                  type="text"
                  value={editor.brand}
                  onChange={(e) => setEditor((p) => ({ ...p, brand: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-[#4A5E7A]">
                Manufacturer
                <input
                  type="text"
                  value={editor.manufacturer}
                  onChange={(e) => setEditor((p) => ({ ...p, manufacturer: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-[#4A5E7A]">
                Active ingredient
                <input
                  type="text"
                  value={editor.ingredient}
                  onChange={(e) => setEditor((p) => ({ ...p, ingredient: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-[#4A5E7A]">
                Category
                <select
                  value={editor.category}
                  onChange={(e) =>
                    setEditor((p) => ({ ...p, category: e.target.value as MedicineCategoryName }))
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] bg-white px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
                >
                  {MEDICINE_CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-medium text-[#4A5E7A]">
                Strength
                <input
                  type="text"
                  value={editor.strength}
                  onChange={(e) => setEditor((p) => ({ ...p, strength: e.target.value }))}
                  placeholder="e.g. 500 mg"
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-[#4A5E7A]">
                Dosage form
                <input
                  type="text"
                  value={editor.dosageForm}
                  onChange={(e) => setEditor((p) => ({ ...p, dosageForm: e.target.value }))}
                  placeholder="e.g. Tablet, Syrup"
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-[#4A5E7A]">
                Pack size
                <input
                  type="text"
                  value={editor.packSize}
                  onChange={(e) => setEditor((p) => ({ ...p, packSize: e.target.value }))}
                  placeholder="e.g. Strip of 15 tablets"
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-[#4A5E7A]">
                MRP (₹)
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={editor.mrp}
                  onChange={(e) => setEditor((p) => ({ ...p, mrp: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] px-3 text-sm text-[#13263E] tabular-nums focus:border-[#2465B5] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-[#4A5E7A]">
                Lowest verified price (₹)
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={editor.lowestPrice}
                  onChange={(e) => setEditor((p) => ({ ...p, lowestPrice: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] px-3 text-sm text-[#13263E] tabular-nums focus:border-[#2465B5] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-[#4A5E7A]">
                Lowest price pharmacy
                <input
                  type="text"
                  value={editor.lowestPharmacy}
                  onChange={(e) => setEditor((p) => ({ ...p, lowestPharmacy: e.target.value }))}
                  placeholder="e.g. Tata 1mg"
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-[#4A5E7A] sm:col-span-2">
                Pharmacy product link (https://)
                <input
                  type="url"
                  value={editor.lowestPharmacyUrl}
                  onChange={(e) => setEditor((p) => ({ ...p, lowestPharmacyUrl: e.target.value }))}
                  placeholder="https://www.1mg.com/..."
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE7F5] px-3 text-sm text-[#13263E] focus:border-[#2465B5] focus:outline-none"
                />
              </label>
            </div>

            <div className="flex justify-end border-t border-[#EEF3FA] pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-[#2465B5] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B4F8F] disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save record to Firestore'}
              </button>
            </div>
          </form>

          {/* Add verified price history snapshot */}
          <form
            onSubmit={handleAddHistory}
            className="rounded-2xl border border-[#DCE7F5] bg-white p-5 sm:p-6"
          >
            <h2 className="font-heading text-base font-semibold text-[#13263E]">
              Log price history snapshot
            </h2>
            <p className="mt-1 text-xs text-[#647894]">
              Save the medicine record above first, then append dated verified prices for its chart.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="date"
                required
                value={histDate}
                onChange={(e) => setHistDate(e.target.value)}
                className="h-10 rounded-xl border border-[#DCE7F5] px-3 text-sm tabular-nums focus:border-[#2465B5] focus:outline-none"
              />
              <input
                type="text"
                required
                value={histPharmacy}
                onChange={(e) => setHistPharmacy(e.target.value)}
                placeholder="Pharmacy name"
                className="h-10 rounded-xl border border-[#DCE7F5] px-3 text-sm focus:border-[#2465B5] focus:outline-none"
              />
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={histPrice}
                onChange={(e) => setHistPrice(e.target.value)}
                placeholder="Price (₹)"
                className="h-10 rounded-xl border border-[#DCE7F5] px-3 text-sm tabular-nums focus:border-[#2465B5] focus:outline-none"
              />
              <input
                type="text"
                value={histNote}
                onChange={(e) => setHistNote(e.target.value)}
                placeholder="Optional note"
                className="h-10 rounded-xl border border-[#DCE7F5] px-3 text-sm focus:border-[#2465B5] focus:outline-none"
              />
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={savingHistory}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-xl bg-[#FFD54A] px-5 text-sm font-semibold text-[#13263E] hover:bg-[#F2C430] disabled:opacity-60"
              >
                {savingHistory ? 'Adding...' : 'Add snapshot'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
