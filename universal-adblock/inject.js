// Universal AdShield - MAIN World Script
// Runs in the page's JavaScript context so window.open, programmatic
// anchor clicks, and redirect/pop-under hijackers are actually blocked.
(() => {
  if (window.__adshieldMainInstalled) return;
  window.__adshieldMainInstalled = true;

  let enabled = true;
  let lastTrustedGesture = 0;

  const POPUP_AD_HOST_RE = /(^|\.)(popads\.net|propellerads\.com|exoclick\.com|juicyads\.com|adcash\.com|popcash\.net|clickadu\.com|adsterra\.com|zeropark\.com|trafficjunky\.com|hilltopads\.net|onclickmax\.com|adnium\.com|adskeeper\.com|clickaine\.com|popmyads\.com|popunder\.net|ad-maven\.com|admaven\.com|monetag\.com|richpush\.co|richads\.com|pushground\.com|evadav\.com|galaksion\.com|kadam\.net|rollerads\.com|trafficstars\.com|trafficfactory\.biz|plugrush\.com|ero-advertising\.com|realsrv\.com|magsrv\.com|tsyndicate\.com|pemsrv\.com|highperformanceformat\.com|effectivegatecpm\.com|topcreativeformat\.com|profitabledisplaynetwork\.com|profitablecpmrate\.com|alwingulla\.com|whecloud\.com|bidvertiser\.com|yllix\.com|revenuehits\.com|onclickalgo\.com|onclickperformance\.com|onclicksuper\.com|pushance\.com|deloplen\.com|oerndy\.com|oclasrv\.com|exosrv\.com|doubleclick\.net|googlesyndication\.com|googleadservices\.com|taboola\.com|outbrain\.com|mgid\.com|revcontent\.com)$/i;

  function reportBlocked() {
    try {
      document.dispatchEvent(new CustomEvent('adshield-blocked'));
    } catch (e) {}
  }

  function isAdUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return false;
    try {
      const parsed = new URL(rawUrl, location.href);
      return POPUP_AD_HOST_RE.test(parsed.hostname);
    } catch (e) {
      return false;
    }
  }

  function isCrossOrigin(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return false;
    try {
      const parsed = new URL(rawUrl, location.href);
      return parsed.origin !== location.origin;
    } catch (e) {
      return false;
    }
  }

  function syncStateFromDom() {
    const attr = document.documentElement && document.documentElement.dataset.adshieldState;
    if (attr === 'off') enabled = false;
    else if (attr === 'on') enabled = true;
  }

  document.addEventListener(
    'adshield-state',
    (e) => {
      if (e && e.detail && typeof e.detail.enabled === 'boolean') {
        enabled = e.detail.enabled;
      }
    },
    true
  );

  // Track genuine user gestures (click, pointerdown, keydown).
  ['click', 'pointerdown', 'keydown'].forEach((evt) => {
    document.addEventListener(
      evt,
      (e) => {
        if (e.isTrusted) lastTrustedGesture = Date.now();
      },
      true
    );
  });

  function hasRecentGesture() {
    return Date.now() - lastTrustedGesture < 1000;
  }

  // Override window.open in the real page context.
  const nativeOpen = window.open;
  if (typeof nativeOpen === 'function') {
    window.open = function (...args) {
      syncStateFromDom();
      if (!enabled) return nativeOpen.apply(window, args);

      const targetUrl = args[0] ? String(args[0]) : '';
      if (targetUrl && isAdUrl(targetUrl)) {
        reportBlocked();
        return null;
      }
      if (!hasRecentGesture()) {
        reportBlocked();
        return null;
      }
      return nativeOpen.apply(window, args);
    };
  }

  // Intercept synthetic / off-gesture anchor .click() pop-unders.
  const nativeAnchorClick = HTMLAnchorElement.prototype.click;
  if (typeof nativeAnchorClick === 'function') {
    HTMLAnchorElement.prototype.click = function (...args) {
      syncStateFromDom();
      if (!enabled) return nativeAnchorClick.apply(this, args);

      const href = this.getAttribute('href') || this.href || '';
      if (href && isAdUrl(href)) {
        reportBlocked();
        return;
      }
      if (
        this.target === '_blank' &&
        href &&
        isCrossOrigin(href) &&
        !hasRecentGesture()
      ) {
        reportBlocked();
        return;
      }
      return nativeAnchorClick.apply(this, args);
    };
  }

  // Block clicks on known ad-network links and full-screen invisible overlay hijackers.
  document.addEventListener(
    'click',
    (e) => {
      syncStateFromDom();
      if (!enabled) return;

      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;

      const link = target.closest('a[href]');
      if (link && isAdUrl(link.href)) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        reportBlocked();
        return;
      }

      // Detect invisible full-viewport click-hijack overlays (common pop-under trick).
      const tag = target.tagName;
      if (e.isTrusted && (tag === 'DIV' || tag === 'A' || tag === 'SPAN')) {
        try {
          const style = window.getComputedStyle(target);
          const pos = style.position;
          const z = parseInt(style.zIndex, 10) || 0;
          const opacity = parseFloat(style.opacity);
          if ((pos === 'fixed' || pos === 'absolute') && z >= 9999) {
            const rect = target.getBoundingClientRect();
            const coversMost =
              rect.width >= window.innerWidth * 0.8 &&
              rect.height >= window.innerHeight * 0.8;
            const hasNoText = !target.textContent || target.textContent.trim().length === 0;
            const isTransparent =
              opacity === 0 ||
              style.backgroundColor === 'rgba(0, 0, 0, 0)' ||
              style.backgroundColor === 'transparent';
            if (coversMost && hasNoText && isTransparent && !target.querySelector('input, button, video, iframe')) {
              e.preventDefault();
              e.stopPropagation();
              e.stopImmediatePropagation();
              target.remove();
              reportBlocked();
            }
          }
        } catch (err) {}
      }
    },
    true
  );
  // --- YouTube ad-placement stripping (MAIN world) ---
  // YouTube serves video ads from the same googlevideo.com domain as real videos,
  // so domain blocking alone cannot stop them. Removing ad metadata from player
  // responses prevents most pre-roll and mid-roll video ads from starting.
  const isYouTube = /(^|\.)youtube\.com$/i.test(location.hostname);
  const YT_AD_KEYS = ['adPlacements', 'playerAds', 'adSlots', 'adBreakHeartbeatParams'];

  function stripYouTubeAds(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    let stripped = false;
    for (let i = 0; i < YT_AD_KEYS.length; i++) {
      const k = YT_AD_KEYS[i];
      if (k in obj) {
        if (k === 'adPlacements' || k === 'playerAds' || k === 'adSlots') {
          obj[k] = [];
        } else {
          delete obj[k];
        }
        stripped = true;
      }
    }
    if (stripped) reportBlocked();
    return obj;
  }

  if (isYouTube) {
    // Strip initial inline player response as soon as it is assigned.
    try {
      let currentYtPlayerResp = window.ytInitialPlayerResponse;
      if (currentYtPlayerResp && enabled) stripYouTubeAds(currentYtPlayerResp);
      Object.defineProperty(window, 'ytInitialPlayerResponse', {
        configurable: true,
        enumerable: true,
        get() {
          return currentYtPlayerResp;
        },
        set(val) {
          syncStateFromDom();
          currentYtPlayerResp = enabled && val && typeof val === 'object' ? stripYouTubeAds(val) : val;
        }
      });
    } catch (e) {}

    // Strip ad fields from fetch() JSON responses (SPA navigations to /youtubei/v1/player).
    const nativeJson = Response.prototype.json;
    Response.prototype.json = function (...args) {
      return nativeJson.apply(this, args).then((data) => {
        try {
          syncStateFromDom();
          if (enabled && this.url && this.url.includes('/youtubei/v1/player') && data && typeof data === 'object') {
            stripYouTubeAds(data);
          }
        } catch (e) {}
        return data;
      });
    };

    // Strip ad fields from JSON.parse when a YouTube player payload is decoded.
    const nativeParse = JSON.parse;
    JSON.parse = function (...args) {
      const result = nativeParse.apply(this, args);
      try {
        if (
          enabled &&
          result &&
          typeof result === 'object' &&
          ('adPlacements' in result || 'playerAds' in result || 'adSlots' in result)
        ) {
          stripYouTubeAds(result);
        }
      } catch (e) {}
      return result;
    };
  }
})();
