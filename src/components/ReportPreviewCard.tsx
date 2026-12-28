import React, { useState } from 'react';
import { Check, Copy, MessageCircle, Pencil, TrendingDown, TrendingUp } from './Icons';
import { Translations } from '../lib/i18n';
import {
  CalculatedReport,
  ShiftFormState,
  formatPercent,
  formatRwf,
  formatWhatsAppReport,
} from '../lib/shiftReport';

interface ReportPreviewCardProps {
  t: Translations;
  form: ShiftFormState;
  calc: CalculatedReport;
  onOpenFleetPrompt: () => void;
}

export function ReportPreviewCard({
  t,
  form,
  calc,
  onOpenFleetPrompt,
}: ReportPreviewCardProps) {
  const [copied, setCopied] = useState(false);

  const reportText = formatWhatsAppReport(form, calc, t);
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(reportText)}`;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(reportText);
      } else {
        throw new Error('Fallback copy required');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = reportText;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="space-y-4">
      {/* Live Reconciliation Summary */}
      <section className="rounded-2xl border border-[#DCE5DF] bg-white p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-3 pb-4">
          <div>
            <p className="text-xs font-medium text-[#4B6357]">{t.summaryExpected}</p>
            <p className="mt-1 font-mono text-lg font-bold text-[#0D2118] tabular-nums sm:text-xl">
              {formatRwf(calc.expectedRwf)}
              <span className="ml-1 text-xs font-semibold text-[#4B6357]">Frw</span>
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#4B6357]">{t.summaryTotal}</p>
            <p className="mt-1 font-mono text-lg font-bold text-[#0D2118] tabular-nums sm:text-xl">
              {formatRwf(calc.totalAccountedFor)}
              <span className="ml-1 text-xs font-semibold text-[#4B6357]">Frw</span>
            </p>
          </div>
        </div>

        {/* High-contrast Outcome Banner */}
        <div
          className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 ${
            calc.isLoss
              ? 'border border-red-200 bg-red-50 text-red-900'
              : 'border border-emerald-200 bg-emerald-50 text-emerald-950'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {calc.isLoss ? (
              <TrendingDown className="h-5 w-5 shrink-0 text-red-600" />
            ) : (
              <TrendingUp className="h-5 w-5 shrink-0 text-emerald-700" />
            )}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide opacity-80">
                {t.differenceLabel}: {formatRwf(calc.difference)} Frw
              </p>
              <p className="text-sm font-extrabold">
                {calc.isLoss ? t.lossLabel : t.profitLabel}
              </p>
            </div>
          </div>
          <p
            className={`font-mono text-lg font-extrabold tabular-nums sm:text-xl ${
              calc.isLoss ? 'text-red-700' : 'text-emerald-800'
            }`}
          >
            {formatRwf(calc.isLoss ? Math.abs(calc.difference) : calc.difference)}{' '}
            <span className="text-xs font-bold">Frw</span>
          </p>
        </div>

        {/* Difference Percentage Calculation */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-[#E4ECE7] bg-[#F6FAF7] px-3.5 py-2.5 text-xs">
          <div className="min-w-0">
            <span className="font-semibold text-[#334B3F]">
              {t.diffPercentLabel}
            </span>
            <p className="mt-0.5 font-mono text-[11px] text-[#4B6357] tabular-nums">
              {calc.expectedRwf > 0
                ? `(${formatRwf(calc.difference)} ÷ ${formatRwf(calc.expectedRwf)}) × 100`
                : t.diffPercentFormulaHint}
            </p>
          </div>
          <span
            className={`font-mono text-sm font-extrabold tabular-nums sm:text-base ${
              calc.isLoss ? 'text-red-700' : 'text-emerald-800'
            }`}
          >
            {formatPercent(calc.diffPercent)}%
          </span>
        </div>

        {/* Quick Breakdown */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs text-[#4B6357]">
          <span>
            {t.breakdownMoMo}:{' '}
            <strong className="font-mono text-[#0D2118] tabular-nums">
              {formatRwf(calc.momoReceived)}
            </strong>
          </span>
          <button
            type="button"
            onClick={onOpenFleetPrompt}
            className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100"
          >
            <span>
              {t.breakdownFleet}:{' '}
              <strong className="font-mono text-[#0D2118] tabular-nums">
                {formatRwf(calc.totalFleet)}
              </strong>
            </span>
            <Pencil className="h-3 w-3 shrink-0 text-emerald-700" />
          </button>
          <span>
            {t.breakdownLeftMinusFound}:{' '}
            <strong className="font-mono text-[#0D2118] tabular-nums">
              {formatRwf(calc.carsLeft - calc.carsFound)}
            </strong>
          </span>
        </div>
      </section>

      {/* Live WhatsApp Report Preview */}
      <section className="rounded-2xl border border-[#DCE5DF] bg-white p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#0D2118]">
              {t.reportCardTitle}
            </h2>
            <p className="text-xs text-[#4B6357]">{t.reportCardSubtitle}</p>
          </div>
        </div>

        <pre className="overflow-x-auto rounded-xl border border-[#DCE5DF] bg-[#F5F9F6] p-4 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-[#0D2118] tabular-nums">
          {reportText}
        </pre>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleCopy}
            className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white shadow-xs transition-all active:scale-[0.99] whitespace-nowrap sm:text-base ${
              copied
                ? 'bg-emerald-600 hover:bg-emerald-600'
                : 'bg-emerald-700 hover:bg-emerald-800'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-5 w-5 shrink-0" />
                <span>{t.copiedBtn}</span>
              </>
            ) : (
              <>
                <Copy className="h-5 w-5 shrink-0" />
                <span>{t.copyBtn}</span>
              </>
            )}
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#1FAF54] px-4 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#199647] active:scale-[0.99] whitespace-nowrap sm:text-base"
          >
            <MessageCircle className="h-5 w-5 shrink-0" />
            <span>{t.shareWhatsAppBtn}</span>
          </a>
        </div>
      </section>
    </div>
  );
}
