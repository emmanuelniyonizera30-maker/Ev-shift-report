import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Images,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  User,
  X,
} from './Icons';
import { Language, Translations } from '../lib/i18n';
import {
  ExtractedShiftData,
  SHIFT_PRESETS,
  ShiftFormState,
  ddmmyyyyToIso,
  formatRwf,
  isoToDDMMYYYY,
} from '../lib/shiftReport';

export const MAX_SCAN_IMAGES = 6;

const MULTI_COPY: Record<
  string,
  { addMore: string; removeOne: string; photosLabel: (n: number) => string; multiHint: string }
> = {
  rw: {
    addMore: 'Ongeraho ifoto',
    removeOne: 'Kuraho iyi foto',
    photosLabel: (n) => `Amafoto ${n}/${MAX_SCAN_IMAGES}`,
    multiHint: 'Ushobora guhitamo amafoto 1 kugeza kuri 6 icyarimwe',
  },
  en: {
    addMore: 'Add photo',
    removeOne: 'Remove this photo',
    photosLabel: (n) => `${n}/${MAX_SCAN_IMAGES} photos`,
    multiHint: 'Select 1 to 6 screenshots at once',
  },
  fr: {
    addMore: 'Ajouter photo',
    removeOne: 'Retirer cette photo',
    photosLabel: (n) => `${n}/${MAX_SCAN_IMAGES} photos`,
    multiHint: 'Sélectionnez 1 à 6 captures à la fois',
  },
  sw: {
    addMore: 'Ongeza picha',
    removeOne: 'Ondoa picha hii',
    photosLabel: (n) => `Picha ${n}/${MAX_SCAN_IMAGES}`,
    multiHint: 'Chagua picha 1 hadi 6 kwa wakati mmoja',
  },
};

export interface ScannerImagePreview {
  id: string;
  previewUrl: string;
}

interface ImageScannerPanelProps {
  t: Translations;
  lang: Language;
  date: string;
  shift: string;
  operators: string;
  images: ScannerImagePreview[];
  isScanning: boolean;
  scanError: string | null;
  lastExtracted: ExtractedShiftData | null;
  activeFleetEntries: Array<{ account: string; amount: number }>;
  unassignedFleetAmount: number;
  isEditingReport: boolean;
  onUpdateField: <K extends keyof ShiftFormState>(field: K, value: ShiftFormState[K]) => void;
  onSelectFiles: (files: File[], mode: 'replace' | 'append') => void;
  onRemoveImage: (id: string) => void;
  onRescan: () => void;
  onClearImages: () => void;
  onOpenFleetPrompt: () => void;
  onToggleEditReport: () => void;
}

export function ImageScannerPanel({
  t,
  lang,
  date,
  shift,
  operators,
  images = [],
  isScanning,
  scanError,
  lastExtracted,
  activeFleetEntries,
  unassignedFleetAmount,
  isEditingReport,
  onUpdateField,
  onSelectFiles,
  onRemoveImage,
  onRescan,
  onClearImages,
  onOpenFleetPrompt,
  onToggleEditReport,
}: ImageScannerPanelProps) {
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const addInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const mc = MULTI_COPY[lang] ?? MULTI_COPY.en;
  const hasImages = images.length > 0;
  const canAddMore = images.length < MAX_SCAN_IMAGES;

  const extractImageFiles = (files: FileList | null): File[] => {
    if (!files || files.length === 0) return [];
    return Array.from(files).filter((file) => file.type.startsWith('image/'));
  };

  return (
    <section className="rounded-2xl border border-[#DCE5DF] bg-white p-4 sm:p-5">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#0D2118]">
            {t.scannerTitle}
          </h2>
          <p className="text-xs text-[#4B6357]">{t.scannerSubtitle}</p>
        </div>
        {hasImages && !isScanning && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRescan}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {t.scanAgain}
            </button>
            <button
              type="button"
              onClick={onClearImages}
              aria-label={t.removePhotoAria}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DCE5DF] text-[#4B6357] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Hidden File Inputs (multiple screenshots supported) */}
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          const valid = extractImageFiles(e.target.files);
          if (valid.length > 0) onSelectFiles(valid, 'replace');
          e.target.value = '';
        }}
      />
      <input
        ref={addInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          const valid = extractImageFiles(e.target.files);
          if (valid.length > 0) onSelectFiles(valid, 'append');
          e.target.value = '';
        }}
      />

      {!hasImages ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const valid = extractImageFiles(e.dataTransfer.files);
            if (valid.length > 0) onSelectFiles(valid, 'replace');
          }}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
            isDragging
              ? 'border-emerald-600 bg-emerald-50'
              : 'border-[#C5D5CB] bg-[#F7FAF8] hover:border-emerald-400'
          }`}
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
            <Images className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-[#0D2118]">
            {t.uploadDropTitle}
          </p>
          <p className="mt-1 max-w-sm text-xs text-[#4B6357]">
            {mc.multiHint}
          </p>
          <div className="mt-5 flex w-full max-w-xs flex-col gap-2.5">
            <button
              type="button"
              onClick={() => replaceInputRef.current?.click()}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white transition-colors hover:bg-emerald-800 active:scale-[0.99] whitespace-nowrap"
            >
              <Upload className="h-4 w-4" />
              {t.uploadBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Preview Area (Single crisp preview or Multi-photo thumbnail grid) */}
          <div className="relative overflow-hidden rounded-xl border border-[#DCE5DF] bg-[#0D2118] p-2">
            {images.length === 1 ? (
              <div className="relative">
                <img
                  src={images[0].previewUrl}
                  alt={t.uploadedImageAlt}
                  referrerPolicy="no-referrer"
                  className={`mx-auto max-h-[340px] w-full rounded-lg object-contain transition-opacity ${
                    isScanning ? 'opacity-40' : 'opacity-100'
                  }`}
                />
              </div>
            ) : (
              <div>
                <div className="mb-2 flex items-center justify-between px-1 text-[11px] font-bold text-emerald-200">
                  <span>{mc.photosLabel(images.length)}</span>
                </div>
                <div
                  className={`grid grid-cols-2 gap-2 sm:grid-cols-3 transition-opacity ${
                    isScanning ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  {images.map((item, idx) => (
                    <div
                      key={item.id}
                      className="group relative aspect-[3/4] overflow-hidden rounded-lg border border-white/15 bg-black/30"
                    >
                      <img
                        src={item.previewUrl}
                        alt={`${t.uploadedImageAlt} ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-1.5 left-1.5 rounded-md bg-black/70 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        {idx + 1}
                      </span>
                      {!isScanning && (
                        <button
                          type="button"
                          onClick={() => onRemoveImage(item.id)}
                          aria-label={mc.removeOne}
                          className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white transition-colors hover:bg-red-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isScanning && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#061810]/60 px-4 text-center text-white">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-300" />
                <p className="text-sm font-bold">{t.scanningTitle}</p>
                <p className="text-xs text-emerald-100/90">
                  {images.length > 1
                    ? `${mc.photosLabel(images.length)} · ${t.scanningSubtitle}`
                    : t.scanningSubtitle}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {canAddMore && (
                <button
                  type="button"
                  onClick={() => addInputRef.current?.click()}
                  disabled={isScanning}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {mc.addMore}
                </button>
              )}
              <button
                type="button"
                onClick={() => replaceInputRef.current?.click()}
                disabled={isScanning}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#CFDAD3] bg-white px-3.5 text-xs font-semibold text-[#0D2118] transition-colors hover:bg-[#F3F7F4] disabled:opacity-50 whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5" />
                {t.replacePhoto}
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleEditReport}
              disabled={isScanning}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition-colors disabled:opacity-50 whitespace-nowrap ${
                isEditingReport
                  ? 'bg-[#0D2118] text-white hover:bg-emerald-950'
                  : 'border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
              {isEditingReport ? t.hideEditorBtn : t.editReportBtn}
            </button>
          </div>
        </div>
      )}

      {/* Error State */}
      {scanError && !isScanning && (
        <div
          role="alert"
          className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{t.scanErrorTitle}</p>
            <p className="mt-0.5 text-xs text-red-800">{scanError}</p>
          </div>
        </div>
      )}

      {/* Success Summary */}
      {lastExtracted && !isScanning && !scanError && (
        <div className="mt-3.5 rounded-xl border border-emerald-200 bg-emerald-50/75 px-3.5 py-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-emerald-950">
                {t.scanSuccessTitle}
              </p>
              <p className="mt-0.5 text-xs text-emerald-900/85">
                {lastExtracted.confidenceNote || t.scanSuccessDefaultNote}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2">
                <div className="flex min-w-0 items-start gap-2 text-xs font-semibold text-[#0D2118]">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <div className="min-w-0">
                    {lastExtracted.fleetAmount !== null && lastExtracted.fleetAmount > 0 ? (
                      <span>
                        {t.fleetDetectedLabel}{' '}
                        <span className="font-mono font-bold tabular-nums">
                          {formatRwf(lastExtracted.fleetAmount)} Frw
                        </span>
                      </span>
                    ) : (
                      <span>{t.sectionFleet}</span>
                    )}
                    {activeFleetEntries.length > 0 && (
                      <p className="mt-0.5 truncate text-[11px] font-medium text-[#4B6357]">
                        {activeFleetEntries
                          .map((entry) => `${entry.account}: ${formatRwf(entry.amount)}`)
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenFleetPrompt}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {unassignedFleetAmount > 0 ? t.chooseFleetBtn : t.editFleetBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Shift Details: Calendar Date, 3 Shift Buttons, Operator Name */}
      <div className="mt-4 space-y-3 rounded-xl border border-[#DCE5DF] bg-[#F7FAF8] p-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Date with native Calendar picker */}
          <div>
            <label
              htmlFor="scan-field-date"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#334B3F]"
            >
              <Calendar className="h-3.5 w-3.5 text-emerald-700" />
              {t.fieldDate}
            </label>
            <div className="relative flex items-center">
              <input
                id="scan-field-date"
                type="text"
                inputMode="numeric"
                value={date}
                onChange={(e) => onUpdateField('date', e.target.value)}
                placeholder="23/12/2026"
                className="min-h-[44px] w-full rounded-xl border border-[#CBD8D0] bg-white px-3 pr-11 font-mono text-sm font-semibold text-[#0D2118] tabular-nums focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
              />
              <label
                className="absolute right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-emerald-700 transition-colors hover:bg-emerald-50"
                title={t.pickDateTitle}
              >
                <Calendar className="h-4 w-4" />
                <input
                  type="date"
                  value={ddmmyyyyToIso(date)}
                  onChange={(e) => {
                    const formatted = isoToDDMMYYYY(e.target.value);
                    if (formatted) onUpdateField('date', formatted);
                  }}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Operator Name(s) */}
          <div>
            <label
              htmlFor="scan-field-operators"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#334B3F]"
            >
              <User className="h-3.5 w-3.5 text-emerald-700" />
              {t.fieldOperators}
            </label>
            <input
              id="scan-field-operators"
              type="text"
              value={operators}
              onChange={(e) => onUpdateField('operators', e.target.value)}
              placeholder={t.operatorsPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-[#CBD8D0] bg-white px-3 text-sm font-medium text-[#0D2118] placeholder:text-[#7A9185] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
            />
          </div>
        </div>

        {/* 3 Station Shift Buttons */}
        <div>
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334B3F]">
            <Clock className="h-3.5 w-3.5 text-emerald-700" />
            {t.fieldShift}
          </span>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
            {SHIFT_PRESETS.map((preset) => {
              const active = shift.trim() === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onUpdateField('shift', preset)}
                  aria-pressed={active}
                  className={`min-h-[42px] rounded-xl border px-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'border-emerald-700 bg-emerald-700 text-white shadow-xs'
                      : 'border-[#CBD8D0] bg-white text-[#284034] hover:border-emerald-400 hover:bg-emerald-50'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Show Edit Report shortcut before upload too if operator wants to tweak */}
      {!hasImages && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onToggleEditReport}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              isEditingReport
                ? 'bg-[#0D2118] text-white hover:bg-emerald-950'
                : 'border border-[#CBD8D0] bg-white text-[#284034] hover:border-emerald-400 hover:bg-emerald-50'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" />
            {isEditingReport ? t.hideEditorBtn : t.editReportBtn}
          </button>
        </div>
      )}
    </section>
  );
}
