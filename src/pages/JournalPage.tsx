import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { CollectedStamp, Destination, JournalEntry, JournalEntryInput } from '../types/paskal';
import { formatIndonesianDate } from '../utils/stampHelpers';
import {
  JOURNAL_NOTE_MAX,
  JOURNAL_TITLE_MAX,
  JournalValidationErrors,
  dateInputToIso,
  hasValidationErrors,
  isoToDateInput,
  validateJournalInput,
} from '../utils/journalCrud';
import { errorMessage } from '../lib/api';
import { PassportStamp } from '../components/Passport/PassportStamp';
import { StampProgressStrip } from '../components/Paper/StampProgressStrip';
import { InkArrowIcon, InkCompassRoseIcon } from '../components/InkIcons';

interface JournalPageProps {
  destinations: Destination[];
  stamps: CollectedStamp[];
  journal: JournalEntry[];
  /** Bila diisi, formulir "Tulis Catatan" langsung terbuka untuk tempat ini */
  draftDestinationId: string | null;
  onDraftConsumed: () => void;
  /** Disimpan ke database; Promise ditolak bila gagal (pesan error ditampilkan di formulir) */
  onCreateEntry: (input: JournalEntryInput) => Promise<void>;
  onUpdateEntry: (entryId: string, input: JournalEntryInput) => Promise<void>;
  onDeleteEntry: (entryId: string) => Promise<void>;
  onGoToExplore: () => void;
  onSelectDestination: (destinationId: string) => void;
}

type EditorState = { mode: 'create' } | { mode: 'edit'; entry: JournalEntry } | null;

interface FormValues {
  destinationId: string;
  date: string;
  title: string;
  note: string;
  rating: number | null;
}

const inputClass =
  'w-full rounded-xl border border-[#E5E7EB] bg-[#FBF8F2] px-4 py-3 text-sm text-[#14161C] focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all';

function StarRating({
  value,
  onChange,
  size = 'md',
}: {
  value: number | null;
  onChange?: (v: number | null) => void;
  size?: 'sm' | 'md';
}) {
  const cls = size === 'sm' ? 'h-4 w-4' : 'h-6 w-6';
  return (
    <div className="flex items-center gap-1" role={onChange ? 'radiogroup' : undefined} aria-label="Penilaian">
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = value !== null && n <= value;
        const star = (
          <svg className={cls} viewBox="0 0 20 20" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.4}>
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
        if (!onChange) {
          return (
            <span key={n} className={filled ? 'text-accent' : 'text-[#D9CDB6]'}>
              {star}
            </span>
          );
        }
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} bintang`}
            onClick={() => onChange(value === n ? null : n)}
            className={`star-btn rounded-md p-0.5 ${
              filled ? 'text-accent' : 'text-[#D9CDB6] hover:text-accent/60'
            }`}
          >
            {star}
          </button>
        );
      })}
    </div>
  );
}

export function JournalPage({
  destinations,
  stamps,
  journal,
  draftDestinationId,
  onDraftConsumed,
  onCreateEntry,
  onUpdateEntry,
  onDeleteEntry,
  onGoToExplore,
  onSelectDestination,
}: JournalPageProps) {
  const destMap = useMemo(() => new Map(destinations.map((d) => [d.id, d])), [destinations]);
  const stampMap = useMemo(() => new Map(stamps.map((s) => [s.destinationId, s])), [stamps]);

  const [editor, setEditor] = useState<EditorState>(null);
  const [values, setValues] = useState<FormValues>({
    destinationId: '',
    date: isoToDateInput(new Date().toISOString()),
    title: '',
    note: '',
    rating: null,
  });
  const [errors, setErrors] = useState<JournalValidationErrors>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filterDest, setFilterDest] = useState('semua');
  const editorRef = useRef<HTMLFormElement>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2400);
  };

  const openCreate = (destinationId = '') => {
    setEditor({ mode: 'create' });
    setValues({
      destinationId,
      date: isoToDateInput(new Date().toISOString()),
      title: '',
      note: '',
      rating: null,
    });
    setErrors({});
    setFormError(null);
    setConfirmDeleteId(null);
  };

  const openEdit = (entry: JournalEntry) => {
    setEditor({ mode: 'edit', entry });
    setValues({
      destinationId: entry.destinationId,
      date: isoToDateInput(entry.visitedAt),
      title: entry.title ?? '',
      note: entry.note ?? '',
      rating: entry.rating ?? null,
    });
    setErrors({});
    setFormError(null);
    setConfirmDeleteId(null);
  };

  const closeEditor = () => {
    setEditor(null);
    setErrors({});
    setFormError(null);
  };

  // Dibuka dari tombol "Tulis Catatan" di halaman detail tempat
  useEffect(() => {
    if (draftDestinationId) {
      openCreate(draftDestinationId);
      onDraftConsumed();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftDestinationId]);

  useEffect(() => {
    if (editor) editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [editor]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const input: JournalEntryInput = {
      destinationId: values.destinationId,
      visitedAt: dateInputToIso(values.date, editor?.mode === 'edit' ? editor.entry.visitedAt : undefined),
      title: values.title,
      note: values.note,
      rating: values.rating,
    };
    const nextErrors = validateJournalInput(input);
    setErrors(nextErrors);
    setFormError(null);
    if (hasValidationErrors(nextErrors)) return;

    setSaving(true);
    try {
      if (editor?.mode === 'edit') {
        await onUpdateEntry(editor.entry.id, input);
        showToast('Perubahan catatan disimpan.');
      } else {
        await onCreateEntry(input);
        showToast('Catatan baru ditambahkan.');
      }
      closeEditor();
    } catch (err) {
      // Formulir tetap terbuka supaya tulisan tidak hilang
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entryId: string) => {
    if (deletingId) return;
    setDeletingId(entryId);
    try {
      await onDeleteEntry(entryId);
      setConfirmDeleteId(null);
      if (editor?.mode === 'edit' && editor.entry.id === entryId) closeEditor();
      showToast('Catatan dihapus.');
    } catch (err) {
      showToast(errorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const visibleEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return journal.filter((entry) => {
      const dest = destMap.get(entry.destinationId);
      if (!dest) return false;
      if (filterDest !== 'semua' && entry.destinationId !== filterDest) return false;
      if (!q) return true;
      return [dest.name, entry.title ?? '', entry.note ?? ''].some((t) => t.toLowerCase().includes(q));
    });
  }, [journal, destMap, query, filterDest]);

  const isEditingStampEntry = editor?.mode === 'edit' && !editor.entry.manual;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 md:pb-14">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-brand text-2xl font-bold text-[#14161C] sm:text-3xl">Catatan Perjalanan</h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            {stamps.length} dari {destinations.length} tempat disinggahi · {journal.length} catatan
          </p>
        </div>
        {!editor && (
          <button type="button" onClick={() => openCreate()} className="pill-btn pill-btn-primary">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 5v14M5 12h14" />
            </svg>
            <span>Tulis Catatan</span>
          </button>
        )}
      </div>

      {/* Progress Strip */}
      <div className="mb-6">
        <StampProgressStrip destinations={destinations} stamps={stamps} onSelectDestination={onSelectDestination} />
      </div>

      {/* Editor: tambah / ubah */}
      {editor && (
        <form
          ref={editorRef}
          onSubmit={handleSubmit}
          noValidate
          className="card-smooth mb-6 scroll-mt-20 border border-[#E5DAC3] p-5 sm:p-6"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#14161C]">
              {editor.mode === 'edit' ? 'Ubah Catatan' : 'Catatan Baru'}
            </h2>
            <button
              type="button"
              onClick={closeEditor}
              aria-label="Tutup formulir"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#6B7280] hover:bg-[#F4ECDC] hover:text-[#14161C]"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="jr-dest" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Tempat
              </label>
              <select
                id="jr-dest"
                value={values.destinationId}
                disabled={isEditingStampEntry}
                onChange={(e) => setValues((v) => ({ ...v, destinationId: e.target.value }))}
                className={`${inputClass} disabled:opacity-70`}
                aria-invalid={!!errors.destinationId}
              >
                <option value="">Pilih tempat…</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              {isEditingStampEntry && (
                <p className="mt-1 text-[11px] text-[#9CA3AF]">Catatan dari cap tetap terikat ke tempat yang dicap.</p>
              )}
              {errors.destinationId && <p className="mt-1 text-xs text-accent">{errors.destinationId}</p>}
            </div>

            <div>
              <label htmlFor="jr-date" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Tanggal Kunjungan
              </label>
              <input
                id="jr-date"
                type="date"
                value={values.date}
                max={isoToDateInput(new Date().toISOString())}
                onChange={(e) => setValues((v) => ({ ...v, date: e.target.value }))}
                className={inputClass}
                aria-invalid={!!errors.visitedAt}
              />
              {errors.visitedAt && <p className="mt-1 text-xs text-accent">{errors.visitedAt}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="jr-title" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Judul <span className="normal-case tracking-normal text-[#9CA3AF]">(opsional)</span>
              </label>
              <input
                id="jr-title"
                type="text"
                maxLength={JOURNAL_TITLE_MAX}
                placeholder="Misalnya: Sore di Taman Fatahillah"
                value={values.title}
                onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
                className={inputClass}
              />
              {errors.title && <p className="mt-1 text-xs text-accent">{errors.title}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="jr-note" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Cerita
              </label>
              <textarea
                id="jr-note"
                rows={4}
                maxLength={JOURNAL_NOTE_MAX}
                placeholder="Apa yang kamu lihat, makan, atau rasakan di sana?"
                value={values.note}
                onChange={(e) => setValues((v) => ({ ...v, note: e.target.value }))}
                className={`${inputClass} resize-y`}
                aria-invalid={!!errors.note}
              />
              <div className="mt-1 flex justify-between text-[11px]">
                <span className="text-accent">{errors.note ?? ''}</span>
                <span className="text-[#9CA3AF] tabular-nums">
                  {values.note.length}/{JOURNAL_NOTE_MAX}
                </span>
              </div>
            </div>

            <div className="sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Penilaian <span className="normal-case tracking-normal text-[#9CA3AF]">(opsional)</span>
              </span>
              <StarRating value={values.rating} onChange={(rating) => setValues((v) => ({ ...v, rating }))} />
            </div>
          </div>

          {formError && (
            <p role="alert" className="mt-5 rounded-xl border border-[#F1C9C0] bg-[#FDF1EE] px-4 py-3 text-sm text-[#9A3412]">
              {formError}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="submit" disabled={saving} className="pill-btn pill-btn-primary disabled:cursor-wait disabled:opacity-70">
              {saving ? 'Menyimpan…' : editor.mode === 'edit' ? 'Simpan Perubahan' : 'Simpan Catatan'}
            </button>
            <button type="button" onClick={closeEditor} className="pill-btn pill-btn-outline">
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Toolbar: cari & saring */}
      {journal.length > 0 && (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari di catatan…"
            aria-label="Cari catatan"
            className="w-full rounded-full border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#14161C] shadow-sm placeholder-[#9CA3AF] focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 sm:flex-1"
          />
          <select
            value={filterDest}
            onChange={(e) => setFilterDest(e.target.value)}
            aria-label="Saring berdasarkan tempat"
            className="rounded-full border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#14161C] shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 sm:w-60"
          >
            <option value="semua">Semua tempat</option>
            {destinations
              .filter((d) => journal.some((e) => e.destinationId === d.id))
              .map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
          </select>
        </div>
      )}

      {/* Daftar / keadaan kosong */}
      {journal.length === 0 && !editor ? (
        <div className="card-soft border border-[#E5DAC3] p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 text-accent">
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <h2 className="mb-2 text-xl font-bold text-[#14161C]">Catatan Masih Kosong</h2>
          <p className="mx-auto mb-6 max-w-md text-sm text-[#6B7280]">
            Tulis cerita dari tempat yang sudah kamu datangi, atau kumpulkan cap dulu. Setiap cap otomatis membuat
            catatan baru di sini.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => openCreate()} className="pill-btn pill-btn-primary">
              Tulis Catatan
            </button>
            <button type="button" onClick={onGoToExplore} className="pill-btn pill-btn-outline">
              <InkCompassRoseIcon className="h-4 w-4" />
              <span>Buka Peta</span>
            </button>
          </div>
        </div>
      ) : journal.length > 0 && visibleEntries.length === 0 ? (
        <p className="rounded-3xl bg-[#FFFFFF] p-6 text-center text-sm text-[#6B7280]">
          Tidak ada catatan yang cocok dengan pencarianmu.
        </p>
      ) : (
        <div className="space-y-4">
          {visibleEntries.map((entry) => {
            const dest = destMap.get(entry.destinationId)!;
            const stamp = stampMap.get(entry.destinationId);
            const confirming = confirmDeleteId === entry.id;
            const isBeingEdited = editor?.mode === 'edit' && editor.entry.id === entry.id;

            return (
              <article
                key={entry.id}
                className={`card-smooth overflow-hidden border border-[#E5E7EB] ${
                  isBeingEdited ? 'ring-2 ring-accent' : ''
                }`}
              >
                <div className="flex gap-4 p-5">
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B7280]">
                      <span className="font-semibold text-accent">{dest.name}</span>
                      <span>•</span>
                      <span>{formatIndonesianDate(entry.visitedAt)}</span>
                      <span>•</span>
                      <span>{entry.manual ? 'Ditulis manual' : entry.verifiedViaDemo ? 'Cap · Mode Demo' : 'Cap · GPS'}</span>
                    </div>

                    <h2 className="mb-1 text-lg font-bold text-[#14161C]">{entry.title || dest.name}</h2>
                    {typeof entry.rating === 'number' && (
                      <div className="mb-2">
                        <StarRating value={entry.rating} size="sm" />
                      </div>
                    )}
                    {entry.note ? (
                      <p className="whitespace-pre-line text-sm leading-relaxed text-[#4B5160]">{entry.note}</p>
                    ) : (
                      <p className="text-sm italic text-[#9CA3AF]">
                        Belum ada cerita. Tekan "Ubah" untuk menulis pengalamanmu di sini.
                      </p>
                    )}
                  </div>

                  {stamp && (
                    <div className="hidden h-16 w-16 shrink-0 sm:block">
                      <PassportStamp destination={dest} collected={stamp} size={64} />
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[#EFE7D8] bg-[#FBF8F2] px-5 py-3">
                  {confirming ? (
                    <>
                      <span className="mr-auto text-xs font-medium text-[#BE123C]">
                        Hapus catatan ini? Cap di paspor tidak ikut terhapus.
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(entry.id)}
                        disabled={deletingId === entry.id}
                        className="pill-btn pill-btn-primary !py-1.5 disabled:cursor-wait disabled:opacity-70"
                      >
                        {deletingId === entry.id ? 'Menghapus…' : 'Ya, Hapus'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="pill-btn pill-btn-outline !py-1.5"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onSelectDestination(dest.id)}
                        className="mr-auto inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                      >
                        Lihat tempat
                        <InkArrowIcon className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => openEdit(entry)} className="pill-btn pill-btn-outline !py-1.5">
                        Ubah
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        className="pill-btn !py-1.5 text-[#6B7280] hover:bg-[#F4ECDC] hover:text-[#BE123C]"
                      >
                        Hapus
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#14161C] px-5 py-2.5 text-sm font-medium text-white shadow-lg md:bottom-8"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
