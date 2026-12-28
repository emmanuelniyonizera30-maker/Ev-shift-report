import React, { useEffect, useState } from 'react';
import {
  Building2,
  Calendar,
  Check,
  Globe,
  Loader2,
  Pencil,
  Plus,
  Settings,
  Trash2,
  X,
  Zap,
} from './Icons';
import {
  CustomLanguageRecord,
  Language,
  LanguageOption,
  Translations,
} from '../lib/i18n';
import {
  SHIFT_PRESETS,
  ShiftFormState,
  ddmmyyyyToIso,
  isoToDDMMYYYY,
} from '../lib/shiftReport';

interface SettingsModalProps {
  t: Translations;
  isOpen: boolean;
  lang: Language;
  languageOptions: LanguageOption[];
  customLanguages: CustomLanguageRecord[];
  form: ShiftFormState;
  kwhRate: string;
  allFleetAccounts: string[];
  customFleetAccounts: string[];
  onClose: () => void;
  onChangeLang: (lang: Language) => void;
  onAddCustomLanguage: (name: string) => Promise<'ok' | 'exists' | 'failed'>;
  onRemoveCustomLanguage: (code: string) => void;
  onUpdateField: <K extends keyof ShiftFormState>(field: K, value: ShiftFormState[K]) => void;
  onUpdateRate: (value: string) => void;
  onAddCustomFleetAccount: (name: string) => boolean;
  onRenameCustomFleetAccount: (oldName: string, newName: string) => boolean;
  onRemoveCustomFleetAccount: (name: string) => void;
}

const inputBaseClass =
  'min-h-[46px] w-full rounded-xl border border-[#CBD8D0] bg-white px-3.5 text-sm font-medium text-[#0D2118] placeholder:text-[#7A9185] transition-colors focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none';

export function SettingsModal({
  t,
  isOpen,
  lang,
  languageOptions,
  customLanguages,
  form,
  kwhRate,
  customFleetAccounts,
  onClose,
  onChangeLang,
  onAddCustomLanguage,
  onRemoveCustomLanguage,
  onUpdateField,
  onUpdateRate,
  onAddCustomFleetAccount,
  onRenameCustomFleetAccount,
  onRemoveCustomFleetAccount,
}: SettingsModalProps) {
  const [newFleetName, setNewFleetName] = useState('');
  const [fleetError, setFleetError] = useState<string | null>(null);
  const [editingFleetName, setEditingFleetName] = useState<string | null>(null);
  const [editingFleetDraft, setEditingFleetDraft] = useState('');
  const [newLangName, setNewLangName] = useState('');
  const [langError, setLangError] = useState<string | null>(null);
  const [isAddingLang, setIsAddingLang] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFleetError(null);
    setEditingFleetName(null);
    setEditingFleetDraft('');
    setLangError(null);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isoDate = ddmmyyyyToIso(form.date);

  const handleAddFleet = () => {
    const trimmed = newFleetName.trim();
    if (!trimmed) return;
    const added = onAddCustomFleetAccount(trimmed);
    if (!added) {
      setFleetError(t.settingsFleetExists);
      return;
    }
    setNewFleetName('');
    setFleetError(null);
  };

  const handleSaveFleetRename = () => {
    if (!editingFleetName) return;
    const trimmed = editingFleetDraft.trim();
    if (!trimmed) return;
    const saved = onRenameCustomFleetAccount(editingFleetName, trimmed);
    if (!saved) {
      setFleetError(t.settingsFleetExists);
      return;
    }
    setEditingFleetName(null);
    setEditingFleetDraft('');
    setFleetError(null);
  };

  const handleAddLanguage = async () => {
    const trimmed = newLangName.trim();
    if (!trimmed || isAddingLang) return;
    setLangError(null);
    setIsAddingLang(true);
    try {
      const result = await onAddCustomLanguage(trimmed);
      if (result === 'ok') {
        setNewLangName('');
      } else if (result === 'exists') {
        setLangError(t.settingsAddLangExists);
      } else {
        setLangError(t.settingsAddLangFailed);
      }
    } finally {
      setIsAddingLang(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#061810]/60 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-enter flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-emerald-100 bg-emerald-50/70 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-emerald-800">
              <Settings className="h-5 w-5 shrink-0" />
              <h2
                id="settings-modal-title"
                className="text-base font-bold tracking-tight text-[#0D2118]"
              >
                {t.settingsModalTitle}
              </h2>
            </div>
            <p className="mt-1 text-xs text-emerald-900/80">
              {t.settingsModalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#3A5246] transition-colors hover:bg-emerald-100 hover:text-[#0D2118]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {/* Language */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#334B3F]">
              <Globe className="h-4 w-4 text-emerald-700" />
              <span>{t.languageSectionTitle}</span>
            </label>
            <div
              role="group"
              aria-label={t.languageAria}
              className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#EDF3EF] p-1 sm:grid-cols-4"
            >
              {languageOptions.map((option) => {
                const active = lang === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => onChangeLang(option.code)}
                    aria-pressed={active}
                    title={option.label}
                    className={`min-h-[42px] truncate rounded-lg px-2 text-xs font-bold transition-colors sm:text-sm ${
                      active
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'text-[#3A5246] hover:bg-white/70 hover:text-[#0D2118]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {/* Add Custom Language */}
            <div className="mt-3 rounded-xl border border-[#DCE5DF] bg-[#F7FAF8] p-3">
              <label
                htmlFor="settings-new-lang"
                className="mb-1.5 block text-xs font-semibold text-[#334B3F]"
              >
                {t.settingsAddLangTitle}
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="settings-new-lang"
                  type="text"
                  maxLength={40}
                  disabled={isAddingLang}
                  value={newLangName}
                  onChange={(e) => {
                    setNewLangName(e.target.value);
                    if (langError) setLangError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleAddLanguage();
                    }
                  }}
                  placeholder={t.settingsAddLangPlaceholder}
                  className={`${inputBaseClass} disabled:cursor-not-allowed disabled:opacity-60`}
                />
                <button
                  type="button"
                  onClick={() => void handleAddLanguage()}
                  disabled={!newLangName.trim() || isAddingLang}
                  className="inline-flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 text-sm font-bold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                >
                  {isAddingLang ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{t.settingsAddLangLoading}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      <span>{t.settingsAddLangBtn}</span>
                    </>
                  )}
                </button>
              </div>
              {langError && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{langError}</p>
              )}
              <p className="mt-1.5 text-xs text-[#4B6357]">{t.settingsAddLangHint}</p>

              {customLanguages.length > 0 && (
                <div className="mt-2.5 space-y-1.5">
                  {customLanguages.map((item) => (
                    <div
                      key={item.code}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#DCE5DF] bg-white px-3 py-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => onChangeLang(item.code)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <span className="shrink-0 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[11px] font-bold text-emerald-900">
                          {item.shortLabel}
                        </span>
                        <span className="truncate text-sm font-semibold text-[#0D2118]">
                          {item.label}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveCustomLanguage(item.code)}
                        aria-label={t.settingsRemoveLangAria(item.label)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* kWh Rate (350 Frw/kWh) */}
          <div>
            <label
              htmlFor="settings-field-rate"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-800"
            >
              <Zap className="h-3.5 w-3.5 fill-current" />
              <span>
                {t.rateLabel} ({t.rateUnit})
              </span>
            </label>
            <div className="relative">
              <input
                id="settings-field-rate"
                type="text"
                inputMode="numeric"
                aria-label={t.rateAria}
                value={kwhRate}
                onChange={(e) => onUpdateRate(e.target.value)}
                placeholder="350"
                className="min-h-[48px] w-full rounded-xl border border-emerald-400 bg-emerald-50/60 px-3.5 pr-20 font-mono text-base font-extrabold text-[#0D2118] tabular-nums transition-colors focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-bold text-emerald-800">
                {t.rateUnit}
              </span>
            </div>
          </div>

          {/* Date */}
          <div>
            <label
              htmlFor="settings-field-date"
              className="mb-1.5 block text-xs font-semibold text-[#334B3F]"
            >
              {t.fieldDate}
            </label>
            <div className="relative flex items-center">
              <input
                id="settings-field-date"
                type="text"
                inputMode="numeric"
                value={form.date}
                onChange={(e) => onUpdateField('date', e.target.value)}
                placeholder="22/12/2026"
                className={`${inputBaseClass} font-mono font-semibold tabular-nums pr-12`}
              />
              <label
                className="absolute right-1.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-emerald-700 transition-colors hover:bg-emerald-50"
                title={t.pickDateTitle}
              >
                <Calendar className="h-4 w-4" />
                <input
                  type="date"
                  value={isoDate}
                  onChange={(e) => {
                    const formatted = isoToDDMMYYYY(e.target.value);
                    if (formatted) onUpdateField('date', formatted);
                  }}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Shift */}
          <div>
            <label
              htmlFor="settings-field-shift"
              className="mb-1.5 block text-xs font-semibold text-[#334B3F]"
            >
              {t.fieldShift}
            </label>
            <input
              id="settings-field-shift"
              type="text"
              value={form.shift}
              onChange={(e) => onUpdateField('shift', e.target.value)}
              placeholder="7h00AM-16h00PM"
              className={inputBaseClass}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SHIFT_PRESETS.map((preset) => {
                const active = form.shift.trim() === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onUpdateField('shift', preset)}
                    className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'border-emerald-700 bg-emerald-700 text-white'
                        : 'border-[#CBD8D0] bg-[#F6FAF7] text-[#284034] hover:border-emerald-400 hover:bg-emerald-50'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Operators */}
          <div>
            <label
              htmlFor="settings-field-operators"
              className="mb-1.5 block text-xs font-semibold text-[#334B3F]"
            >
              {t.fieldOperators}
            </label>
            <input
              id="settings-field-operators"
              type="text"
              value={form.operators}
              onChange={(e) => onUpdateField('operators', e.target.value)}
              placeholder={t.operatorsPlaceholder}
              className={inputBaseClass}
            />
          </div>

          {/* Add Custom Fleet Account */}
          <div className="border-t border-[#E4ECE7] pt-4">
            <label
              htmlFor="settings-new-fleet"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334B3F]"
            >
              <Building2 className="h-4 w-4 text-emerald-700" />
              <span>{t.settingsFleetTitle}</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="settings-new-fleet"
                type="text"
                value={newFleetName}
                onChange={(e) => {
                  setNewFleetName(e.target.value);
                  if (fleetError) setFleetError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddFleet();
                  }
                }}
                placeholder={t.settingsFleetPlaceholder}
                className={inputBaseClass}
              />
              <button
                type="button"
                onClick={handleAddFleet}
                disabled={!newFleetName.trim()}
                className="inline-flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>{t.settingsFleetAddBtn}</span>
              </button>
            </div>
            {fleetError && (
              <p className="mt-1.5 text-xs font-medium text-red-600">{fleetError}</p>
            )}
            <p className="mt-1.5 text-xs text-[#4B6357]">{t.settingsFleetCustomHint}</p>

            {customFleetAccounts.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {customFleetAccounts.map((name) => {
                  const isEditing = editingFleetName === name;
                  return (
                    <div
                      key={name}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#DCE5DF] bg-[#F7FAF8] px-3 py-2"
                    >
                      {isEditing ? (
                        <>
                          <input
                            type="text"
                            autoFocus
                            value={editingFleetDraft}
                            onChange={(e) => {
                              setEditingFleetDraft(e.target.value);
                              if (fleetError) setFleetError(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleSaveFleetRename();
                              } else if (e.key === 'Escape') {
                                setEditingFleetName(null);
                                setEditingFleetDraft('');
                              }
                            }}
                            className="min-h-[38px] flex-1 rounded-lg border border-emerald-500 bg-white px-2.5 text-sm font-semibold text-[#0D2118] focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleSaveFleetRename}
                            aria-label={t.settingsDoneBtn}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white transition-colors hover:bg-emerald-800"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingFleetName(null);
                              setEditingFleetDraft('');
                            }}
                            aria-label={t.closeAria}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#4B6357] transition-colors hover:bg-[#E4ECE7]"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="truncate text-sm font-semibold text-[#0D2118]">
                            {name}
                          </span>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingFleetName(name);
                                setEditingFleetDraft(name);
                                setFleetError(null);
                              }}
                              aria-label={`${t.editFleetBtn}: ${name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-emerald-800 transition-colors hover:bg-emerald-100"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveCustomFleetAccount(name)}
                              aria-label={t.settingsRemoveCustomAria(name)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#E4ECE7] bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white transition-colors hover:bg-emerald-800 active:scale-[0.99]"
          >
            {t.settingsDoneBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
