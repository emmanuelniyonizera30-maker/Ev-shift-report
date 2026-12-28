import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, Link2, RotateCcw, X } from './Icons';
import { Language } from '../lib/i18n';

const DEFAULT_SHARE_URL =
  'https://ais-pre-te3hvkktsfk6477cpn35ns-5374860808.europe-west2.run.app';
const STORAGE_KEY_SHARE_URL = 'ev_shift_share_url_v8';

interface ShareQRCopy {
  title: string;
  subtitle: string;
  linkLabel: string;
  invalidUrl: string;
  copyLink: string;
  copied: string;
  downloadQr: string;
  resetLink: string;
  androidHint: string;
  iphoneHint: string;
  closeAria: string;
}

const COPY_BY_LANG: Record<string, ShareQRCopy> = {
  rw: {
    title: 'QR Code yo gusangiza',
    subtitle: 'Abandi bayisikane ifunguke kuri Chrome cyangwa Safari',
    linkLabel: 'Link iri muri QR code',
    invalidUrl: 'Shyiramo link itangira na https://',
    copyLink: 'Koporora Link',
    copied: 'Link yakoporowe',
    downloadQr: 'Bika ifoto ya QR',
    resetLink: 'Subira kuri link isanzwe',
    androidHint: 'Android (Chrome): ⋮ → Install app',
    iphoneHint: 'iPhone (Safari): Share (⬆️) → Add to Home Screen',
    closeAria: 'Funga',
  },
  en: {
    title: 'Share QR Code',
    subtitle: 'Scan to open the app in Chrome or Safari',
    linkLabel: 'Link inside QR code',
    invalidUrl: 'Enter a valid URL starting with https://',
    copyLink: 'Copy Link',
    copied: 'Link copied',
    downloadQr: 'Save QR Image',
    resetLink: 'Reset default link',
    androidHint: 'Android (Chrome): ⋮ → Install app',
    iphoneHint: 'iPhone (Safari): Share (⬆️) → Add to Home Screen',
    closeAria: 'Close',
  },
  fr: {
    title: 'Code QR de partage',
    subtitle: 'Scannez pour ouvrir dans Chrome ou Safari',
    linkLabel: 'Lien dans le code QR',
    invalidUrl: 'Entrez un lien valide commençant par https://',
    copyLink: 'Copier le lien',
    copied: 'Lien copié',
    downloadQr: 'Enregistrer QR',
    resetLink: 'Réinitialiser le lien',
    androidHint: 'Android (Chrome) : ⋮ → Installer l’application',
    iphoneHint: 'iPhone (Safari) : Partager (⬆️) → Sur l’écran d’accueil',
    closeAria: 'Fermer',
  },
  sw: {
    title: 'QR Code ya kushiriki',
    subtitle: 'Skana kufungua kwenye Chrome au Safari',
    linkLabel: 'Kiungo ndani ya QR code',
    invalidUrl: 'Weka kiungo kinachoanza na https://',
    copyLink: 'Nakili Kiungo',
    copied: 'Kiungo kimenakiliwa',
    downloadQr: 'Hifadhi Picha ya QR',
    resetLink: 'Rudisha kiungo cha awali',
    androidHint: 'Android (Chrome): ⋮ → Install app',
    iphoneHint: 'iPhone (Safari): Share (⬆️) → Add to Home Screen',
    closeAria: 'Funga',
  },
};

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function loadSavedShareUrl(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_SHARE_URL);
    if (saved && isValidHttpUrl(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_SHARE_URL;
}

interface ShareQRModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

export function ShareQRModal({ isOpen, lang, onClose }: ShareQRModalProps) {
  const copy = COPY_BY_LANG[lang] ?? COPY_BY_LANG.en;
  const [urlInput, setUrlInput] = useState<string>(() => loadSavedShareUrl());
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const trimmedUrl = urlInput.trim();
  const validUrl = isValidHttpUrl(trimmedUrl);

  useEffect(() => {
    if (!isOpen || !validUrl) {
      setQrDataUrl('');
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(trimmedUrl, {
      width: 512,
      margin: 3,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0D2118',
        light: '#FFFFFF',
      },
    })
      .then((dataUrl) => {
        if (!cancelled) {
          setQrDataUrl(dataUrl);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQrDataUrl('');
        }
      });

    try {
      localStorage.setItem(STORAGE_KEY_SHARE_URL, trimmedUrl);
    } catch {
      // Ignore storage errors
    }

    return () => {
      cancelled = true;
    };
  }, [isOpen, trimmedUrl, validUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    if (!validUrl) return;
    try {
      await navigator.clipboard.writeText(trimmedUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = trimmedUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = 'EV-Report-QR-Code.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setUrlInput(DEFAULT_SHARE_URL);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0D2118]/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-qr-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="animate-modal-enter max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-[#DCE5DF] bg-white shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E5ECE7] px-5 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/ev-logo-192-v3.png"
              alt="EV Report"
              className="h-10 w-10 shrink-0 rounded-xl object-contain"
            />
            <div>
              <h2
                id="share-qr-title"
                className="text-base font-extrabold text-[#0D2118]"
              >
                {copy.title}
              </h2>
              <p className="text-xs font-medium text-[#4A6356]">
                {copy.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeAria}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DCE5DF] bg-[#F5F9F6] text-[#3A5246] transition-colors hover:bg-[#E7F0EA] hover:text-[#0D2118]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-5 py-5">
          {/* QR Card */}
          <div className="flex flex-col items-center rounded-2xl border border-[#DCE5DF] bg-[#F7FAF8] p-4">
            {qrDataUrl && validUrl ? (
              <div className="rounded-2xl border-2 border-[#FFD400] bg-white p-2 shadow-sm">
                <img
                  src={qrDataUrl}
                  alt="EV Report QR Code"
                  className="h-56 w-56 rounded-lg sm:h-64 sm:w-64"
                />
              </div>
            ) : (
              <div className="flex h-56 w-56 items-center justify-center rounded-2xl border border-dashed border-[#B7C8BD] bg-white px-4 text-center text-xs font-semibold text-[#5A7265]">
                {copy.invalidUrl}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              disabled={!validUrl}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#CBD8D0] bg-white px-3 text-sm font-bold text-[#0D2118] transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-700" />
                  <span className="truncate">{copy.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-emerald-700" />
                  <span className="truncate">{copy.copyLink}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadQr}
              disabled={!qrDataUrl || !validUrl}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0D2118] px-3 text-sm font-bold text-white transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span className="truncate">{copy.downloadQr}</span>
            </button>
          </div>

          {/* Editable URL field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="share-qr-url"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3A5246]"
              >
                <Link2 className="h-3.5 w-3.5 text-emerald-700" />
                {copy.linkLabel}
              </label>
              {trimmedUrl !== DEFAULT_SHARE_URL && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  {copy.resetLink}
                </button>
              )}
            </div>
            <input
              id="share-qr-url"
              type="url"
              value={urlInput}
              onChange={(event) => setUrlInput(event.target.value)}
              placeholder={DEFAULT_SHARE_URL}
              className="w-full rounded-xl border border-[#CBD8D0] bg-[#F8FBF9] px-3 py-2.5 font-mono text-xs text-[#0D2118] focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          {/* Install tips */}
          <div className="space-y-1 rounded-2xl border border-[#DCE5DF] bg-[#F5F9F6] px-3.5 py-2.5 text-xs font-medium text-[#2C4639]">
            <p>{copy.androidHint}</p>
            <p>{copy.iphoneHint}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
