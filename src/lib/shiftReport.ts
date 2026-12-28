import { TRANSLATIONS, Translations } from './i18n';

export const FLEET_ACCOUNTS = [
  'Ecofleet',
  'Ecofleet staff',
  'Greenride Africa',
  'Connex invoice',
  'KFHR, MOH & AHSU Staff',
  'Musoni',
  'NUMA TRANSPORT TRUCKS',
  'Royal',
  'Royal Staff',
  'Shingiro',
] as const;

export type FleetAccountName = string;

const CUSTOM_FLEET_STORAGE_KEY = 'ev_shift_custom_fleet_accounts';

export function loadCustomFleetAccounts(): string[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_FLEET_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function saveCustomFleetAccounts(accounts: string[]): void {
  try {
    window.localStorage.setItem(CUSTOM_FLEET_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage access errors
  }
}

export const SHIFT_PRESETS = [
  '7h00AM-16h00PM',
  '16h00PM-23h00PM',
  '23h00PM-7h00AM',
] as const;

export function normalizeShiftPreset(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim();
  if (!cleaned) return null;
  const lower = cleaned.toLowerCase().replace(/\s+/g, '');

  if (
    lower.includes('23') &&
    (lower.includes('7') || lower.includes('07'))
  ) {
    return '23h00PM-7h00AM';
  }
  if (
    (lower.includes('16') || lower.includes('15')) &&
    lower.includes('23')
  ) {
    return '16h00PM-23h00PM';
  }
  if (
    (lower.includes('7') || lower.includes('07')) &&
    (lower.includes('16') || lower.includes('15') || lower.includes('4pm'))
  ) {
    return '7h00AM-16h00PM';
  }
  return cleaned;
}

export interface FleetEntry {
  id: string;
  account: FleetAccountName;
  amount: string;
}

export interface ShiftFormState {
  date: string;
  shift: string;
  operators: string;
  startKwh: string;
  endKwh: string;
  startMoMo: string;
  endMoMo: string;
  carsFound: string;
  carsLeft: string;
  fleetEntries: FleetEntry[];
}

export interface ExtractedShiftData {
  date: string | null;
  shift: string | null;
  operators: string | null;
  startKwh: number | null;
  endKwh: number | null;
  kwhUsed: number | null;
  expectedRwf: number | null;
  detectedRate: number | null;
  startMoMo: number | null;
  endMoMo: number | null;
  receivedMoMo: number | null;
  carsFound: number | null;
  carsLeft: number | null;
  fleetAmount: number | null;
  confidenceNote: string | null;
}

export interface CalculatedReport {
  kwhRate: number;
  startKwh: number;
  endKwh: number;
  kwhUsed: number;
  expectedRwf: number;
  startMoMo: number;
  endMoMo: number;
  momoReceived: number;
  activeFleetEntries: Array<{ account: FleetAccountName; amount: number }>;
  totalFleet: number;
  carsFound: number;
  carsLeft: number;
  totalAccountedFor: number;
  difference: number;
  diffPercent: number;
  isLoss: boolean;
}

export function getTodayDDMMYYYY(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function createInitialFormState(): ShiftFormState {
  return {
    date: getTodayDDMMYYYY(),
    shift: '',
    operators: '',
    startKwh: '',
    endKwh: '',
    startMoMo: '',
    endMoMo: '',
    carsFound: '',
    carsLeft: '',
    fleetEntries: [],
  };
}

export function parseNumericInput(value: string): number {
  if (!value) return 0;
  const cleaned = value.replace(/[^0-9.-]/g, '');
  if (!cleaned || cleaned === '-' || cleaned === '.') return 0;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function roundTo2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatRwf(value: number): string {
  const rounded = Math.round(value);
  // Avoid displaying "-0"
  const safeValue = Object.is(rounded, -0) ? 0 : rounded;
  return safeValue.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function formatKwh(value: number): string {
  const rounded = roundTo2(value);
  const safeValue = Object.is(rounded, -0) ? 0 : rounded;
  return safeValue.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function formatPercent(value: number): string {
  const rounded = roundTo2(value);
  const safeValue = Object.is(rounded, -0) ? 0 : rounded;
  return safeValue.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function formatRawNumberForInput(value: number | null, allowDecimals = false): string {
  if (value === null || !Number.isFinite(value)) return '';
  if (allowDecimals) {
    const rounded = roundTo2(value);
    return String(rounded);
  }
  return String(Math.round(value));
}

export function calculateReport(form: ShiftFormState, rawRate: string): CalculatedReport {
  const parsedRate = parseNumericInput(rawRate);
  const kwhRate = parsedRate > 0 ? parsedRate : 0;

  const startKwh = parseNumericInput(form.startKwh);
  const endKwh = parseNumericInput(form.endKwh);
  const kwhUsed = roundTo2(Math.abs(startKwh - endKwh));
  const expectedRwf = Math.round(kwhUsed * kwhRate);

  const startMoMo = Math.round(parseNumericInput(form.startMoMo));
  const endMoMo = Math.round(parseNumericInput(form.endMoMo));
  const momoReceived = Math.abs(endMoMo - startMoMo);

  const activeFleetEntries = form.fleetEntries
    .map((entry) => ({
      account: entry.account,
      amount: Math.round(parseNumericInput(entry.amount)),
    }))
    .filter((entry) => entry.amount > 0);

  const totalFleet = activeFleetEntries.reduce((sum, entry) => sum + entry.amount, 0);

  const carsFound = Math.round(parseNumericInput(form.carsFound));
  const carsLeft = Math.round(parseNumericInput(form.carsLeft));

  const totalAccountedFor = momoReceived + totalFleet + carsLeft - carsFound;
  const difference = totalAccountedFor - expectedRwf;
  const diffPercent =
    expectedRwf > 0 ? roundTo2((difference / expectedRwf) * 100) : 0;
  const isLoss = difference < 0;

  return {
    kwhRate,
    startKwh,
    endKwh,
    kwhUsed,
    expectedRwf,
    startMoMo,
    endMoMo,
    momoReceived,
    activeFleetEntries,
    totalFleet,
    carsFound,
    carsLeft,
    totalAccountedFor,
    difference,
    diffPercent,
    isLoss,
  };
}

export function formatWhatsAppReport(
  form: ShiftFormState,
  calc: CalculatedReport,
  t: Translations = TRANSLATIONS.rw
): string {
  const dateText = form.date.trim() || getTodayDDMMYYYY();
  const shiftText = form.shift.trim() || '—';
  const operatorsText = form.operators.trim() || '—';
  const r = t.report;

  const sections: string[] = [
    [
      `📅 ${r.date}: ${dateText}`,
      `⏰ ${r.shift}: ${shiftText}`,
      `👷‍♂️ ${r.operators}: ${operatorsText}`,
    ].join('\n'),
    [
      `⚡ ${r.startKwh}: ${formatKwh(calc.startKwh)} kWh`,
      `⚡ ${r.endKwh}: ${formatKwh(calc.endKwh)} kWh`,
      `📊 ${r.expectedRwf}: ${formatRwf(calc.expectedRwf)} Frw`,
    ].join('\n'),
    [
      `📱 ${r.startMoMo}: ${formatRwf(calc.startMoMo)} Frw`,
      `📱 ${r.endMoMo}: ${formatRwf(calc.endMoMo)} Frw`,
      `💰 ${r.momoReceived}: ${formatRwf(calc.momoReceived)} Frw`,
    ].join('\n'),
  ];

  if (calc.activeFleetEntries.length > 0) {
    sections.push(
      calc.activeFleetEntries
        .map((item) => `🏢 ${item.account}: ${formatRwf(item.amount)} Frw`)
        .join('\n')
    );
  }

  sections.push(
    [
      `🚗 ${r.carsFound}: ${formatRwf(calc.carsFound)} Frw`,
      `🚗 ${r.carsLeft}: ${formatRwf(calc.carsLeft)} Frw`,
    ].join('\n')
  );

  const addTerms = [
    formatRwf(calc.momoReceived),
    ...calc.activeFleetEntries.map((item) => formatRwf(item.amount)),
    formatRwf(calc.carsLeft),
  ];

  sections.push(
    `💵 ${r.totalAccounted}: ${addTerms.join(' + ')} − ${formatRwf(calc.carsFound)} = ${formatRwf(calc.totalAccountedFor)} Frw`
  );

  const outcomeLine = calc.isLoss
    ? `🔴 ${r.loss}: ${formatRwf(Math.abs(calc.difference))} Frw`
    : `🟢 ${r.profit}: ${formatRwf(calc.difference)} Frw`;

  sections.push(
    [
      `⚖️ ${r.difference}: ${formatRwf(calc.totalAccountedFor)} − ${formatRwf(calc.expectedRwf)} = ${formatRwf(calc.difference)} Frw`,
      outcomeLine,
    ].join('\n')
  );

  return sections.join('\n\n');
}

export function ddmmyyyyToIso(ddmmyyyy: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(ddmmyyyy.trim());
  if (!match) return '';
  const [, dd, mm, yyyy] = match;
  return `${yyyy}-${mm}-${dd}`;
}

export function isoToDDMMYYYY(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return '';
  const [, yyyy, mm, dd] = match;
  return `${dd}/${mm}/${yyyy}`;
}

/**
 * Resize and compress uploaded phone photos client-side before sending to the AI scanner
 * so large camera images upload reliably over mobile networks while keeping text crisp.
 */
export async function compressImageToBase64(
  file: File,
  maxDimension = 1280,
  quality = 0.72
): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => {
        // Fallback: return raw file if browser cannot decode (e.g. some HEIC screenshots)
        const base64 = dataUrl.replace(/^data:[^;]+;base64,/, '');
        resolve({
          base64,
          mimeType: file.type || 'image/jpeg',
          previewUrl: dataUrl,
        });
      };
      img.onload = () => {
        const { naturalWidth, naturalHeight } = img;
        let targetWidth = naturalWidth;
        let targetHeight = naturalHeight;

        if (naturalWidth > maxDimension || naturalHeight > maxDimension) {
          const ratio = Math.min(maxDimension / naturalWidth, maxDimension / naturalHeight);
          targetWidth = Math.round(naturalWidth * ratio);
          targetHeight = Math.round(naturalHeight * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          const base64 = dataUrl.replace(/^data:[^;]+;base64,/, '');
          resolve({
            base64,
            mimeType: file.type || 'image/jpeg',
            previewUrl: dataUrl,
          });
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const outMime = 'image/jpeg';
        const compressedUrl = canvas.toDataURL(outMime, quality);
        const base64 = compressedUrl.replace(/^data:image\/jpeg;base64,/, '');
        resolve({
          base64,
          mimeType: outMime,
          previewUrl: compressedUrl,
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
