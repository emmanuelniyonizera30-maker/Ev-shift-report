import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Globe, Plus, QrCode, Settings } from './components/Icons';
import { ImageScannerPanel, MAX_SCAN_IMAGES } from './components/ImageScannerPanel';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ReportPreviewCard } from './components/ReportPreviewCard';

const ShiftEntryForm = lazy(() =>
  import('./components/ShiftEntryForm').then((m) => ({ default: m.ShiftEntryForm }))
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const FleetAssignModal = lazy(() =>
  import('./components/FleetAssignModal').then((m) => ({ default: m.FleetAssignModal }))
);
const ShareQRModal = lazy(() =>
  import('./components/ShareQRModal').then((m) => ({ default: m.ShareQRModal }))
);
import {
  CustomLanguageRecord,
  LANGUAGE_OPTIONS,
  Language,
  LanguageOption,
  Translations,
  getEnglishTemplateStrings,
  loadCustomLanguages,
  loadSavedLanguage,
  resolveTranslations,
  saveCustomLanguages,
  saveLanguage,
} from './lib/i18n';
import {
  ExtractedShiftData,
  FLEET_ACCOUNTS,
  FleetAccountName,
  FleetEntry,
  ShiftFormState,
  calculateReport,
  compressImageToBase64,
  createInitialFormState,
  formatRawNumberForInput,
  formatRwf,
  loadCustomFleetAccounts,
  makeId,
  normalizeShiftPreset,
  parseNumericInput,
  roundTo2,
  saveCustomFleetAccounts,
} from './lib/shiftReport';

type InputMode = 'scan' | 'manual';

type ErrorKey = keyof Translations['errors'];

type DerivedKwhInfo =
  | { type: 'used'; kwh: number }
  | { type: 'expected'; kwh: number; expectedRwf: number; rate: number }
  | null;

const VALID_ERROR_KEYS = new Set<ErrorKey>([
  'openFileFailed',
  'genericScanFailed',
  'missingImage',
  'unsupportedFormat',
  'imageTooLarge',
  'invalidBase64',
  'missingApiKey',
  'authFailed',
  'rateLimited',
]);

export default function App() {
  const [lang, setLang] = useState<Language>(() => loadSavedLanguage());
  const [kwhRate, setKwhRate] = useState<string>('350');
  const [activeMode, setActiveMode] = useState<InputMode>('scan');
  const [form, setForm] = useState<ShiftFormState>(() => createInitialFormState());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isShareQROpen, setIsShareQROpen] = useState(false);
  const [isEditingReport, setIsEditingReport] = useState(false);
  const [customFleetAccounts, setCustomFleetAccounts] = useState<string[]>(() =>
    loadCustomFleetAccounts()
  );
  const [customLanguages, setCustomLanguages] = useState<CustomLanguageRecord[]>(() =>
    loadCustomLanguages()
  );

  const allFleetAccounts = useMemo(
    () => [...FLEET_ACCOUNTS, ...customFleetAccounts],
    [customFleetAccounts]
  );

  const allLanguageOptions = useMemo<LanguageOption[]>(
    () => [
      ...LANGUAGE_OPTIONS,
      ...customLanguages.map((item) => ({
        code: item.code,
        shortLabel: item.shortLabel,
        label: item.label,
        isCustom: true,
      })),
    ],
    [customLanguages]
  );

  // Multi-image scanner state
  const [uploadedImages, setUploadedImages] = useState<
    Array<{ id: string; base64: string; mimeType: string; previewUrl: string }>
  >([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanErrorKey, setScanErrorKey] = useState<ErrorKey | null>(null);
  const [lastExtracted, setLastExtracted] = useState<ExtractedShiftData | null>(null);
  const [derivedKwhInfo, setDerivedKwhInfo] = useState<DerivedKwhInfo>(null);

  // Interactive Fleet Account Modal state
  const [isFleetModalOpen, setIsFleetModalOpen] = useState(false);
  const [detectedFleetAmount, setDetectedFleetAmount] = useState<number>(0);

  const t = useMemo(
    () => resolveTranslations(lang, customLanguages),
    [lang, customLanguages]
  );

  useEffect(() => {
    const activeOption = allLanguageOptions.find((option) => option.code === lang);
    document.documentElement.lang = activeOption
      ? activeOption.isCustom
        ? activeOption.shortLabel.toLowerCase()
        : activeOption.code
      : 'rw';
    saveLanguage(lang);
  }, [lang, allLanguageOptions]);

  useEffect(() => {
    saveCustomFleetAccounts(customFleetAccounts);
  }, [customFleetAccounts]);

  useEffect(() => {
    saveCustomLanguages(customLanguages);
  }, [customLanguages]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      import('./components/ShiftEntryForm').catch(() => {});
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const handleAddCustomLanguage = async (
    name: string
  ): Promise<'ok' | 'exists' | 'failed'> => {
    const trimmed = name.trim();
    if (!trimmed) return 'failed';
    const normalized = trimmed.toLowerCase();
    const exists = allLanguageOptions.some(
      (option) => option.label.toLowerCase() === normalized
    );
    if (exists) return 'exists';

    try {
      const response = await fetch('/api/translate-ui', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          languageName: trimmed,
          templateStrings: getEnglishTemplateStrings(),
        }),
      });

      if (!response.ok) return 'failed';
      const payload = (await response.json()) as {
        shortLabel?: unknown;
        strings?: unknown;
      };

      if (
        !payload.strings ||
        typeof payload.strings !== 'object' ||
        Array.isArray(payload.strings)
      ) {
        return 'failed';
      }

      const shortLabel =
        typeof payload.shortLabel === 'string' && payload.shortLabel.trim()
          ? payload.shortLabel.trim().slice(0, 3).toUpperCase()
          : trimmed
              .replace(/[^A-Za-zÀ-ÿ]/g, '')
              .slice(0, 2)
              .toUpperCase() || 'LG';

      const baseSlug =
        trimmed
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 24) || 'lang';

      let code = `custom-${baseSlug}`;
      if (allLanguageOptions.some((item) => item.code === code)) {
        code = `custom-${baseSlug}-${Date.now().toString(36).slice(-4)}`;
      }

      const newRecord: CustomLanguageRecord = {
        code,
        shortLabel,
        label: trimmed,
        strings: payload.strings as Record<string, string>,
      };

      setCustomLanguages((prev) => [...prev, newRecord]);
      setLang(code);
      return 'ok';
    } catch {
      return 'failed';
    }
  };

  const handleRemoveCustomLanguage = (code: string) => {
    setCustomLanguages((prev) => prev.filter((item) => item.code !== code));
    if (lang === code) {
      setLang('rw');
    }
  };

  const handleAddCustomFleetAccount = (name: string): boolean => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    const normalized = trimmed.toLowerCase();
    const exists = allFleetAccounts.some((acct) => acct.toLowerCase() === normalized);
    if (exists) return false;
    setCustomFleetAccounts((prev) => [...prev, trimmed]);
    return true;
  };

  const handleRenameCustomFleetAccount = (oldName: string, newName: string): boolean => {
    const trimmed = newName.trim();
    if (!trimmed) return false;
    if (trimmed === oldName) return true;
    const normalized = trimmed.toLowerCase();
    const exists = allFleetAccounts.some(
      (acct) => acct.toLowerCase() === normalized && acct !== oldName
    );
    if (exists) return false;
    setCustomFleetAccounts((prev) =>
      prev.map((item) => (item === oldName ? trimmed : item))
    );
    setForm((prev) => ({
      ...prev,
      fleetEntries: prev.fleetEntries.map((entry) =>
        entry.account === oldName ? { ...entry, account: trimmed } : entry
      ),
    }));
    return true;
  };

  const handleRemoveCustomFleetAccount = (name: string) => {
    setCustomFleetAccounts((prev) => prev.filter((item) => item !== name));
  };

  const calc = useMemo(() => calculateReport(form, kwhRate), [form, kwhRate]);

  const unassignedFleetAmount = Math.max(0, Math.round(detectedFleetAmount) - calc.totalFleet);

  const derivedKwhNote = useMemo(() => {
    if (!derivedKwhInfo) return null;
    if (derivedKwhInfo.type === 'used') {
      return t.derivedKwhFromUsed(String(derivedKwhInfo.kwh));
    }
    return t.derivedKwhFromExpected(
      String(derivedKwhInfo.kwh),
      formatRwf(derivedKwhInfo.expectedRwf),
      formatRwf(derivedKwhInfo.rate)
    );
  }, [derivedKwhInfo, t]);

  const scanErrorMessage = scanErrorKey ? t.errors[scanErrorKey] : null;

  const handleUpdateField = <K extends keyof ShiftFormState>(
    field: K,
    value: ShiftFormState[K]
  ) => {
    if (field === 'startKwh' || field === 'endKwh') {
      setDerivedKwhInfo(null);
    }
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddFleetEntry = () => {
    setForm((prev) => {
      const used = new Set(prev.fleetEntries.map((entry) => entry.account));
      const nextAccount =
        allFleetAccounts.find((acct) => !used.has(acct)) ?? allFleetAccounts[0] ?? 'Ecofleet';
      return {
        ...prev,
        fleetEntries: [
          ...prev.fleetEntries,
          { id: makeId(), account: nextAccount, amount: '' },
        ],
      };
    });
  };

  const handleUpdateFleetEntry = (
    id: string,
    patch: { account?: FleetAccountName; amount?: string }
  ) => {
    setForm((prev) => ({
      ...prev,
      fleetEntries: prev.fleetEntries.map((entry) =>
        entry.id === id ? { ...entry, ...patch } : entry
      ),
    }));
  };

  const handleRemoveFleetEntry = (id: string) => {
    setForm((prev) => ({
      ...prev,
      fleetEntries: prev.fleetEntries.filter((entry) => entry.id !== id),
    }));
  };

  const handleConfirmFleetModal = (entries: FleetEntry[]) => {
    const cleaned = entries
      .map((entry) => ({ ...entry, account: entry.account.trim() }))
      .filter((entry) => entry.account.length > 0);
    setForm((prev) => ({ ...prev, fleetEntries: cleaned }));
    const existingLower = new Set(allFleetAccounts.map((a) => a.toLowerCase()));
    const newNames: string[] = [];
    for (const entry of cleaned) {
      const lower = entry.account.toLowerCase();
      if (!existingLower.has(lower)) {
        existingLower.add(lower);
        newNames.push(entry.account);
      }
    }
    if (newNames.length > 0) {
      setCustomFleetAccounts((prev) => [...prev, ...newNames]);
    }
    setIsFleetModalOpen(false);
  };

  const handleNewReport = () => {
    setForm(createInitialFormState());
    setUploadedImages([]);
    setIsScanning(false);
    setScanErrorKey(null);
    setLastExtracted(null);
    setDerivedKwhInfo(null);
    setIsFleetModalOpen(false);
    setDetectedFleetAmount(0);
    setIsEditingReport(false);
  };

  const applyExtractedData = (extracted: ExtractedShiftData) => {
    const activeRateValue =
      extracted.detectedRate && extracted.detectedRate > 0
        ? extracted.detectedRate
        : parseNumericInput(kwhRate) || 350;

    if (extracted.detectedRate && extracted.detectedRate > 0) {
      setKwhRate(String(Math.round(extracted.detectedRate)));
    }

    let nextStartKwh: string | null = null;
    let nextEndKwh: string | null = null;
    let nextDerivedInfo: DerivedKwhInfo = null;

    if (extracted.startKwh !== null && extracted.endKwh !== null) {
      nextStartKwh = formatRawNumberForInput(extracted.startKwh, true);
      nextEndKwh = formatRawNumberForInput(extracted.endKwh, true);
    } else if (extracted.kwhUsed !== null && extracted.kwhUsed > 0) {
      const kwhRounded = roundTo2(extracted.kwhUsed);
      nextStartKwh = String(kwhRounded);
      nextEndKwh = '0';
      nextDerivedInfo = { type: 'used', kwh: kwhRounded };
    } else if (extracted.expectedRwf !== null && extracted.expectedRwf > 0) {
      const derivedUsed = roundTo2(extracted.expectedRwf / activeRateValue);
      nextStartKwh = String(derivedUsed);
      nextEndKwh = '0';
      nextDerivedInfo = {
        type: 'expected',
        kwh: derivedUsed,
        expectedRwf: extracted.expectedRwf,
        rate: activeRateValue,
      };
    }

    let startMoMoVal = extracted.startMoMo;
    let endMoMoVal = extracted.endMoMo;

    if (startMoMoVal === null && endMoMoVal !== null && extracted.receivedMoMo !== null) {
      startMoMoVal = Math.max(0, endMoMoVal - extracted.receivedMoMo);
    } else if (endMoMoVal === null && startMoMoVal !== null && extracted.receivedMoMo !== null) {
      endMoMoVal = startMoMoVal + extracted.receivedMoMo;
    }

    setDerivedKwhInfo(nextDerivedInfo);
    setForm((prev) => ({
      ...prev,
      date: extracted.date ?? prev.date,
      shift: normalizeShiftPreset(extracted.shift) ?? prev.shift,
      operators: extracted.operators ?? prev.operators,
      startKwh: nextStartKwh ?? prev.startKwh,
      endKwh: nextEndKwh ?? prev.endKwh,
      startMoMo:
        startMoMoVal !== null
          ? formatRawNumberForInput(startMoMoVal, false)
          : prev.startMoMo,
      endMoMo:
        endMoMoVal !== null
          ? formatRawNumberForInput(endMoMoVal, false)
          : prev.endMoMo,
      carsFound:
        extracted.carsFound !== null
          ? formatRawNumberForInput(extracted.carsFound, false)
          : prev.carsFound,
      carsLeft:
        extracted.carsLeft !== null
          ? formatRawNumberForInput(extracted.carsLeft, false)
          : prev.carsLeft,
      fleetEntries:
        extracted.fleetAmount !== null && extracted.fleetAmount > 0
          ? []
          : prev.fleetEntries,
    }));

    if (extracted.fleetAmount !== null && extracted.fleetAmount > 0) {
      setDetectedFleetAmount(Math.round(extracted.fleetAmount));
      setIsFleetModalOpen(true);
    } else {
      setDetectedFleetAmount(0);
    }
  };

  const runScan = async (
    items: Array<{ base64: string; mimeType: string }>
  ) => {
    if (items.length === 0) return;
    setIsScanning(true);
    setScanErrorKey(null);
    try {
      const activeLanguageName =
        allLanguageOptions.find((option) => option.code === lang)?.label ?? 'Kinyarwanda';
      const response = await fetch('/api/analyze-shift-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: items.map((img) => ({
            base64: img.base64,
            mimeType: img.mimeType,
          })),
          kwhRate: parseNumericInput(kwhRate) || 350,
          language: lang,
          languageName: activeLanguageName,
        }),
      });

      const payload = (await response.json()) as {
        data?: ExtractedShiftData;
        errorCode?: string;
      };

      if (!response.ok || !payload.data) {
        const key =
          payload.errorCode && VALID_ERROR_KEYS.has(payload.errorCode as ErrorKey)
            ? (payload.errorCode as ErrorKey)
            : 'genericScanFailed';
        setScanErrorKey(key);
        return;
      }

      setLastExtracted(payload.data);
      applyExtractedData(payload.data);
    } catch {
      setScanErrorKey('genericScanFailed');
    } finally {
      setIsScanning(false);
    }
  };

  const handleSelectFiles = async (
    files: File[],
    mode: 'replace' | 'append'
  ) => {
    setScanErrorKey(null);
    setLastExtracted(null);
    try {
      const slotsLeft =
        mode === 'append'
          ? Math.max(0, MAX_SCAN_IMAGES - uploadedImages.length)
          : MAX_SCAN_IMAGES;
      const toProcess = files.slice(0, slotsLeft);
      if (toProcess.length === 0) return;

      const compressedList = await Promise.all(
        toProcess.map((file) => compressImageToBase64(file))
      );
      const newItems = compressedList.map((item) => ({
        id: makeId(),
        base64: item.base64,
        mimeType: item.mimeType,
        previewUrl: item.previewUrl,
      }));

      const nextList =
        mode === 'append'
          ? [...uploadedImages, ...newItems].slice(0, MAX_SCAN_IMAGES)
          : newItems;

      setUploadedImages(nextList);
      await runScan(nextList);
    } catch {
      setScanErrorKey('openFileFailed');
    }
  };

  const handleRemoveImage = (id: string) => {
    setUploadedImages((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (next.length === 0) {
        setLastExtracted(null);
        setScanErrorKey(null);
      }
      return next;
    });
  };

  const handleRescan = async () => {
    if (uploadedImages.length === 0) return;
    await runScan(uploadedImages);
  };

  const handleClearImages = () => {
    setUploadedImages([]);
    setScanErrorKey(null);
    setLastExtracted(null);
  };

  return (
    <div className="min-h-dvh bg-[#F3F7F4] text-[#0D2118]">
      {/* Compact Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#D6E1DA] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
          {/* App Title */}
          <div className="flex min-w-0 items-center gap-2">
            <img
              src="/ev-logo-192-v3.png"
              alt="EV Report"
              className="h-9 w-9 shrink-0 rounded-xl object-contain"
            />
            <h1 className="truncate text-base font-extrabold tracking-tight text-[#0D2118] sm:text-lg">
              {t.appTitle}
            </h1>
          </div>

          {/* Right Controls: QR Share + Settings + New Report */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsShareQROpen(true)}
              aria-label="QR Code"
              title="QR Code"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#CBD8D0] bg-[#F5F9F6] text-emerald-700 transition-colors hover:border-emerald-400 hover:bg-emerald-50 active:scale-[0.98] sm:w-auto sm:gap-1.5 sm:px-3"
            >
              <QrCode className="h-4 w-4 shrink-0" />
              <span className="hidden text-xs font-bold text-[#0D2118] sm:inline sm:text-sm">
                QR
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#CBD8D0] bg-[#F5F9F6] px-3 text-xs font-bold text-[#0D2118] transition-colors hover:border-emerald-400 hover:bg-emerald-50 active:scale-[0.98] sm:px-3.5 sm:text-sm whitespace-nowrap"
            >
              <Settings className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>{t.settingsBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleNewReport}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#0D2118] px-3 text-xs font-bold text-white transition-colors hover:bg-emerald-900 active:scale-[0.98] sm:px-4 sm:text-sm whitespace-nowrap"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{t.newReport}</span>
              <span className="sm:hidden">{t.newReportShort}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Content */}
      <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6">
        {/* Input Mode Tabs + Visible 4-Language Switcher + Quiet Settings Summary */}
        <div className="mb-5 space-y-2.5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label={t.inputModeAria}
              className="grid w-full grid-cols-2 gap-1 rounded-2xl border border-[#DCE5DF] bg-[#E8F0EB] p-1 sm:w-auto sm:min-w-[360px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'scan'}
                onClick={() => setActiveMode('scan')}
                className={`min-h-[44px] rounded-xl px-3 text-sm font-bold transition-all whitespace-nowrap ${
                  activeMode === 'scan'
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-[#3A5246] hover:text-[#0D2118]'
                }`}
              >
                {t.tabScan}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'manual'}
                onClick={() => setActiveMode('manual')}
                className={`min-h-[44px] rounded-xl px-3 text-sm font-bold transition-all whitespace-nowrap ${
                  activeMode === 'manual'
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-[#3A5246] hover:text-[#0D2118]'
                }`}
              >
                {t.tabManual}
              </button>
            </div>

            {/* Always-Visible Language Switcher */}
            <div
              role="group"
              aria-label={t.languageAria}
              className="flex flex-wrap items-center gap-1 self-start rounded-2xl border border-[#DCE5DF] bg-white p-1 sm:self-auto"
            >
              <span
                className="flex items-center pl-2 pr-0.5 text-emerald-700"
                aria-hidden="true"
              >
                <Globe className="h-4 w-4" />
              </span>
              {allLanguageOptions.map((option) => {
                const active = lang === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => setLang(option.code)}
                    aria-pressed={active}
                    title={option.label}
                    className={`min-h-[38px] rounded-xl px-2.5 text-xs font-bold transition-colors whitespace-nowrap sm:px-3 ${
                      active
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'text-[#3A5246] hover:bg-[#EDF3EF] hover:text-[#0D2118]'
                    }`}
                  >
                    <span className="hidden lg:inline">{option.label}</span>
                    <span className="lg:hidden">{option.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-left text-xs font-medium text-[#3A5246] transition-colors hover:text-emerald-800"
          >
            <span className="font-mono font-semibold text-[#0D2118] tabular-nums">
              {form.date}
            </span>
            <span aria-hidden="true">·</span>
            <span>{form.shift.trim() || t.fieldShift}</span>
            <span aria-hidden="true">·</span>
            <span className="max-w-[160px] truncate">
              {form.operators.trim() || t.fieldOperators}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-emerald-800 tabular-nums">
              {formatRwf(calc.kwhRate)} {t.rateUnit}
            </span>
          </button>
        </div>

        {/* 2-Column Desktop / Stacked Mobile Workspace */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
          {/* Left Column: Scanner / Form Inputs */}
          <div className="space-y-4 lg:col-span-7">
            {activeMode === 'scan' && (
              <ImageScannerPanel
                t={t}
                lang={lang}
                date={form.date}
                shift={form.shift}
                operators={form.operators}
                images={uploadedImages}
                isScanning={isScanning}
                scanError={scanErrorMessage}
                lastExtracted={lastExtracted}
                activeFleetEntries={calc.activeFleetEntries}
                unassignedFleetAmount={unassignedFleetAmount}
                isEditingReport={isEditingReport}
                onUpdateField={handleUpdateField}
                onSelectFiles={handleSelectFiles}
                onRemoveImage={handleRemoveImage}
                onRescan={handleRescan}
                onClearImages={handleClearImages}
                onOpenFleetPrompt={() => setIsFleetModalOpen(true)}
                onToggleEditReport={() => setIsEditingReport((prev) => !prev)}
              />
            )}

            {(activeMode === 'manual' || isEditingReport) && (
              <Suspense fallback={null}>
                <ShiftEntryForm
                  t={t}
                  form={form}
                  calc={calc}
                  fleetAccounts={allFleetAccounts}
                  derivedKwhNote={derivedKwhNote}
                  onUpdateField={handleUpdateField}
                  onAddFleetEntry={handleAddFleetEntry}
                  onUpdateFleetEntry={handleUpdateFleetEntry}
                  onRemoveFleetEntry={handleRemoveFleetEntry}
                />
              </Suspense>
            )}
          </div>

          {/* Right Column: Live Report & One-Click Copy */}
          <aside className="lg:sticky lg:top-[76px] lg:col-span-5">
            <ReportPreviewCard
              t={t}
              form={form}
              calc={calc}
              onOpenFleetPrompt={() => setIsFleetModalOpen(true)}
            />
          </aside>
        </div>
      </main>

      {/* Unified Settings Modal (lazy-loaded on demand) */}
      {isSettingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal
            t={t}
            isOpen={isSettingsOpen}
            lang={lang}
            languageOptions={allLanguageOptions}
            customLanguages={customLanguages}
            form={form}
            kwhRate={kwhRate}
            allFleetAccounts={allFleetAccounts}
            customFleetAccounts={customFleetAccounts}
            onClose={() => setIsSettingsOpen(false)}
            onChangeLang={setLang}
            onAddCustomLanguage={handleAddCustomLanguage}
            onRemoveCustomLanguage={handleRemoveCustomLanguage}
            onUpdateField={handleUpdateField}
            onUpdateRate={setKwhRate}
            onAddCustomFleetAccount={handleAddCustomFleetAccount}
            onRenameCustomFleetAccount={handleRenameCustomFleetAccount}
            onRemoveCustomFleetAccount={handleRemoveCustomFleetAccount}
          />
        </Suspense>
      )}

      {/* Interactive Fleet Account Prompt Modal (lazy-loaded on demand) */}
      {isFleetModalOpen && (
        <Suspense fallback={null}>
          <FleetAssignModal
            t={t}
            isOpen={isFleetModalOpen}
            detectedAmount={detectedFleetAmount}
            fleetAccounts={allFleetAccounts}
            initialEntries={form.fleetEntries}
            onClose={() => setIsFleetModalOpen(false)}
            onConfirm={handleConfirmFleetModal}
          />
        </Suspense>
      )}

      {/* Share QR Code Modal (lazy-loaded on demand so qrcode library doesn't slow startup) */}
      {isShareQROpen && (
        <Suspense fallback={null}>
          <ShareQRModal
            isOpen={isShareQROpen}
            lang={lang}
            onClose={() => setIsShareQROpen(false)}
          />
        </Suspense>
      )}

      {/* Offline Connectivity Banner */}
      <OfflineIndicator t={t} />
    </div>
  );
}
