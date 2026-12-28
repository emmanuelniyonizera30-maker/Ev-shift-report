import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

function runWhenIdle(fn: () => void, fallbackMs: number) {
  const ric = (
    window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: {timeout: number}) => number;
    }
  ).requestIdleCallback;
  if (typeof ric === 'function') {
    ric(fn, {timeout: fallbackMs});
  } else {
    window.setTimeout(fn, fallbackMs);
  }
}

window.setTimeout(() => {
  try {
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => {
          for (const key of keys) {
            if (key.startsWith('ev-app-modules')) {
              caches.delete(key).catch(() => {});
            }
          }
        })
        .catch(() => {});
    }
  } catch {
    // Ignore cache access errors
  }
}, 0);

runWhenIdle(() => {
  if (!document.getElementById('ev-google-fonts')) {
    const link = document.createElement('link');
    link.id = 'ev-google-fonts';
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
    document.head.appendChild(link);
  }
}, 900);

runWhenIdle(() => {
  import('virtual:pwa-register')
    .then(({registerSW}) => {
      registerSW({
        immediate: true,
        onNeedReload() {
          // Avoid jarring full-page reload while the operator is opening or filling a report.
        },
      });
    })
    .catch(() => {
      // Ignore service worker errors in restricted preview environments
    });
}, 1400);
