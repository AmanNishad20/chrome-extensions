// Universal AdShield - Isolated Content Script
// Injects instant cosmetic CSS, observes dynamic ads (throttled),
// syncs enabled state to inject.js, and tracks blocked counts.

const STYLE_ID = 'adshield-cosmetic-style';

const AD_SELECTORS = [
  // Google / GPT / AdSense
  'ins.adsbygoogle',
  '[class*="adsbygoogle"]',
  'iframe[src*="doubleclick.net"]',
  'iframe[src*="googlesyndication.com"]',
  'iframe[src*="googleadservices.com"]',
  'iframe[id^="google_ads_iframe"]',
  'iframe[id^="aswift_"]',
  'div[id^="google_ads_iframe"]',
  '[id^="div-gpt-ad"]',
  '[id*="google_ads"]',
  '[data-ad-slot]',
  '[data-ad-client]',
  '[data-google-query-id]',
  // Major ad networks
  'iframe[src*="amazon-adsystem.com"]',
  'iframe[src*="adnxs.com"]',
  'iframe[src*="pubmatic.com"]',
  'iframe[src*="rubiconproject.com"]',
  'iframe[src*="openx.net"]',
  'iframe[src*="criteo.com"]',
  'iframe[src*="criteo.net"]',
  'iframe[src*="popads.net"]',
  'iframe[src*="exoclick.com"]',
  'iframe[src*="juicyads.com"]',
  'iframe[src*="adsterra.com"]',
  'iframe[src*="magsrv.com"]',
  'iframe[src*="realsrv.com"]',
  'iframe[src*="tsyndicate.com"]',
  // Native / recommendation widgets
  '[id*="taboola"]',
  '[class*="taboola"]',
  '[id*="outbrain"]',
  '[class*="outbrain"]',
  '[id*="mgid"]',
  '.mgid-widget',
  '.revcontent',
  '[id*="rc-widget"]',
  // Common ad containers (careful not to match legitimate UI like .header or .add-*)
  '.advertisement',
  '.advert-container',
  '.ad-banner',
  '.ad-container',
  '.ad-wrapper',
  '.ad-slot',
  '.ad-unit',
  '.ad-box',
  '.ad-leaderboard',
  '.ad-sidebar',
  '.ad-sticky',
  '.sticky-ad',
  '.sponsored-content',
  '.sponsored-post',
  '.banner-ad',
  '[class*="banner-ad"]',
  '[class^="ad-"]:not([class^="add-"])',
  '[id^="ad-"]:not([id^="add-"])',
  '[class$="-ad"]:not([class*="load"])',
  '[aria-label="Advertisement"]',
  '[aria-label="Sponsored"]',
  '[data-testid*="ad-slot"]',
  '[data-ad-unit]',
  '[data-ad-name]',
  // YouTube ads
  '#masthead-ad',
  '#player-ads',
  'ytd-ad-slot-renderer',
  'ytd-in-feed-ad-layout-renderer',
  'ytd-banner-promo-renderer',
  'ytd-statement-banner-renderer',
  'ytd-promoted-sparkles-web-renderer',
  'ytd-promoted-video-renderer',
  'ytd-compact-promoted-video-renderer',
  'ytd-search-pyv-renderer',
  'ytd-display-ad-renderer',
  'ytd-companion-slot-renderer',
  'ytd-action-companion-ad-renderer',
  'ytd-video-masthead-ad-v3-renderer',
  'ytd-rich-item-renderer:has(ytd-ad-slot-renderer)',
  '.ytd-merch-shelf-renderer',
  '.ytp-ad-overlay-container',
  '.ytp-ad-text-overlay',
  '.video-ads.ytp-ad-module > .ytp-ad-overlay-slot'
];

const COSMETIC_CSS =
  AD_SELECTORS.join(',\n') +
  ' {\n  display: none !important;\n  visibility: hidden !important;\n  height: 0 !important;\n  min-height: 0 !important;\n  pointer-events: none !important;\n}\n';

let enabled = false;
let observer = null;
let intervalId = null;
let hideScheduled = false;
let pendingCosmetic = 0;
let cosmeticFlushTimer = null;

function syncMainWorld(isOn) {
  try {
    if (document.documentElement) {
      document.documentElement.dataset.adshieldState = isOn ? 'on' : 'off';
    }
    document.dispatchEvent(
      new CustomEvent('adshield-state', { detail: { enabled: isOn } })
    );
  } catch (e) {}
}

function injectStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const target = document.head || document.documentElement;
  if (!target) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = COSMETIC_CSS;
  target.appendChild(style);
}

function removeStyle() {
  const existing = document.getElementById(STYLE_ID);
  if (existing) existing.remove();
}

function restoreHiddenElements() {
  document.querySelectorAll('[data-adshield-hidden="1"]').forEach((el) => {
    delete el.dataset.adshieldHidden;
    el.style.removeProperty('display');
    el.style.removeProperty('visibility');
  });
}

function bumpCosmetic(n = 1) {
  pendingCosmetic += n;
  if (cosmeticFlushTimer) return;
  cosmeticFlushTimer = setTimeout(() => {
    const toAdd = pendingCosmetic;
    pendingCosmetic = 0;
    cosmeticFlushTimer = null;
    if (!toAdd) return;
    try {
      chrome.storage.local.get(['blockedCosmetic'], (d) => {
        if (chrome.runtime.lastError) return;
        chrome.storage.local.set({
          blockedCosmetic: (d.blockedCosmetic || 0) + toAdd
        });
      });
    } catch (e) {}
  }, 400);
}

function hideAds() {
  if (!enabled) return;
  injectStyle();
  let found = 0;
  for (let i = 0; i < AD_SELECTORS.length; i++) {
    let matches;
    try {
      matches = document.querySelectorAll(AD_SELECTORS[i]);
    } catch (e) {
      continue;
    }
    for (let j = 0; j < matches.length; j++) {
      const el = matches[j];
      if (el.dataset && el.dataset.adshieldHidden) continue;
      if (el.dataset) el.dataset.adshieldHidden = '1';
      el.style.setProperty('display', 'none', 'important');
      found++;
    }
  }
  if (found) bumpCosmetic(found);
}

function scheduleHideAds() {
  if (hideScheduled || !enabled) return;
  hideScheduled = true;
  const run = () => {
    hideScheduled = false;
    hideAds();
  };
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(run);
  } else {
    setTimeout(run, 100);
  }
}

// --- YouTube video ad auto-skip / fast-forward fallback ---
const isYouTube = /(^|\.)youtube\.com$/i.test(location.hostname);
let ytAdTimer = null;
let ytWasMuted = null;
let ytHandlingAd = false;
let ytLastSkipClick = 0;

const YT_SKIP_SELECTORS = [
  '.ytp-skip-ad-button',
  '.ytp-ad-skip-button',
  '.ytp-ad-skip-button-modern',
  '.ytp-ad-skip-button-slot button',
  '[id^="skip-button"] button',
  '.ytp-ad-skip-button-container button'
].join(', ');

function findYouTubeSkipButton(player) {
  const scope = player || document;
  const direct = scope.querySelectorAll(YT_SKIP_SELECTORS);
  for (let i = 0; i < direct.length; i++) {
    const btn = direct[i];
    if (!btn.disabled && btn.getClientRects().length > 0) {
      return btn;
    }
  }
  // Fallback: match any visible "Skip" button inside YouTube's ad overlay containers.
  const overlayBtns = scope.querySelectorAll(
    '.ytp-ad-module button, .ytp-ad-player-overlay button, .ytp-ad-player-overlay-layout button'
  );
  for (let i = 0; i < overlayBtns.length; i++) {
    const btn = overlayBtns[i];
    if (btn.disabled || btn.getClientRects().length === 0) continue;
    const text = (btn.textContent || '').trim();
    const label = btn.getAttribute('aria-label') || '';
    if (/^skip(\s+ad(s)?)?$/i.test(text) || /skip\s+ad/i.test(label) || /^skip$/i.test(label)) {
      return btn;
    }
  }
  return null;
}

function triggerYouTubeSkip(btn) {
  const now = Date.now();
  if (now - ytLastSkipClick < 200) return false;
  ytLastSkipClick = now;
  try {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const opts = { bubbles: true, cancelable: true, view: window, clientX: cx, clientY: cy };
    btn.dispatchEvent(new PointerEvent('pointerdown', opts));
    btn.dispatchEvent(new MouseEvent('mousedown', opts));
    btn.dispatchEvent(new PointerEvent('pointerup', opts));
    btn.dispatchEvent(new MouseEvent('mouseup', opts));
  } catch (e) {}
  try {
    btn.click();
  } catch (e) {}
  return true;
}

function handleYouTubeVideoAd() {
  if (!enabled || !isYouTube) return;
  const player = document.querySelector('.html5-video-player');
  if (!player) return;

  // Always check for a visible Skip button, even if .ad-showing briefly clears.
  const skipBtn = findYouTubeSkipButton(player);
  if (skipBtn) {
    triggerYouTubeSkip(skipBtn);
  }

  const isAdShowing =
    player.classList.contains('ad-showing') ||
    player.classList.contains('ad-interrupting');
  const video = player.querySelector('video');

  if (isAdShowing) {
    if (!ytHandlingAd) {
      ytHandlingAd = true;
      ytWasMuted = video ? video.muted : null;
      bumpCosmetic(1);
    }

    // Mute and fast-forward the ad stream, keeping it playing so YouTube
    // advances cleanly and exposes/activates the Skip transition.
    if (video) {
      video.muted = true;
      if (isFinite(video.duration) && video.duration > 0) {
        if (video.currentTime < video.duration - 0.1) {
          video.currentTime = Math.max(0, video.duration - 0.05);
        }
        if (video.paused && !skipBtn) {
          video.play().catch(() => {});
        }
      } else {
        video.playbackRate = 16;
      }
    }
  } else if (ytHandlingAd && !skipBtn) {
    // Restore normal playback state once the ad and skip button are gone.
    ytHandlingAd = false;
    if (video) {
      if (ytWasMuted !== null) video.muted = ytWasMuted;
      if (video.playbackRate > 2) video.playbackRate = 1;
    }
    ytWasMuted = null;
  }
}

function start() {
  syncMainWorld(true);
  injectStyle();
  hideAds();
  if (!observer && document.documentElement) {
    observer = new MutationObserver(() => {
      scheduleHideAds();
      if (isYouTube) handleYouTubeVideoAd();
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: isYouTube,
      attributeFilter: isYouTube ? ['class', 'style'] : undefined
    });
  }
  if (!intervalId) {
    intervalId = setInterval(hideAds, 2500);
  }
  if (isYouTube && !ytAdTimer) {
    handleYouTubeVideoAd();
    ytAdTimer = setInterval(handleYouTubeVideoAd, 150);
  }
}

function stop() {
  syncMainWorld(false);
  removeStyle();
  restoreHiddenElements();
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  if (ytAdTimer) {
    clearInterval(ytAdTimer);
    ytAdTimer = null;
  }
  ytHandlingAd = false;
  ytWasMuted = null;
}

// Listen for blocked pop-up/redirect events reported by inject.js (MAIN world).
document.addEventListener(
  'adshield-blocked',
  () => {
    if (enabled) bumpCosmetic(1);
  },
  true
);

// Load initial enabled state.
chrome.storage.local.get(['enabled'], (d) => {
  enabled = d.enabled !== false;
  if (enabled) start();
  else stop();
});

// React live to toggle changes from the popup.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && 'enabled' in changes) {
    enabled = changes.enabled.newValue !== false;
    if (enabled) start();
    else stop();
  }
});
