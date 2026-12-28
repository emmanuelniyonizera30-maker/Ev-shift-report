// server.ts
import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { GoogleGenAI } from "@google/genai";
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var PORT = Number(process.env.PORT) || 3e3;
var IS_PRODUCTION = process.env.NODE_ENV === "production";
var ALLOWED_MIME_TYPES = /* @__PURE__ */ new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif"
]);
var MAX_BASE64_LENGTH = 14 * 1024 * 1024;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error("MISSING_GEMINI_API_KEY");
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: { headers: { "User-Agent": "aistudio-build" } }
  });
}
function sanitizeNumber(value, takeAbsolute = false) {
  if (value === null || value === void 0 || value === "") return null;
  let parsed;
  if (typeof value === "number") {
    parsed = value;
  } else if (typeof value === "string") {
    const normalized = value.replace(/[−–—]/g, "-").trim();
    const isParenNegative = /^\(.*\)$/.test(normalized);
    const cleaned = normalized.replace(/[^0-9.-]/g, "");
    if (!cleaned || cleaned === "-" || cleaned === ".") return null;
    parsed = Number(cleaned);
    if (isParenNegative) parsed = -Math.abs(parsed);
  } else {
    return null;
  }
  if (!Number.isFinite(parsed)) return null;
  if (takeAbsolute) return Math.abs(parsed);
  return parsed >= 0 ? parsed : null;
}
function sanitizeString(value, maxLen = 120) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}
function isRetryableError(err) {
  const message = err instanceof Error ? err.message : String(err);
  const status = err?.status;
  return status === 429 || status === 500 || status === 503 || message.includes("429") || message.includes("503") || message.includes("UNAVAILABLE") || message.includes("DEADLINE_EXCEEDED") || message.includes("fetch failed");
}
var MAX_IMAGES_PER_SCAN = 6;
async function analyzeWithRetry(images, defaultRate, languageName) {
  const ai = getGeminiClient();
  const noteLanguage = languageName || "Kinyarwanda";
  const multiHint = images.length > 1 ? `You are receiving ${images.length} screenshots from the SAME EV shift. Combine ALL visible data across every image into ONE unified report \u2014 never double-count duplicate lines that overlap between screenshots.` : "Read EVERY single line from top to bottom of the image \u2014 do NOT skip rows near the bottom.";
  const systemInstruction = [
    "Ultra-fast, accurate OCR extractor for Rwanda EV charging station shift summary screenshots.",
    multiHint,
    "Return null only if a line truly does not appear in any image; if a value is 0, return 0.",
    'In RWF/Frw, commas are thousands separators ("5,558,324" -> 5558324). Keep decimals for kWh.',
    'If an amount has a +, -, \u2212, or parentheses (e.g., "-15,000" or "+15,000" or "(15,000)"), return the POSITIVE magnitude (15000).',
    "Map labels carefully (check English AND Kinyarwanda, including wrapped multi-line labels):",
    '- "Balance at the start" / "Frw natangiranye MoMo" -> startMoMo',
    '- "Balance at the end" / "Frw nsozanyije kuri MoMo" -> endMoMo',
    '- "Received during the shift" / "Frw nacuruje" -> receivedMoMo',
    '- "Cars found on charge from the last shift" / "Cars found on charge" / "Found on charge" / "Imodoka nasanzeho zicometse" / "Nasanzeho" -> carsFound (positive RWF magnitude; sum distinct car amounts if multiple)',
    '- "Fleet accounts" / "Fleet" -> fleetAmount (sum distinct fleet amounts if multiple)',
    '- "Cars left on charge for the next shift" / "Cars left on charge" / "Cars left charging" / "Left on charge" / "Ongoing charge" / "Currently charging" / "Imodoka nsizeho zicometse" / "Imodoka zisigaye zicometse" / "Nsizeho" -> carsLeft (positive RWF magnitude; sum distinct car amounts if multiple)',
    '- "Expected at RWF .../kWh" / "Expected" -> expectedRwf (and detectedRate)',
    "- Meter start/end (Kwh natangiranye / Kwh nsozanyije) -> startKwh, endKwh (Note: kWh used = |startKwh \u2212 endKwh|, always larger minus smaller); total energy -> kwhUsed",
    '- Date (DD/MM/YYYY), shift window (match one of: "7h00AM-16h00PM", "16h00PM-23h00PM", "23h00PM-7h00AM"), operator name(s).',
    "Never confuse carsFound (from last shift) with carsLeft (for next shift).",
    `Write confidenceNote in brief, clear ${noteLanguage}.`
  ].join("\n");
  const promptText = images.length > 1 ? `Extract and merge ALL EV shift figures across all ${images.length} images (default rate: ${defaultRate} Frw/kWh). JSON only.` : `Extract ALL EV shift figures including Cars left on charge for the next shift (default rate: ${defaultRate} Frw/kWh). JSON only.`;
  const inputBlocks = [
    ...images.map((img) => ({
      type: "image",
      mime_type: img.mimeType,
      data: img.base64
    })),
    {
      type: "text",
      text: promptText
    }
  ];
  const maxAttempts = 3;
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "minimal" },
        input: inputBlocks,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              date: {
                type: ["string", "null"],
                description: "Shift date formatted DD/MM/YYYY if visible, else null."
              },
              shift: {
                type: ["string", "null"],
                description: 'Shift hours matching "7h00AM-16h00PM", "16h00PM-23h00PM", or "23h00PM-7h00AM" if visible, else null.'
              },
              operators: {
                type: ["string", "null"],
                description: "Operator name(s) if visible, else null."
              },
              startKwh: {
                type: ["number", "null"],
                description: "Starting meter kWh reading if visible, else null."
              },
              endKwh: {
                type: ["number", "null"],
                description: "Ending meter kWh reading if visible, else null."
              },
              kwhUsed: {
                type: ["number", "null"],
                description: "Total energy sold/used in kWh if explicitly shown, else null."
              },
              expectedRwf: {
                type: ["number", "null"],
                description: 'Expected amount in RWF (e.g., from "Expected at RWF 350/kWh"), else null.'
              },
              detectedRate: {
                type: ["number", "null"],
                description: "RWF per kWh rate printed in the image (e.g., 350), else null."
              },
              startMoMo: {
                type: ["number", "null"],
                description: "MoMo balance at the start in RWF, else null."
              },
              endMoMo: {
                type: ["number", "null"],
                description: "MoMo balance at the end in RWF, else null."
              },
              receivedMoMo: {
                type: ["number", "null"],
                description: "MoMo received during the shift in RWF, else null."
              },
              carsFound: {
                type: ["number", "null"],
                description: 'Positive RWF amount for "Cars found on charge from the last shift" / "Imodoka nasanzeho zicometse" (even if shown with a minus sign). Return 0 if shown as 0; null only if absent.'
              },
              carsLeft: {
                type: ["number", "null"],
                description: 'Positive RWF amount for "Cars left on charge for the next shift" / "Cars left on charge" / "Imodoka nsizeho zicometse" (even if shown with a + or - sign or split across lines). Sum if multiple items listed. Return 0 if shown as 0; null only if absent.'
              },
              fleetAmount: {
                type: ["number", "null"],
                description: "Positive RWF total for Fleet accounts, else null."
              },
              confidenceNote: {
                type: ["string", "null"],
                description: "Short plain-language summary of what was read or any unclear lines."
              }
            },
            required: [
              "date",
              "shift",
              "operators",
              "startKwh",
              "endKwh",
              "kwhUsed",
              "expectedRwf",
              "detectedRate",
              "startMoMo",
              "endMoMo",
              "receivedMoMo",
              "carsFound",
              "carsLeft",
              "fleetAmount",
              "confidenceNote"
            ]
          }
        }
      });
      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error("EMPTY_MODEL_RESPONSE");
      }
      const parsed = JSON.parse(rawText);
      const sanitized = {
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
        confidenceNote: sanitizeString(parsed.confidenceNote, 240)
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
var app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "25mb" }));
app.post("/api/analyze-shift-image", async (req, res) => {
  try {
    const body = req.body;
    const rawLangName = sanitizeString(body?.languageName, 40);
    const languageName = rawLangName ? rawLangName : body?.language === "en" ? "English" : body?.language === "fr" ? "French" : body?.language === "sw" ? "Swahili" : "Kinyarwanda";
    const rawImages = [];
    if (Array.isArray(body?.images) && body.images.length > 0) {
      for (const item of body.images.slice(0, MAX_IMAGES_PER_SCAN)) {
        if (item && typeof item === "object") {
          rawImages.push(item);
        }
      }
    } else if (typeof body?.imageBase64 === "string" && body.imageBase64.trim()) {
      rawImages.push({
        base64: body.imageBase64,
        mimeType: body.mimeType
      });
    }
    if (rawImages.length === 0) {
      res.status(400).json({
        errorCode: "missingImage",
        error: "No image data received."
      });
      return;
    }
    const validatedImages = [];
    for (const item of rawImages) {
      if (typeof item.base64 !== "string" || !item.base64.trim()) {
        res.status(400).json({
          errorCode: "missingImage",
          error: "No image data received."
        });
        return;
      }
      const mimeType = typeof item.mimeType === "string" && ALLOWED_MIME_TYPES.has(item.mimeType.toLowerCase()) ? item.mimeType.toLowerCase() : "";
      if (!mimeType) {
        res.status(400).json({
          errorCode: "unsupportedFormat",
          error: "Unsupported image format."
        });
        return;
      }
      const stripped = item.base64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "").trim();
      if (!stripped || stripped.length > MAX_BASE64_LENGTH) {
        res.status(413).json({
          errorCode: "imageTooLarge",
          error: "Image exceeds size limit."
        });
        return;
      }
      if (!/^[A-Za-z0-9+/=\s]+$/.test(stripped)) {
        res.status(400).json({
          errorCode: "invalidBase64",
          error: "Invalid base64 image data."
        });
        return;
      }
      validatedImages.push({
        base64: stripped.replace(/\s+/g, ""),
        mimeType
      });
    }
    const kwhRate = sanitizeNumber(body.kwhRate) ?? 350;
    const extracted = await analyzeWithRetry(validatedImages, kwhRate, languageName);
    res.json({ data: extracted });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error("Shift image analysis error:", errMsg);
    if (errMsg === "MISSING_GEMINI_API_KEY") {
      res.status(503).json({
        errorCode: "missingApiKey",
        error: "Cloud AI service is not configured yet."
      });
      return;
    }
    if (errMsg.includes("API_KEY_INVALID") || errMsg.includes("PERMISSION_DENIED")) {
      res.status(502).json({
        errorCode: "authFailed",
        error: "Cloud AI authentication failed."
      });
      return;
    }
    if (errMsg.includes("RESOURCE_EXHAUSTED") || errMsg.includes("429")) {
      res.status(429).json({
        errorCode: "rateLimited",
        error: "AI scanner is temporarily busy."
      });
      return;
    }
    res.status(502).json({
      errorCode: "genericScanFailed",
      error: "Could not read image."
    });
  }
});
app.post("/api/translate-ui", async (req, res) => {
  try {
    const body = req.body;
    const languageName = sanitizeString(body?.languageName, 40);
    if (!languageName) {
      res.status(400).json({ error: "Language name is required." });
      return;
    }
    if (!body?.templateStrings || typeof body.templateStrings !== "object" || Array.isArray(body.templateStrings)) {
      res.status(400).json({ error: "Template strings object is required." });
      return;
    }
    const entries = Object.entries(body.templateStrings).filter((pair) => typeof pair[1] === "string").slice(0, 120);
    if (entries.length === 0) {
      res.status(400).json({ error: "No translatable strings provided." });
      return;
    }
    const sanitizedTemplate = Object.fromEntries(
      entries.map(([k, v]) => [k.slice(0, 50), v.slice(0, 240)])
    );
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: "gemini-3.5-flash-lite",
      generation_config: { thinking_level: "minimal" },
      system_instruction: [
        `Translate this EV charging station shift report app UI JSON into natural, concise ${languageName}.`,
        "Return ONLY a valid JSON object keeping the exact same keys.",
        "Keep emojis (\u{1F4F8}, \u270D\uFE0F, \u{1F4CB}), units (Frw, kWh, RWF, DD/MM/YYYY), and brand names (MoMo, WhatsApp, Fleet) intact."
      ].join("\n"),
      input: JSON.stringify(sanitizedTemplate),
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json"
      }
    });
    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new Error("EMPTY_MODEL_RESPONSE");
    }
    const parsed = JSON.parse(rawText);
    const translated = {};
    for (const [key] of entries) {
      if (typeof parsed[key] === "string" && parsed[key].trim()) {
        translated[key] = parsed[key].trim().slice(0, 240);
      }
    }
    if (Object.keys(translated).length < 10) {
      throw new Error("INCOMPLETE_TRANSLATION");
    }
    const shortLabel = languageName.replace(/[^A-Za-zÀ-ÿ]/g, "").slice(0, 2).toUpperCase() || "LG";
    res.json({
      shortLabel,
      strings: translated
    });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error("UI translation error:", errMsg);
    res.status(502).json({ error: "Could not translate UI into this language." });
  }
});
app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});
async function startServer() {
  app.use((req, res, next) => {
    if (req.path === "/manifest.webmanifest" || req.path === "/sw.js" || req.path === "/dev-sw.js") {
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    } else if (/^\/ev-(?:logo|apple-touch)-.*-v3\.png$/.test(req.path)) {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    }
    next();
  });
  if (!IS_PRODUCTION) {
    const depsDir = path.resolve(__dirname, "node_modules", ".vite", "deps");
    const strippedDepCache = /* @__PURE__ */ new Map();
    app.get(/^\/node_modules\/\.vite\/deps\/([a-zA-Z0-9._-]+\.js)$/, (req, res, next) => {
      const fileName = req.params[0];
      if (!fileName || fileName.includes("..")) {
        next();
        return;
      }
      const fullPath = path.resolve(depsDir, fileName);
      if (!fullPath.startsWith(depsDir + path.sep) || !fs.existsSync(fullPath)) {
        next();
        return;
      }
      try {
        const versionKey = `${fileName}?v=${req.query.v ?? ""}&m=${fs.statSync(fullPath).mtimeMs}`;
        let entry = strippedDepCache.get(versionKey);
        if (!entry) {
          let content = fs.readFileSync(fullPath, "utf8");
          const mapIdx = content.lastIndexOf("\n//# sourceMappingURL=");
          if (mapIdx !== -1) {
            content = content.slice(0, mapIdx);
          }
          const raw = Buffer.from(content, "utf8");
          const gz = zlib.gzipSync(raw, { level: 6 });
          if (strippedDepCache.size > 40) {
            strippedDepCache.clear();
          }
          entry = { raw, gz };
          strippedDepCache.set(versionKey, entry);
        }
        res.setHeader("Content-Type", "text/javascript; charset=utf-8");
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        res.setHeader("Vary", "Accept-Encoding");
        const acceptEncoding = String(req.headers["accept-encoding"] ?? "");
        if (acceptEncoding.includes("gzip")) {
          res.setHeader("Content-Encoding", "gzip");
          res.setHeader("Content-Length", String(entry.gz.length));
          res.end(entry.gz);
        } else {
          res.setHeader("Content-Length", String(entry.raw.length));
          res.end(entry.raw);
        }
      } catch {
        next();
      }
    });
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.get(/^(?:\/src\/.+\.(?:ts|tsx|css)|\/@vite\/client)$/, async (req, res, next) => {
      if (req.query.raw !== void 0 || req.query.url !== void 0 || req.query.direct !== void 0) {
        next();
        return;
      }
      try {
        const transformed = await vite.transformRequest(req.originalUrl);
        if (!transformed?.code) {
          next();
          return;
        }
        let code = transformed.code;
        const mapIdx = code.lastIndexOf("\n//# sourceMappingURL=");
        if (mapIdx !== -1) {
          code = code.slice(0, mapIdx);
        }
        const raw = Buffer.from(code, "utf8");
        res.setHeader("Content-Type", "text/javascript; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Vary", "Accept-Encoding");
        const acceptEncoding = String(req.headers["accept-encoding"] ?? "");
        if (acceptEncoding.includes("gzip") && raw.length > 1024) {
          const gz = zlib.gzipSync(raw, { level: 6 });
          res.setHeader("Content-Encoding", "gzip");
          res.setHeader("Content-Length", String(gz.length));
          res.end(gz);
        } else {
          res.setHeader("Content-Length", String(raw.length));
          res.end(raw);
        }
      } catch {
        next();
      }
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(
      express.static(distDir, {
        maxAge: "1y",
        immutable: true,
        index: false,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith("index.html") || filePath.endsWith("manifest.webmanifest") || filePath.endsWith("sw.js")) {
            res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
          }
        }
      })
    );
    app.use((req, res, next) => {
      if (req.method !== "GET" || req.path.startsWith("/api/")) {
        next();
        return;
      }
      const indexFile = path.resolve(distDir, "index.html");
      if (indexFile.startsWith(distDir + path.sep) && fs.existsSync(indexFile)) {
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build output not found.");
      }
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EV Shift Report System running on http://0.0.0.0:${PORT}`);
    if (!IS_PRODUCTION) {
      const baseUrl = `http://127.0.0.1:${PORT}`;
      Promise.allSettled([
        fetch(`${baseUrl}/dev-sw.js?dev-sw`),
        fetch(`${baseUrl}/@vite/client`),
        fetch(`${baseUrl}/src/index.css`),
        fetch(`${baseUrl}/src/main.tsx`)
      ]).catch(() => {
      });
    }
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
