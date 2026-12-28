import React, { useEffect, useState } from 'react';
import { Building2, Check, List, Pencil, Plus, Trash2, X } from './Icons';
import { Translations } from '../lib/i18n';
import {
  FleetAccountName,
  FleetEntry,
  formatRwf,
  makeId,
  parseNumericInput,
} from '../lib/shiftReport';

interface FleetAssignModalProps {
  t: Translations;
  isOpen: boolean;
  detectedAmount: number;
  fleetAccounts: string[];
  initialEntries: FleetEntry[];
  onClose: () => void;
  onConfirm: (entries: FleetEntry[]) => void;
}

export function FleetAssignModal({
  t,
  isOpen,
  detectedAmount,
  fleetAccounts,
  initialEntries,
  onClose,
  onConfirm,
}: FleetAssignModalProps) {
  const [mode, setMode] = useState<'single' | 'split'>('single');
  const [selectedSingle, setSelectedSingle] = useState<FleetAccountName>(
    fleetAccounts[0] ?? 'Ecofleet'
  );
  const [splitRows, setSplitRows] = useState<FleetEntry[]>([]);
  const [typingRowIds, setTypingRowIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isOpen) return;
    setTypingRowIds({});
    if (initialEntries.length > 1) {
      setMode('split');
      setSplitRows(initialEntries);
    } else if (detectedAmount <= 0) {
      setMode('split');
      if (initialEntries.length === 1) {
        setSplitRows(initialEntries);
      } else {
        const firstAccount = fleetAccounts[0] ?? 'Ecofleet';
        const secondAccount = fleetAccounts[1] ?? firstAccount;
        setSplitRows([
          { id: makeId(), account: firstAccount, amount: '' },
          { id: makeId(), account: secondAccount, amount: '' },
        ]);
      }
    } else if (initialEntries.length === 1) {
      setMode('single');
      setSelectedSingle(initialEntries[0].account);
      setSplitRows([
        {
          id: makeId(),
          account: initialEntries[0].account,
          amount: initialEntries[0].amount || String(Math.round(detectedAmount)),
        },
      ]);
    } else {
      const defaultAccount = fleetAccounts[0] ?? 'Ecofleet';
      setMode('single');
      setSelectedSingle(defaultAccount);
      setSplitRows([
        {
          id: makeId(),
          account: defaultAccount,
          amount: String(Math.round(detectedAmount)),
        },
      ]);
    }
  }, [isOpen, detectedAmount, initialEntries, fleetAccounts]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasTargetTotal = detectedAmount > 0;
  const assignedTotal = splitRows.reduce(
    (sum, row) => sum + Math.round(parseNumericInput(row.amount)),
    0
  );
  const remaining = hasTargetTotal ? Math.round(detectedAmount) - assignedTotal : 0;

  const handleAssignSingle = (account: FleetAccountName) => {
    setSelectedSingle(account);
    onConfirm([
      {
        id: makeId(),
        account,
        amount: String(Math.round(detectedAmount)),
      },
    ]);
  };

  const handleSwitchToSplit = () => {
    setMode('split');
    setSplitRows((prev) => {
      if (prev.length >= 2) return prev;
      const usedAccounts = new Set(prev.map((r) => r.account));
      const nextAccount =
        fleetAccounts.find((a) => !usedAccounts.has(a)) ?? fleetAccounts[0] ?? 'Ecofleet';
      const firstRow = prev[0] ?? {
        id: makeId(),
        account: fleetAccounts[0] ?? 'Ecofleet',
        amount: hasTargetTotal ? String(Math.round(detectedAmount)) : '',
      };
      return [
        firstRow,
        {
          id: makeId(),
          account: nextAccount,
          amount: '',
        },
      ];
    });
  };

  const handleAddSplitRow = () => {
    const usedAccounts = new Set(splitRows.map((r) => r.account));
    const nextAccount =
      fleetAccounts.find((a) => !usedAccounts.has(a)) ?? fleetAccounts[0] ?? 'Ecofleet';
    setSplitRows((prev) => [
      ...prev,
      {
        id: makeId(),
        account: nextAccount,
        amount: hasTargetTotal && remaining > 0 ? String(remaining) : '',
      },
    ]);
  };

  const handleUpdateSplitRow = (
    id: string,
    patch: Partial<Pick<FleetEntry, 'account' | 'amount'>>
  ) => {
    setSplitRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const handleRemoveSplitRow = (id: string) => {
    setSplitRows((prev) => prev.filter((row) => row.id !== id));
  };

  const handleFillRemaining = (id: string) => {
    const currentRow = splitRows.find((r) => r.id === id);
    const currentAmount = currentRow ? Math.round(parseNumericInput(currentRow.amount)) : 0;
    const target = Math.max(0, currentAmount + remaining);
    handleUpdateSplitRow(id, { amount: String(target) });
  };

  const handleToggleTypingRow = (id: string) => {
    setTypingRowIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleConfirmSplit = () => {
    const validRows = splitRows
      .map((r) => ({ ...r, account: r.account.trim() }))
      .filter((r) => r.account.length > 0 && Math.round(parseNumericInput(r.amount)) > 0);
    onConfirm(validRows);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#061810]/60 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fleet-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-enter flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-emerald-100 bg-emerald-50/70 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-emerald-800">
              <Building2 className="h-5 w-5 shrink-0" />
              <h2
                id="fleet-modal-title"
                className="text-base font-bold tracking-tight text-[#0D2118]"
              >
                {hasTargetTotal ? t.fleetModalTitle : t.editFleetBtn}
              </h2>
            </div>
            <p className="mt-1 text-sm text-emerald-900/80">
              {hasTargetTotal ? (
                <>
                  {t.fleetModalSubtitle}{' '}
                  <span className="font-mono font-bold text-emerald-800 tabular-nums">
                    {formatRwf(detectedAmount)} Frw
                  </span>
                </>
              ) : (
                t.fleetHint
              )}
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

        {/* Mode Switch (shown when AI detected a total) */}
        {hasTargetTotal && (
          <div className="px-5 pt-4">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#EDF3EF] p-1">
              <button
                type="button"
                onClick={() => setMode('single')}
                className={`min-h-[40px] rounded-lg px-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'single'
                    ? 'bg-white text-[#0D2118] shadow-xs'
                    : 'text-[#3A5246] hover:text-[#0D2118]'
                }`}
              >
                {t.modeSingle}
              </button>
              <button
                type="button"
                onClick={handleSwitchToSplit}
                className={`min-h-[40px] rounded-lg px-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'split'
                    ? 'bg-white text-[#0D2118] shadow-xs'
                    : 'text-[#3A5246] hover:text-[#0D2118]'
                }`}
              >
                {t.modeSplit}
              </button>
            </div>
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {mode === 'single' && hasTargetTotal ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {fleetAccounts.map((account) => {
                const isSelected = selectedSingle === account;
                return (
                  <button
                    key={account}
                    type="button"
                    onClick={() => handleAssignSingle(account)}
                    className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold transition-all active:scale-[0.98] ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                        : 'border-[#DCE5DF] bg-white text-[#0D2118] hover:border-emerald-400 hover:bg-emerald-50/40'
                    }`}
                  >
                    <span className="truncate">{account}</span>
                    <Check
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-emerald-700' : 'text-transparent'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {/* Summary Bar */}
              {hasTargetTotal ? (
                <div
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm ${
                    remaining === 0
                      ? 'bg-emerald-50 text-emerald-900'
                      : remaining > 0
                        ? 'bg-amber-50 text-amber-950'
                        : 'bg-red-50 text-red-900'
                  }`}
                >
                  <div>
                    <div className="text-xs font-medium opacity-80">
                      {t.assignedLabel}{' '}
                      <span className="font-mono tabular-nums">
                        {formatRwf(assignedTotal)} Frw
                      </span>
                    </div>
                    <div className="font-semibold">
                      {remaining === 0
                        ? t.splitBalanced
                        : remaining > 0
                          ? t.splitRemaining(formatRwf(remaining))
                          : t.splitExceeded(formatRwf(Math.abs(remaining)))}
                    </div>
                  </div>
                  <div className="font-mono text-base font-bold tabular-nums">
                    {formatRwf(detectedAmount)}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
                  <span className="font-medium">{t.totalFleetLabel}</span>
                  <span className="font-mono text-base font-bold tabular-nums">
                    {formatRwf(assignedTotal)} Frw
                  </span>
                </div>
              )}

              {splitRows.map((row) => {
                const isCustomInput =
                  Boolean(typingRowIds[row.id]) || !fleetAccounts.includes(row.account);
                return (
                <div
                  key={row.id}
                  className="rounded-xl border border-[#DCE5DF] bg-[#F9FBFA] p-3"
                >
                  <div className="flex items-center gap-2">
                    {isCustomInput ? (
                      <input
                        type="text"
                        autoFocus={Boolean(typingRowIds[row.id])}
                        aria-label={t.fleetAccountAria}
                        value={row.account}
                        onChange={(e) =>
                          handleUpdateSplitRow(row.id, {
                            account: e.target.value,
                          })
                        }
                        placeholder={t.settingsFleetPlaceholder}
                        className="min-h-[44px] flex-1 rounded-lg border border-emerald-500 bg-white px-3 text-sm font-semibold text-[#0D2118] placeholder:text-[#7A9185] focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                      />
                    ) : (
                      <select
                        aria-label={t.fleetAccountAria}
                        value={row.account}
                        onChange={(e) =>
                          handleUpdateSplitRow(row.id, {
                            account: e.target.value as FleetAccountName,
                          })
                        }
                        className="min-h-[44px] flex-1 rounded-lg border border-[#CFDAD3] bg-white px-3 text-sm font-semibold text-[#0D2118] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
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
                        if (isCustomInput && !fleetAccounts.includes(row.account)) {
                          handleUpdateSplitRow(row.id, {
                            account: fleetAccounts[0] ?? 'Ecofleet',
                          });
                        }
                        handleToggleTypingRow(row.id);
                      }}
                      aria-label={isCustomInput ? t.fleetAccountAria : t.editFleetBtn}
                      title={isCustomInput ? t.fleetAccountAria : t.settingsFleetPlaceholder}
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        isCustomInput
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : 'border-[#CFDAD3] bg-white text-[#334B3F] hover:border-emerald-400 hover:bg-emerald-50'
                      }`}
                    >
                      {isCustomInput ? (
                        <List className="h-4 w-4" />
                      ) : (
                        <Pencil className="h-4 w-4" />
                      )}
                    </button>
                    {splitRows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSplitRow(row.id)}
                        aria-label={t.deleteAccountAria}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={row.amount}
                        onChange={(e) =>
                          handleUpdateSplitRow(row.id, { amount: e.target.value })
                        }
                        placeholder="0"
                        className="min-h-[44px] w-full rounded-lg border border-[#CFDAD3] bg-white px-3 pr-12 font-mono text-sm font-semibold text-[#0D2118] tabular-nums focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                      />
                      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-[#4B6357]">
                        Frw
                      </span>
                    </div>
                    {hasTargetTotal && remaining > 0 && (
                      <button
                        type="button"
                        onClick={() => handleFillRemaining(row.id)}
                        className="min-h-[44px] shrink-0 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap"
                      >
                        +{formatRwf(remaining)}
                      </button>
                    )}
                  </div>
                </div>
                );
              })}

              <button
                type="button"
                onClick={handleAddSplitRow}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/40 px-4 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-50"
              >
                <Plus className="h-4 w-4" />
                {t.addAnotherFleet}
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[#E4ECE7] bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl px-4 text-sm font-semibold text-[#3A5246] transition-colors hover:bg-[#EDF3EF] whitespace-nowrap"
          >
            {hasTargetTotal ? t.assignLater : t.closeAria}
          </button>
          {mode === 'split' || !hasTargetTotal ? (
            <button
              type="button"
              onClick={handleConfirmSplit}
              className="min-h-[44px] rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap"
            >
              {t.confirmAmount(formatRwf(assignedTotal))}
            </button>
          ) : (
            <span className="text-xs text-[#4B6357]">{t.tapToAssign}</span>
          )}
        </div>
      </div>
    </div>
  );
}
