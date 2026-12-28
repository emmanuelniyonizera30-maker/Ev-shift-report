import React, { useState } from 'react';
import { Building2, List, Pencil, Plus, Trash2 } from './Icons';
import { Translations } from '../lib/i18n';
import {
  CalculatedReport,
  FleetAccountName,
  ShiftFormState,
  formatKwh,
  formatRwf,
} from '../lib/shiftReport';

interface ShiftEntryFormProps {
  t: Translations;
  form: ShiftFormState;
  calc: CalculatedReport;
  fleetAccounts: string[];
  derivedKwhNote: string | null;
  onUpdateField: <K extends keyof ShiftFormState>(field: K, value: ShiftFormState[K]) => void;
  onAddFleetEntry: () => void;
  onUpdateFleetEntry: (id: string, patch: { account?: FleetAccountName; amount?: string }) => void;
  onRemoveFleetEntry: (id: string) => void;
}

const inputBaseClass =
  'min-h-[46px] w-full rounded-xl border border-[#CBD8D0] bg-white px-3.5 text-sm font-medium text-[#0D2118] placeholder:text-[#7A9185] transition-colors focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none';

const numericInputClass = `${inputBaseClass} font-mono font-semibold tabular-nums pr-14`;

export function ShiftEntryForm({
  t,
  form,
  calc,
  fleetAccounts,
  derivedKwhNote,
  onUpdateField,
  onAddFleetEntry,
  onUpdateFleetEntry,
  onRemoveFleetEntry,
}: ShiftEntryFormProps) {
  const [typingRowIds, setTypingRowIds] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      {/* 1. Meter / kWh Readings */}
      <section className="rounded-2xl border border-[#DCE5DF] bg-white p-4 sm:p-5">
        <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0D2118]">{t.sectionKwh}</h3>
          <span className="font-mono text-xs font-semibold text-[#4B6357] tabular-nums">
            {t.ratePrefix}: {formatRwf(calc.kwhRate)} {t.rateUnit}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="field-start-kwh"
              className="mb-1.5 block text-xs font-semibold text-[#334B3F]"
            >
              {t.fieldStartKwh}
            </label>
            <div className="relative">
              <input
                id="field-start-kwh"
                type="text"
                inputMode="decimal"
                value={form.startKwh}
                onChange={(e) => onUpdateField('startKwh', e.target.value)}
                placeholder="0"
                className={numericInputClass}
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-[#4B6357]">
                kWh
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="field-end-kwh"
              className="mb-1.5 block text-xs font-semibold text-[#334B3F]"
            >
              {t.fieldEndKwh}
            </label>
            <div className="relative">
              <input
                id="field-end-kwh"
                type="text"
                inputMode="decimal"
                value={form.endKwh}
                onChange={(e) => onUpdateField('endKwh', e.target.value)}
                placeholder="0"
                className={numericInputClass}
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-[#4B6357]">
                kWh
              </span>
            </div>
          </div>
        </div>

        {derivedKwhNote && (
          <p className="mt-2.5 text-xs font-medium text-emerald-800">
            {derivedKwhNote}
          </p>
        )}

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EEE9] pt-3 text-sm">
          <span className="font-medium text-[#334B3F]">
            {t.kwhUsedLabel}:{' '}
            <strong className="font-mono text-[#0D2118] tabular-nums">
              {formatKwh(calc.kwhUsed)} kWh
            </strong>
          </span>
          <span className="font-semibold text-emerald-800">
            {t.expectedSalesLabel}:{' '}
            <strong className="font-mono tabular-nums">
              {formatRwf(calc.expectedRwf)} Frw
            </strong>
          </span>
        </div>
      </section>

      {/* 3. MoMo Account */}
      <section className="rounded-2xl border border-[#DCE5DF] bg-white p-4 sm:p-5">
        <h3 className="mb-3.5 text-sm font-bold text-[#0D2118]">{t.sectionMoMo}</h3>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="field-start-momo"
              className="mb-1.5 block text-xs font-semibold text-[#334B3F]"
            >
              {t.fieldStartMoMo}
            </label>
            <div className="relative">
              <input
                id="field-start-momo"
                type="text"
                inputMode="numeric"
                value={form.startMoMo}
                onChange={(e) => onUpdateField('startMoMo', e.target.value)}
                placeholder="0"
                className={numericInputClass}
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-[#4B6357]">
                Frw
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="field-end-momo"
              className="mb-1.5 block text-xs font-semibold text-[#334B3F]"
            >
              {t.fieldEndMoMo}
            </label>
            <div className="relative">
              <input
                id="field-end-momo"
                type="text"
                inputMode="numeric"
                value={form.endMoMo}
                onChange={(e) => onUpdateField('endMoMo', e.target.value)}
                placeholder="0"
                className={numericInputClass}
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-[#4B6357]">
                Frw
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3.5 flex items-center justify-between border-t border-[#E6EEE9] pt-3 text-sm">
          <span className="font-medium text-[#334B3F]">{t.momoReceivedLabel}</span>
          <span
            className={`font-mono font-bold tabular-nums ${
              calc.momoReceived < 0 ? 'text-red-700' : 'text-emerald-800'
            }`}
          >
            {formatRwf(calc.momoReceived)} Frw
          </span>
        </div>
      </section>

      {/* 4. Fleet Accounts */}
      <section className="rounded-2xl border border-[#DCE5DF] bg-white p-4 sm:p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#0D2118]">{t.sectionFleet}</h3>
            <p className="text-xs text-[#4B6357]">{t.fleetHint}</p>
          </div>
          <button
            type="button"
            onClick={onAddFleetEntry}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 active:scale-[0.98] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            {t.addFleetBtn}
          </button>
        </div>

        {form.fleetEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#CFDAD3] bg-[#F8FBF9] px-4 py-5 text-center">
            <Building2 className="mb-1.5 h-5 w-5 text-[#647C70]" />
            <p className="text-xs font-medium text-[#4B6357]">{t.fleetEmpty}</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {form.fleetEntries.map((entry) => {
              const isCustomInput =
                Boolean(typingRowIds[entry.id]) || !fleetAccounts.includes(entry.account);
              return (
              <div
                key={entry.id}
                className="flex flex-col gap-2 rounded-xl border border-[#E0E8E3] bg-[#F8FBF9] p-2.5 sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-2">
                  {isCustomInput ? (
                    <input
                      type="text"
                      autoFocus={Boolean(typingRowIds[entry.id])}
                      aria-label={t.fleetAccountAria}
                      value={entry.account}
                      onChange={(e) =>
                        onUpdateFleetEntry(entry.id, {
                          account: e.target.value,
                        })
                      }
                      placeholder={t.settingsFleetPlaceholder}
                      className="min-h-[44px] flex-1 rounded-xl border border-emerald-500 bg-white px-3 text-sm font-semibold text-[#0D2118] placeholder:text-[#7A9185] focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                    />
                  ) : (
                    <select
                      aria-label={t.fleetAccountAria}
                      value={entry.account}
                      onChange={(e) =>
                        onUpdateFleetEntry(entry.id, {
                          account: e.target.value as FleetAccountName,
                        })
                      }
                      className="min-h-[44px] flex-1 rounded-xl border border-[#CBD8D0] bg-white px-3 text-sm font-semibold text-[#0D2118] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                    >
                      {fleetAccounts.map((acct) => (
                        <option key={acct} value={acct}>
                          {acct}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (isCustomInput && !fleetAccounts.includes(entry.account)) {
                        onUpdateFleetEntry(entry.id, {
                          account: fleetAccounts[0] ?? 'Ecofleet',
                        });
                      }
                      setTypingRowIds((prev) => ({
                        ...prev,
                        [entry.id]: !prev[entry.id],
                      }));
                    }}
                    aria-label={isCustomInput ? t.fleetAccountAria : t.editFleetBtn}
                    title={isCustomInput ? t.fleetAccountAria : t.settingsFleetPlaceholder}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                      isCustomInput
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'border-[#CBD8D0] bg-white text-[#334B3F] hover:border-emerald-400 hover:bg-emerald-50'
                    }`}
                  >
                    {isCustomInput ? (
                      <List className="h-4 w-4" />
                    ) : (
                      <Pencil className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <div className="flex items-center gap-2 sm:w-[210px]">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label={t.fleetAmountAria(entry.account)}
                      value={entry.amount}
                      onChange={(e) =>
                        onUpdateFleetEntry(entry.id, { amount: e.target.value })
                      }
                      placeholder="0"
                      className="min-h-[44px] w-full rounded-xl border border-[#CBD8D0] bg-white px-3 pr-11 font-mono text-sm font-semibold text-[#0D2118] tabular-nums focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-[#4B6357]">
                      Frw
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveFleetEntry(entry.id)}
                    aria-label={t.removeFleetAria(entry.account)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-transparent text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              );
            })}

            <div className="flex items-center justify-between border-t border-[#E6EEE9] pt-2.5 text-sm">
              <span className="font-medium text-[#334B3F]">{t.totalFleetLabel}</span>
              <span className="font-mono font-bold text-emerald-800 tabular-nums">
                {formatRwf(calc.totalFleet)} Frw
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 5. Cars on Charge */}
      <section className="rounded-2xl border border-[#DCE5DF] bg-white p-4 sm:p-5">
        <h3 className="mb-3.5 text-sm font-bold text-[#0D2118]">{t.sectionCars}</h3>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="field-cars-found"
              className="mb-1.5 block text-xs font-semibold text-[#334B3F]"
            >
              {t.fieldCarsFound}
            </label>
            <div className="relative">
              <input
                id="field-cars-found"
                type="text"
                inputMode="numeric"
                value={form.carsFound}
                onChange={(e) => onUpdateField('carsFound', e.target.value)}
                placeholder="0"
                className={numericInputClass}
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-[#4B6357]">
                Frw
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="field-cars-left"
              className="mb-1.5 block text-xs font-semibold text-[#334B3F]"
            >
              {t.fieldCarsLeft}
            </label>
            <div className="relative">
              <input
                id="field-cars-left"
                type="text"
                inputMode="numeric"
                value={form.carsLeft}
                onChange={(e) => onUpdateField('carsLeft', e.target.value)}
                placeholder="0"
                className={numericInputClass}
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-[#4B6357]">
                Frw
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
