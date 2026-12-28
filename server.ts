import 'dotenv/config';
import express, { Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import type { GoogleGenAI as GoogleGenAIType } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/heic',
  'image/heif',
]);

// ~10 MB decoded image limit (~13.5 MB base64)
const MAX_BASE64_LENGTH = 14 * 1024 * 1024;

interface ExtractedShiftData {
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

let cachedGenAIClient: GoogleGenAIType | null = null;
let cachedGenAIKey = '';

async function getGeminiClient(): Promise<GoogleGenAIType> {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? '';
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  if (!cachedGenAIClient || cachedGenAIKey !== apiKey) {
    const { GoogleGenAI } = await import('@google/genai');
    cachedGenAIClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedGenAIKey = apiKey;
  }
  return cachedGenAIClient;
}

function sanitizeNumber(value: unknown, takeAbsolute = false): number | null {
  if (value === null || value === undefined || value === '') return null;
  let parsed: number;
  if (typeof value === 'number') {
    parsed = value;
  } else if (typeof value === 'string') {
    // Normalize unicode minus signs and strip currency/separators
    const normalized = value.replace(/[−–—]/g, '-').trim();
    const isParenNegative = /^\(.*\)$/.test(normalized);
    const cleaned = normalized.replace(/[^0-9.-]/g, '');
    if (!cleaned || cleaned === '-' || cleaned === '.') return null;
    parsed = Number(cleaned);
    if (isParenNegative) parsed = -Math.abs(parsed);
  } else {
    return null;
  }

  if (!Number.isFinite(parsed)) return null;
  if (takeAbsolute) return Math.abs(parsed);
  return parsed >= 0 ? parsed : null;
}

function sanitizeString(value: unknown, maxLen = 120): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

function isRetryableError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number })?.status;
  return (
    status === 429 ||
    status === 500 ||
    status === 503 ||
    message.includes('429') ||
    message.includes('503') ||
    message.includes('UNAVAILABLE') ||
    message.includes('DEADLINE_EXCEEDED') ||
    message.includes('fetch failed')
  );
}

interface ImageInputPayload {
  base64: string;
  mimeType: string;
}

const MAX_IMAGES_PER_SCAN = 6;

async function analyzeWithRetry(
  images: ImageInputPayload[],
  defaultRate: number,
  languageName: string
) {
  const ai = await getGeminiClient();
  const noteLanguage = languageName || 'Kinyarwanda';
  const multiHint =
    images.length > 1
      ? `You are receiving ${images.length} screenshots from the SAME EV shift. Combine ALL visible data across every image into ONE unified report — never double-count duplicate lines that overlap between screenshots.`
      : 'Read EVERY single line from top to bottom of the image — do NOT skip rows near the bottom.';

  const systemInstruction = [
    'Ultra-fast, accurate OCR extractor for Rwanda EV charging station shift summary screenshots.',
    multiHint,
    'Return null only if a line truly does not appear in any image; if a value is 0, return 0.',
    'In RWF/Frw, commas are thousands separators ("5,558,324" -> 5558324). Keep decimals for kWh.',
    'If an amount has a +, -, −, or parentheses (e.g., "-15,000" or "+15,000" or "(15,000)"), return the POSITIVE magnitude (15000).',
    'Map labels carefully (check English AND Kinyarwanda, including wrapped multi-line labels):',
    '- "Balance at the start" / "Frw natangiranye MoMo" -> startMoMo',
    '- "Balance at the end" / "Frw nsozanyije kuri MoMo" -> endMoMo',
    '- "Received during the shift" / "Frw nacuruje" -> receivedMoMo',
    '- "Cars found on charge from the last shift" / "Cars found on charge" / "Found on charge" / "Imodoka nasanzeho zicometse" / "Nasanzeho" -> carsFound (positive RWF magnitude; sum distinct car amounts if multiple)',
    '- "Fleet accounts" / "Fleet" -> fleetAmount (sum distinct fleet amounts if multiple)',
    '- "Cars left on charge for the next shift" / "Cars left on charge" / "Cars left charging" / "Left on charge" / "Ongoing charge" / "Currently charging" / "Imodoka nsizeho zicometse" / "Imodoka zisigaye zicometse" / "Nsizeho" -> carsLeft (positive RWF magnitude; sum distinct car amounts if multiple)',
    '- "Expected at RWF .../kWh" / "Expected" -> expectedRwf (and detectedRate)',
    '- Meter start/end (Kwh natangiranye / Kwh nsozanyije) -> startKwh, endKwh (Note: kWh used = |startKwh − endKwh|, always larger minus smaller); total energy -> kwhUsed',
    '- Date (DD/MM/YYYY), shift window (match one of: "7h00AM-16h00PM", "16h00PM-23h00PM", "23h00PM-7h00AM"), operator name(s).',
    'Never confuse carsFound (from last shift) with carsLeft (for next shift).',
    `Write confidenceNote in brief, clear ${noteLanguage}.`,
  ].join('\n');

  const promptText =
    images.length > 1
      ? `Extract and merge ALL EV shift figures across all ${images.length} images (default rate: ${defaultRate} Frw/kWh). JSON only.`
      : `Extract ALL EV shift figures including Cars left on charge for the next shift (default rate: ${defaultRate} Frw/kWh). JSON only.`;

  const inputBlocks: Array<
    | { type: 'image'; mime_type: string; data: string }
    | { type: 'text'; text: string }
  > = [
    ...images.map((img) => ({
      type: 'image' as const,
      mime_type: img.mimeType,
      data: img.base64,
    })),
    {
      type: 'text',
      text: promptText,
    },
  ];

  const maxAttempts = 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal' },
        input: inputBlocks,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              date: {
                type: ['string', 'null'],
                description: 'Shift date formatted DD/MM/YYYY if visible, else null.',
              },
              shift: {
                type: ['string', 'null'],
                description: 'Shift hours matching "7h00AM-16h00PM", "16h00PM-23h00PM", or "23h00PM-7h00AM" if visible, else null.',
              },
              operators: {
                type: ['string', 'null'],
                description: 'Operator name(s) if visible, else null.',
              },
              startKwh: {
                type: ['number', 'null'],
                description: 'Starting meter kWh reading if visible, else null.',
              },
              endKwh: {
                type: ['number', 'null'],
                description: 'Ending meter kWh reading if visible, else null.',
              },
              kwhUsed: {
                type: ['number', 'null'],
                description: 'Total energy sold/used in kWh if explicitly shown, else null.',
              },
              expectedRwf: {
                type: ['number', 'null'],
                description: 'Expected amount in RWF (e.g., from "Expected at RWF 350/kWh"), else null.',
              },
              detectedRate: {
                type: ['number', 'null'],
                description: 'RWF per kWh rate printed in the image (e.g., 350), else null.',
              },
              startMoMo: {
                type: ['number', 'null'],
                description: 'MoMo balance at the start in RWF, else null.',
              },
              endMoMo: {
                type: ['number', 'null'],
                description: 'MoMo balance at the end in RWF, else null.',
              },
              receivedMoMo: {
                type: ['number', 'null'],
                description: 'MoMo received during the shift in RWF, else null.',
              },
              carsFound: {
                type: ['number', 'null'],
                description: 'Positive RWF amount for "Cars found on charge from the last shift" / "Imodoka nasanzeho zicometse" (even if shown with a minus sign). Return 0 if shown as 0; null only if absent.',
              },
              carsLeft: {
                type: ['number', 'null'],
                description: 'Positive RWF amount for "Cars left on charge for the next shift" / "Cars left on charge" / "Imodoka nsizeho zicometse" (even if shown with a + or - sign or split across lines). Sum if multiple items listed. Return 0 if shown as 0; null only if absent.',
              },
              fleetAmount: {
                type: ['number', 'null'],
                description: 'Positive RWF total for Fleet accounts, else null.',
              },
              confidenceNote: {
                type: ['string', 'null'],
                description: 'Short plain-language summary of what was read or any unclear lines.',
              },
            },
            required: [
              'date',
              'shift',
              'operators',
              'startKwh',
              'endKwh',
              'kwhUsed',
              'expectedRwf',
              'detectedRate',
              'startMoMo',
              'endMoMo',
              'receivedMoMo',
              'carsFound',
              'carsLeft',
              'fleetAmount',
              'confidenceNote',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error('EMPTY_MODEL_RESPONSE');
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const sanitized: ExtractedShiftData = {
        date: sanitizeString(parsed.date, 40),
        shift: sanitizeString(parsed.shift, 60),
        operators: sanitizeString(parsed.operators, 120),
        startKwh: sanitizeNumber(parsed.startKwh),
        endKwh: sanitizeNumber(parsed.endKwh),
        kwhUsed: sanitizeNumber(parsed.kwhUsed),
        expectedRwf: sanitizeNumber(parsed.expectedRwf, true),
        detectedRate: sanitizeNumber(parsed.detectedRate),
        startMoMo: sanitizeNumber(parsed.startMoMo, true),
        endMoMo: sanitizeNumber(parsed.endMoMo, true),
        receivedMoMo: sanitizeNumber(parsed.receivedMoMo, true),
        carsFound: sanitizeNumber(parsed.carsFound, true),
        carsLeft: sanitizeNumber(parsed.carsLeft, true),
        fleetAmount: sanitizeNumber(parsed.fleetAmount, true),
        confidenceNote: sanitizeString(parsed.confidenceNote, 240),
      };

      return sanitized;
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts && isRetryableError(error)) {
        const delayMs = 300 * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw error;
    }
  }

  throw lastError;
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '25mb' }));

app.post('/api/analyze-shift-image', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      images?: unknown;
      imageBase64?: unknown;
      mimeType?: unknown;
      kwhRate?: unknown;
      language?: unknown;
      languageName?: unknown;
    };

    const rawLangName = sanitizeString(body?.languageName, 40);
    const languageName = rawLangName
      ? rawLangName
      : body?.language === 'en'
        ? 'English'
        : body?.language === 'fr'
          ? 'French'
          : body?.language === 'sw'
            ? 'Swahili'
            : 'Kinyarwanda';

    const rawImages: Array<{ base64?: unknown; mimeType?: unknown }> = [];
    if (Array.isArray(body?.images) && body.images.length > 0) {
      for (const item of body.images.slice(0, MAX_IMAGES_PER_SCAN)) {
        if (item && typeof item === 'object') {
          rawImages.push(item as { base64?: unknown; mimeType?: unknown });
        }
      }
    } else if (typeof body?.imageBase64 === 'string' && body.imageBase64.trim()) {
      rawImages.push({
        base64: body.imageBase64,
        mimeType: body.mimeType,
      });
    }

    if (rawImages.length === 0) {
      res.status(400).json({
        errorCode: 'missingImage',
        error: 'No image data received.',
      });
      return;
    }

    const validatedImages: ImageInputPayload[] = [];
    for (const item of rawImages) {
      if (typeof item.base64 !== 'string' || !item.base64.trim()) {
        res.status(400).json({
          errorCode: 'missingImage',
          error: 'No image data received.',
        });
        return;
      }

      const mimeType =
        typeof item.mimeType === 'string' && ALLOWED_MIME_TYPES.has(item.mimeType.toLowerCase())
          ? item.mimeType.toLowerCase()
          : '';

      if (!mimeType) {
        res.status(400).json({
          errorCode: 'unsupportedFormat',
          error: 'Unsupported image format.',
        });
        return;
      }

      const stripped = item.base64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
      if (!stripped || stripped.length > MAX_BASE64_LENGTH) {
        res.status(413).json({
          errorCode: 'imageTooLarge',
          error: 'Image exceeds size limit.',
        });
        return;
      }

      if (!/^[A-Za-z0-9+/=\s]+$/.test(stripped)) {
        res.status(400).json({
          errorCode: 'invalidBase64',
          error: 'Invalid base64 image data.',
        });
        return;
      }

      validatedImages.push({
        base64: stripped.replace(/\s+/g, ''),
        mimeType,
      });
    }

    const kwhRate = sanitizeNumber(body.kwhRate) ?? 350;
    const extracted = await analyzeWithRetry(validatedImages, kwhRate, languageName);
    res.json({ data: extracted });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error('Shift image analysis error:', errMsg);

    if (errMsg === 'MISSING_GEMINI_API_KEY') {
      res.status(503).json({
        errorCode: 'missingApiKey',
        error: 'Cloud AI service is not configured yet.',
      });
      return;
    }

    if (errMsg.includes('API_KEY_INVALID') || errMsg.includes('PERMISSION_DENIED')) {
      res.status(502).json({
        errorCode: 'authFailed',
        error: 'Cloud AI authentication failed.',
      });
      return;
    }

    if (errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('429')) {
      res.status(429).json({
        errorCode: 'rateLimited',
        error: 'AI scanner is temporarily busy.',
      });
      return;
    }

    res.status(502).json({
      errorCode: 'genericScanFailed',
      error: 'Could not read image.',
    });
  }
});

app.post('/api/translate-ui', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      languageName?: unknown;
      templateStrings?: unknown;
    };

    const languageName = sanitizeString(body?.languageName, 40);
    if (!languageName) {
      res.status(400).json({ error: 'Language name is required.' });
      return;
    }

    if (
      !body?.templateStrings ||
      typeof body.templateStrings !== 'object' ||
      Array.isArray(body.templateStrings)
    ) {
      res.status(400).json({ error: 'Template strings object is required.' });
      return;
    }

    const entries = Object.entries(body.templateStrings as Record<string, unknown>)
      .filter((pair): pair is [string, string] => typeof pair[1] === 'string')
      .slice(0, 120);

    if (entries.length === 0) {
      res.status(400).json({ error: 'No translatable strings provided.' });
      return;
    }

    const sanitizedTemplate = Object.fromEntries(
      entries.map(([k, v]) => [k.slice(0, 50), v.slice(0, 240)])
    );

    const ai = await getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      generation_config: { thinking_level: 'minimal' },
      system_instruction: [
        `Translate this EV charging station shift report app UI JSON into natural, concise ${languageName}.`,
        'Return ONLY a valid JSON object keeping the exact same keys.',
        'Keep emojis (📸, ✍️, 📋), units (Frw, kWh, RWF, DD/MM/YYYY), and brand names (MoMo, WhatsApp, Fleet) intact.',
      ].join('\n'),
      input: JSON.stringify(sanitizedTemplate),
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new Error('EMPTY_MODEL_RESPONSE');
    }

    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const translated: Record<string, string> = {};
    for (const [key] of entries) {
      if (typeof parsed[key] === 'string' && parsed[key].trim()) {
        translated[key] = (parsed[key] as string).trim().slice(0, 240);
      }
    }

    if (Object.keys(translated).length < 10) {
      throw new Error('INCOMPLETE_TRANSLATION');
    }

    const shortLabel = languageName
      .replace(/[^A-Za-zÀ-ÿ]/g, '')
      .slice(0, 2)
      .toUpperCase() || 'LG';

    res.json({
      shortLabel,
      strings: translated,
    });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error('UI translation error:', errMsg);
    res.status(502).json({ error: 'Could not translate UI into this language.' });
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

interface CachedAsset {
  raw: Buffer;
  gz: Buffer;
  etag: string;
}

function makeCachedAsset(raw: Buffer): CachedAsset {
  const hash = crypto.createHash('sha1').update(raw).digest('base64url').slice(0, 16);
  const gz = raw.length > 512 ? zlib.gzipSync(raw, { level: 6 }) : raw;
  return { raw, gz, etag: `W/"${hash}"` };
}

function sendCachedAsset(
  req: Request,
  res: Response,
  entry: CachedAsset,
  contentType: string,
  cacheControl: string
) {
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('ETag', entry.etag);
  res.setHeader('Vary', 'Accept-Encoding');

  if (req.headers['if-none-match'] === entry.etag) {
    res.status(304).end();
    return;
  }

  const acceptEncoding = String(req.headers['accept-encoding'] ?? '');
  if (acceptEncoding.includes('gzip') && entry.gz.length < entry.raw.length) {
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Content-Length', String(entry.gz.length));
    res.end(entry.gz);
  } else {
    res.setHeader('Content-Length', String(entry.raw.length));
    res.end(entry.raw);
  }
}

const DEV_PRELOAD_MODULES = [
  '/@vite/client',
  '/@react-refresh',
  '/src/main.tsx',
  '/src/App.tsx',
  '/src/index.css',
  '/src/components/Icons.tsx',
  '/src/components/ImageScannerPanel.tsx',
  '/src/components/ReportPreviewCard.tsx',
  '/src/components/OfflineIndicator.tsx',
  '/src/lib/i18n.ts',
  '/src/lib/shiftReport.ts',
];

function readViteStartupDepUrls(depsDir: string): string[] {
  const metaPath = path.join(depsDir, '_metadata.json');
  if (!fs.existsSync(metaPath)) return [];
  try {
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as {
      browserHash?: string;
      optimized?: Record<string, { file?: string }>;
      chunks?: Record<string, { file?: string }>;
    };
    const v = meta.browserHash ? `?v=${meta.browserHash}` : '';
    const urls: string[] = [];
    for (const key of ['react-dom/client', 'react', 'react/jsx-dev-runtime']) {
      const file = meta.optimized?.[key]?.file;
      if (file) {
        urls.push(`/node_modules/.vite/deps/${file}${v}`);
      }
    }
    if (meta.chunks) {
      for (const chunk of Object.values(meta.chunks)) {
        if (chunk?.file) {
          urls.push(`/node_modules/.vite/deps/${chunk.file}`);
        }
      }
    }
    return urls;
  } catch {
    return [];
  }
}

const STATIC_MIME_TYPES: Record<string, string> = {
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

async function startServer() {
  app.use((req, res, next) => {
    if (
      req.path === '/manifest.webmanifest' ||
      req.path === '/sw.js' ||
      req.path === '/dev-sw.js'
    ) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    } else if (/^\/ev-(?:logo|apple-touch)-.*-v3\.png$/.test(req.path)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
    next();
  });

  const depsDir = path.resolve(__dirname, 'node_modules', '.vite', 'deps');
  const distDir = path.resolve(__dirname, 'dist');
  let warmDevUrls: string[] = [...DEV_PRELOAD_MODULES];

  if (!IS_PRODUCTION) {
    const strippedDepCache = new Map<string, CachedAsset>();
    const transformedModuleCache = new Map<string, { mtimeKey: string; entry: CachedAsset }>();
    const srcDir = path.resolve(__dirname, 'src');
    const indexHtmlPath = path.resolve(__dirname, 'index.html');
    let cachedIndex: { mtimeKey: string; entry: CachedAsset } | null = null;
    let cachedPreload: { metaMtime: number; urls: string[]; header: string } | null = null;

    const getPreloadInfo = () => {
      const metaPath = path.join(depsDir, '_metadata.json');
      const metaMtime = fs.existsSync(metaPath) ? fs.statSync(metaPath).mtimeMs : 0;
      if (cachedPreload && cachedPreload.metaMtime === metaMtime) {
        return cachedPreload;
      }
      const depUrls = readViteStartupDepUrls(depsDir);
      const urls = [...DEV_PRELOAD_MODULES, ...depUrls];
      const header = urls.map((url) => `<${url}>; rel=modulepreload; crossorigin`).join(', ');
      cachedPreload = { metaMtime, urls, header };
      return cachedPreload;
    };

    app.get(/^\/node_modules\/\.vite\/deps\/([a-zA-Z0-9._-]+\.js)$/, (req: Request, res: Response, next) => {
      const fileName = req.params[0];
      if (!fileName || fileName.includes('..')) {
        next();
        return;
      }
      const fullPath = path.resolve(depsDir, fileName);
      if (!fullPath.startsWith(depsDir + path.sep) || !fs.existsSync(fullPath)) {
        next();
        return;
      }
      try {
        const versionKey = `${fileName}?v=${req.query.v ?? ''}&m=${fs.statSync(fullPath).mtimeMs}`;
        let entry = strippedDepCache.get(versionKey);
        if (!entry) {
          let content = fs.readFileSync(fullPath, 'utf8');
          const mapIdx = content.lastIndexOf('\n//# sourceMappingURL=');
          if (mapIdx !== -1) {
            content = content.slice(0, mapIdx);
          }
          entry = makeCachedAsset(Buffer.from(content, 'utf8'));
          if (strippedDepCache.size > 40) {
            strippedDepCache.clear();
          }
          strippedDepCache.set(versionKey, entry);
        }
        sendCachedAsset(
          req,
          res,
          entry,
          'text/javascript; charset=utf-8',
          'public, max-age=31536000, immutable'
        );
      } catch {
        next();
      }
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(async (req: Request, res: Response, next) => {
      if (
        req.method === 'GET' &&
        (req.path === '/' || req.path === '/index.html') &&
        String(req.headers.accept ?? '').includes('text/html')
      ) {
        try {
          const preload = getPreloadInfo();
          res.setHeader('Link', preload.header);
          if (fs.existsSync(indexHtmlPath)) {
            const mtimeKey = `${fs.statSync(indexHtmlPath).mtimeMs}|${preload.metaMtime}`;
            if (!cachedIndex || cachedIndex.mtimeKey !== mtimeKey) {
              const template = fs.readFileSync(indexHtmlPath, 'utf8');
              const html = await vite.transformIndexHtml('/', template);
              cachedIndex = {
                mtimeKey,
                entry: makeCachedAsset(Buffer.from(html, 'utf8')),
              };
            }
            sendCachedAsset(req, res, cachedIndex.entry, 'text/html; charset=utf-8', 'no-cache');
            return;
          }
        } catch {
          // Fall through to Vite middleware
        }
      }
      next();
    });

    app.get(/^(?:\/src\/.+\.(?:ts|tsx|css)|\/@vite\/client|\/@react-refresh|\/@id\/virtual:pwa-register)$/, async (req: Request, res: Response, next) => {
      if (req.query.raw !== undefined || req.query.url !== undefined || req.query.direct !== undefined) {
        next();
        return;
      }
      try {
        let mtimeKey = 'virtual';
        if (req.path.startsWith('/src/')) {
          const relPath = req.path.slice('/src/'.length);
          const absPath = path.resolve(srcDir, relPath);
          if (absPath.startsWith(srcDir + path.sep) && fs.existsSync(absPath)) {
            mtimeKey = String(fs.statSync(absPath).mtimeMs);
          }
        }
        const cacheKey = req.originalUrl;
        const cached = transformedModuleCache.get(cacheKey);
        let entry: CachedAsset;
        if (cached && cached.mtimeKey === mtimeKey) {
          entry = cached.entry;
        } else {
          const transformed = await vite.transformRequest(cacheKey);
          if (!transformed?.code) {
            next();
            return;
          }
          let code = transformed.code;
          const mapIdx = code.lastIndexOf('\n//# sourceMappingURL=');
          if (mapIdx !== -1) {
            code = code.slice(0, mapIdx);
          }
          entry = makeCachedAsset(Buffer.from(code, 'utf8'));
          if (transformedModuleCache.size > 80) {
            transformedModuleCache.clear();
          }
          transformedModuleCache.set(cacheKey, { mtimeKey, entry });
        }
        sendCachedAsset(
          req,
          res,
          entry,
          'text/javascript; charset=utf-8',
          'no-cache'
        );
      } catch {
        next();
      }
    });

    app.use(vite.middlewares);
    warmDevUrls = getPreloadInfo().urls;
  } else {
    const staticAssetCache = new Map<string, CachedAsset>();

    const loadCachedDistFile = (fullPath: string): CachedAsset | null => {
      const ext = path.extname(fullPath).toLowerCase();
      if (!STATIC_MIME_TYPES[ext]) return null;
      if (!fullPath.startsWith(distDir + path.sep) || !fs.existsSync(fullPath)) {
        return null;
      }
      const stat = fs.statSync(fullPath);
      if (!stat.isFile()) return null;
      const cacheKey = `${fullPath}|${stat.mtimeMs}`;
      let entry = staticAssetCache.get(cacheKey);
      if (!entry) {
        entry = makeCachedAsset(fs.readFileSync(fullPath));
        if (staticAssetCache.size > 60) {
          staticAssetCache.clear();
        }
        staticAssetCache.set(cacheKey, entry);
      }
      return entry;
    };

    const serveCompressedDistFile = (
      req: Request,
      res: Response,
      fullPath: string,
      cacheControl: string
    ): boolean => {
      const ext = path.extname(fullPath).toLowerCase();
      const contentType = STATIC_MIME_TYPES[ext];
      if (!contentType) return false;
      const entry = loadCachedDistFile(fullPath);
      if (!entry) return false;
      sendCachedAsset(req, res, entry, contentType, cacheControl);
      return true;
    };

    // Pre-warm production HTML & top-level assets into gzip RAM cache on boot
    try {
      loadCachedDistFile(path.resolve(distDir, 'index.html'));
      const assetsDir = path.resolve(distDir, 'assets');
      if (fs.existsSync(assetsDir)) {
        for (const file of fs.readdirSync(assetsDir)) {
          if (/\.(?:js|css)$/i.test(file)) {
            loadCachedDistFile(path.join(assetsDir, file));
          }
        }
      }
    } catch {
      // Ignore pre-warm errors
    }

    app.use((req: Request, res: Response, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      const safeRel = req.path === '/' ? 'index.html' : req.path.replace(/^\/+/, '');
      if (safeRel.includes('..')) {
        next();
        return;
      }
      const candidate = path.resolve(distDir, safeRel);
      const isIndex = candidate.endsWith('index.html');
      const isSwOrManifest =
        candidate.endsWith('manifest.webmanifest') || candidate.endsWith('sw.js');
      const cacheControl = isSwOrManifest
        ? 'no-store, no-cache, must-revalidate'
        : isIndex
          ? 'no-cache'
          : 'public, max-age=31536000, immutable';
      if (serveCompressedDistFile(req, res, candidate, cacheControl)) {
        return;
      }
      next();
    });

    app.use(
      express.static(distDir, {
        maxAge: '1y',
        immutable: true,
        index: false,
      })
    );
    app.use((req: Request, res: Response, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.resolve(distDir, 'index.html');
      if (serveCompressedDistFile(req, res, indexFile, 'no-cache')) {
        return;
      }
      res.status(404).send('Build output not found.');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EV Shift Report System running on http://0.0.0.0:${PORT}`);
    if (!IS_PRODUCTION) {
      const baseUrl = `http://127.0.0.1:${PORT}`;
      Promise.allSettled([
        fetch(`${baseUrl}/`, { headers: { Accept: 'text/html', 'Accept-Encoding': 'gzip' } }),
        fetch(`${baseUrl}/dev-sw.js?dev-sw`),
        ...warmDevUrls.map((mod) =>
          fetch(`${baseUrl}${mod}`, { headers: { 'Accept-Encoding': 'gzip' } })
        ),
      ]).catch(() => {});
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
