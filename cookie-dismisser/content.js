// Known CMP reject/decline button selectors (highest confidence, fastest)
const CMP_REJECT_SELECTORS = [
  // OneTrust
  '#onetrust-reject-all-handler',
  '.ot-pc-refuse-all-handler',
  'button.onetrust-close-btn-handler[aria-label*="Close"]',

  // Cookiebot
  '#CybotCookiebotDialogBodyButtonDecline',
  '#CybotCookiebotDialogBodyLevelButtonLevelOptinDeclineAll',
  '#CybotCookiebotDialogBodyLevelButtonDecline',

  // Quantcast Choice
  '.qc-cmp2-summary-buttons button[mode="secondary"]',
  '.qc-cmp2-buttons-desktop button[mode="secondary"]',
  'button[aria-label="DISAGREE" i]',

  // Didomi
  '#didomi-notice-disagree-button',
  '.didomi-continue-without-agreeing',
  'button[data-testid="disagree-button"]',

  // TrustArc / TrustE
  '.truste-consent-required',
  '#truste-consent-required',
  '.pdynamicbutton .required',
  'a.call[data-testid="decline"]',

  // Google Funding Choices / Google & YouTube Consent
  '.fc-cta-do-not-consent',
  '.fc-button.fc-secondary-button',
  'form[action*="consent.google"] button[aria-label*="Reject" i]',
  'form[action*="consent.youtube"] button[aria-label*="Reject" i]',
  'button[jsname="tWT92d"]',

  // Sourcepoint
  'button.sp_choice_type_REJECT_ALL',
  'button.sp_choice_type_13',
  'button[title="Reject All" i]',
  'button[title="Reject" i]',

  // CookieYes
  '.cky-btn-reject',
  'button[data-cky-tag="reject-button"]',

  // Complianz
  '.cmplz-deny',
  'button.cmplz-btn.cmplz-deny',

  // Borlabs Cookie
  '._brlbs-refuse-btn',
  'a._brlbs-btn-refuse-all',

  // Klaro
  '.cm-btn-decline',
  'button.cn-decline',

  // Osano
  '.osano-cm-denyAll',
  '.osano-cm-deny',

  // Civic Cookie Control
  '#ccc-reject-settings',
  '#ccc-recommended-settings',

  // Usercentrics (light & shadow DOM)
  'button[data-testid="uc-deny-all-button"]',
  'button[data-testid="uc-reject-all-button"]',

  // Axeptio
  '#axeptio_btn_dismiss',

  // Iubenda
  '.iubenda-cs-reject-btn',
  'button.iubenda-cs-reject-btn',

  // Termly
  '[data-tid="banner-decline"]',
  'button[data-tid="banner-decline"]',

  // Cookie Information
  '.coi-banner__decline',
  '#declineButton',

  // HubSpot
  '#hs-eu-decline-button',

  // Shopify Privacy Banner
  '#shopify-pc__banner__btn-decline',

  // ConsentManager
  '#cmpbntnotxt',
  '.cmpboxbtnno',

  // Cookie Notice / WebToffee / GDPR Cookie Consent (WordPress)
  '#wt-cli-reject-btn',
  '.wt-cli-reject-btn',
  '#cn-refuse-cookie',
  '.moove-gdpr-infobar-reject-btn',
  '.cookie_action_close_header_reject',

  // Real Cookie Banner
  '.rcb-btn-decline',

  // Sirdata / Orejime / Tarteaucitron
  '.tarteaucitronCTAButton.tarteaucitronDeny',
  '.orejime-Button--decline',

  // Amazon / LinkedIn / Microsoft / GitHub / Generic standard hooks
  '#sp-cc-rejectall-link',
  'button[action-type="DENY"]',
  'button[data-testid="cookie-policy-dialog-decline-button"]',
  'button[data-testid="cookie-banner-reject"]',
  'button[data-testid="reject-all"]',
  'button[data-testid="reject-cookies"]',
  'button[data-testid="decline-cookies"]',
  'button[data-action="reject"]',
  'button[data-cookiefirst-action="reject"]',
  'button[data-consent="reject"]',
  '[id*="reject-all" i]',
  '[id*="decline-all" i]',
  '[class*="reject-all" i]',
  '[class*="decline-all" i]'
];

// Explicit cookie-specific reject phrases safe to match anywhere on a page
const GLOBAL_REJECT_PHRASES = [
  'reject all cookies',
  'decline all cookies',
  'refuse all cookies',
  'deny all cookies',
  'reject non-essential cookies',
  'reject optional cookies',
  'decline optional cookies',
  'use necessary cookies only',
  'only necessary cookies',
  'necessary cookies only',
  'essential cookies only',
  'only essential cookies',
  'accept necessary cookies only',
  'accept only necessary cookies',
  'accept only essential cookies',
  'continue without accepting',
  'reject cookies',
  'decline cookies',
  'refuse cookies',
  'deny cookies',
  'do not accept cookies',
  'reject non-essential',
  'decline non-essential'
];

// Ordered by priority (highest confidence first).
// Only matched inside a known cookie/consent banner container or consent iframe.
const SCOPED_REJECT_PHRASES = [
  // Strongest English phrases
  'reject all',
  'decline all',
  'refuse all',
  'deny all',
  'reject non-essential',
  'decline non-essential',
  'reject optional',
  'decline optional',
  'do not accept',
  'do not agree',
  'do not consent',
  'disagree',
  'continue without accepting',
  'continue without agreeing',
  'reject and close',
  'necessary only',
  'essential only',
  'only necessary',
  'only essential',
  'use necessary only',
  'accept necessary only',
  'accept only necessary',
  'accept essential only',
  'accept only essential',
  'save necessary only',
  'necessary cookies',
  'essential cookies',
  'opt out',

  // Common European languages
  'alle ablehnen',
  'alles ablehnen',
  'nur notwendige',
  'nur essentielle',
  'ablehnen',
  'tout refuser',
  'refuser tout',
  'continuer sans accepter',
  'refuser',
  'rechazar todo',
  'rechazar todas',
  'solo necesarias',
  'rechazar',
  'rifiuta tutto',
  'rifiuta tutti',
  'solo necessari',
  'rifiuta',
  'alles afwijzen',
  'alleen noodzakelijke',
  'afwijzen',
  'rejeitar tudo',
  'rejeitar todos',
  'rejeitar',
  'odrzuć wszystkie',
  'odrzuć',
  'avvisa alla',
  'afvis alle',
  'avvis',

  // Shorter fallbacks
  'i disagree',
  'i decline',
  'i reject',
  'no thanks',
  'no, thanks',
  'no, thank you',
  'reject',
  'decline',
  'refuse',
  'deny'
];

// Never click buttons matching these phrases (prevents clicking Accept by mistake)
const ACCEPT_BLOCKLIST = [
  'accept all',
  'allow all',
  'agree all',
  'agree to all',
  'enable all',
  'accept cookies',
  'accept and continue',
  'accept & continue',
  'yes, i agree',
  'i accept',
  'i agree',
  'got it',
  'ok, got it',
  'manage',
  'customize',
  'customise',
  'settings',
  'preferences',
  'more options',
  'learn more',
  'privacy policy',
  'cookie policy'
];

// High-confidence cookie/consent banner containers
const BANNER_SELECTORS = [
  '#onetrust-banner-sdk',
  '#onetrust-consent-sdk',
  '#CybotCookiebotDialog',
  '.qc-cmp2-container',
  '#didomi-host',
  '.didomi-popup-container',
  '#didomi-notice',
  '.sp-message-container',
  '[id^="sp_message_container_"]',
  '#usercentrics-root',
  '#truste-consent-track',
  '#consent_blackbar',
  '.fc-consent-root',
  '.fc-dialog-container',
  '.cky-consent-container',
  '.cky-modal',
  '.cmplz-cookiebanner',
  '#BorlabsCookieBox',
  '.osano-cm-window',
  '.osano-cm-dialog',
  '#ccc-module',
  '.iubenda-cs-container',
  '#iubenda-cs-banner',
  '#hs-eu-cookie-confirmation',
  '#shopify-pc__banner',
  '.cmpboxBG',
  '#cmpbox',
  '#cookie-law-info-bar',
  '#cookie-notice',
  '#cookiebanner',
  '#cookie-banner',
  '#cookie-consent',
  '#cookie-policy',
  '#gdpr-banner',
  '#gdpr-consent',
  '#cookieConsentContainer',
  '#cookie-popup',
  '#cookie-bar',
  '#consent-banner',
  '.cookie-banner',
  '.cookie-consent',
  '.cookie-notice',
  '.cookie-bar',
  '.cookie-popup',
  '.cookiebanner',
  '.cc-window',
  '.cc-banner',
  '.cc-dialog',
  '.gdpr-banner',
  '.gdpr-consent',
  '.consent-banner',
  '.consent-modal',
  '.consent-popup',
  '.consent-dialog',
  '[id*="cookie-banner" i]',
  '[id*="cookie-consent" i]',
  '[id*="cookieconsent" i]',
  '[id*="gdpr-banner" i]',
  '[class*="cookie-banner" i]',
  '[class*="cookie-consent" i]',
  '[class*="cookieconsent" i]',
  '[class*="consent-banner" i]',
  '[aria-label*="cookie" i]',
  '[aria-label*="consent" i]',
  '[aria-describedby*="cookie" i]',
  '[data-testid*="cookie-banner" i]',
  '[data-testid*="consent-banner" i]'
];

const OVERLAY_SELECTORS = [
  '#onetrust-pc-dark-filter',
  '.onetrust-pc-dark-filter',
  '.cookie-overlay',
  '.cmp-overlay',
  '.gdpr-overlay',
  '.didomi-overlay',
  '.fc-dialog-overlay',
  '.cky-overlay',
  '.qc-cmp2-ui-overlay',
  '[class*="cookie-overlay" i]',
  '[class*="consent-overlay" i]',
  '[class*="gdpr-overlay" i]'
];

const SCROLL_LOCK_CLASSES = [
  'onetrust-banner-open',
  'sp-message-open',
  'didomi-popup-open',
  'cky-modal-open',
  'qc-cmp2-no-scroll',
  'cmplz-blocked',
  'osano-cm-overflow-hidden'
];

const CONSENT_FRAME_HINT = /consent|cookie|gdpr|privacy|cmp|sourcepoint|sp_|quantcast|onetrust|didomi|trustarc|usercentrics|cookiebot|fundingchoices|iubenda|termly|osano|axeptio/i;
const CONSENT_TEXT_HINT = /\b(cookie|cookies|consent|gdpr|privacy preferences|tracking technologies|personal data|accept all)\b/i;

const isIframe = (() => {
  try {
    return window !== window.top;
  } catch {
    return true;
  }
})();

const clickedElements = new WeakSet();
const removedBanners = new WeakSet();

let enabled = false;
let storageLoaded = false;
let observerStarted = false;
let mutationTimer = null;
let retryTimers = [];
let didDismissSomething = false;

function normalizeText(value) {
  return (value || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function isVisible(el) {
  if (!el || !el.isConnected || el.disabled) return false;
  if (el.getAttribute('aria-disabled') === 'true') return false;

  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;

  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.pointerEvents === 'none') {
    return false;
  }
  if (parseFloat(style.opacity) === 0) return false;

  return true;
}

function safeClick(el) {
  if (!el || clickedElements.has(el)) return false;
  clickedElements.add(el);

  try {
    const rect = el.getBoundingClientRect();
    const eventInit = {
      bubbles: true,
      cancelable: true,
      composed: true,
      view: window,
      clientX: rect.left + rect.width / 2,
      clientY: rect.top + rect.height / 2
    };
    el.dispatchEvent(new PointerEvent('pointerdown', eventInit));
    el.dispatchEvent(new MouseEvent('mousedown', eventInit));
    el.dispatchEvent(new PointerEvent('pointerup', eventInit));
    el.dispatchEvent(new MouseEvent('mouseup', eventInit));
  } catch {
    // Ignore synthetic event errors and still perform native click
  }

  try {
    HTMLElement.prototype.click.call(el);
  } catch {
    try {
      el.click();
    } catch {
      return false;
    }
  }

  didDismissSomething = true;
  return true;
}

// Collect all roots (document + open shadow roots, capped depth)
function getSearchRoots(maxDepth = 5) {
  const roots = [document];
  const visited = new Set([document]);

  function walk(root, depth) {
    if (depth >= maxDepth) return;
    let nodes;
    try {
      nodes = root.querySelectorAll('*');
    } catch {
      return;
    }
    for (let i = 0; i < nodes.length; i++) {
      const sr = nodes[i].shadowRoot;
      if (sr && !visited.has(sr)) {
        visited.add(sr);
        roots.push(sr);
        walk(sr, depth + 1);
      }
    }
  }

  walk(document, 0);
  return roots;
}

function queryAllDeep(selector, roots) {
  const results = [];
  for (const root of roots) {
    try {
      const list = root.querySelectorAll(selector);
      for (let i = 0; i < list.length; i++) {
        results.push(list[i]);
      }
    } catch {
      // Ignore invalid selector in older contexts
    }
  }
  return results;
}

function isConsentIframe() {
  if (!isIframe) return false;
  if (CONSENT_FRAME_HINT.test(window.location.href)) return true;
  const bodyText = document.body ? (document.body.innerText || '').slice(0, 1500) : '';
  return CONSENT_TEXT_HINT.test(bodyText);
}

function isSafeToRemove(el) {
  if (!el || !el.isConnected || removedBanners.has(el)) return false;
  const tag = el.tagName;
  if (tag === 'HTML' || tag === 'BODY' || tag === 'MAIN' || tag === 'ARTICLE') return false;
  // Never remove a container that holds almost all of the page's text
  const bodyLen = document.body ? (document.body.innerText || '').length : 0;
  const elLen = (el.innerText || '').length;
  if (bodyLen > 1200 && elLen > bodyLen * 0.8) return false;
  return true;
}

function unlockScroll() {
  if (!didDismissSomething) return;
  if (document.documentElement) {
    if (window.getComputedStyle(document.documentElement).overflow === 'hidden') {
      document.documentElement.style.overflow = '';
    }
    SCROLL_LOCK_CLASSES.forEach(cls => document.documentElement.classList.remove(cls));
  }
  if (document.body) {
    const bodyStyle = window.getComputedStyle(document.body);
    if (bodyStyle.overflow === 'hidden') {
      document.body.style.overflow = '';
    }
    if (bodyStyle.position === 'fixed') {
      document.body.style.position = '';
    }
    SCROLL_LOCK_CLASSES.forEach(cls => document.body.classList.remove(cls));
  }
}

function removeBannersAndOverlays(roots) {
  const bannerQuery = BANNER_SELECTORS.join(',');
  const overlayQuery = OVERLAY_SELECTORS.join(',');

  for (const el of queryAllDeep(overlayQuery, roots)) {
    if (isSafeToRemove(el)) {
      removedBanners.add(el);
      el.remove();
      didDismissSomething = true;
    }
  }

  for (const el of queryAllDeep(bannerQuery, roots)) {
    if (isSafeToRemove(el) && isVisible(el)) {
      const text = (el.innerText || '').trim();
      if (text.length === 0 || CONSENT_TEXT_HINT.test(text) || el.id.toLowerCase().includes('cookie') || el.id.toLowerCase().includes('onetrust') || el.id.toLowerCase().includes('cybot')) {
        removedBanners.add(el);
        el.remove();
        didDismissSomething = true;
      }
    }
  }

  unlockScroll();
}

function getButtonLabels(el) {
  return [
    normalizeText(el.innerText || el.textContent),
    normalizeText(el.getAttribute('aria-label')),
    normalizeText(el.getAttribute('title')),
    normalizeText(el.getAttribute('value'))
  ].filter(Boolean);
}

function isBlockedLabel(labels) {
  return labels.some(text => ACCEPT_BLOCKLIST.some(bad => text === bad || text.startsWith(bad)));
}

function findBestButtonByPhrases(buttons, phrases) {
  for (const phrase of phrases) {
    for (const btn of buttons) {
      if (clickedElements.has(btn) || !isVisible(btn)) continue;
      const labels = getButtonLabels(btn);
      if (labels.length === 0 || isBlockedLabel(labels)) continue;
      // Exact match first, then short prefix match (avoids matching long paragraphs)
      if (labels.some(t => t === phrase || (t.length <= phrase.length + 18 && t.startsWith(phrase)))) {
        return btn;
      }
    }
  }
  return null;
}

const CLICKABLE_SELECTOR = 'button, a, [role="button"], input[type="button"], input[type="submit"]';

function tryDismiss(allowFallbackRemove = false) {
  if (!enabled || !storageLoaded || !document.documentElement) return false;

  const roots = getSearchRoots();

  // Layer 1: Direct CMP reject button selectors (light + shadow DOM)
  const cmpButtons = queryAllDeep(CMP_REJECT_SELECTORS.join(','), roots);
  for (const btn of cmpButtons) {
    if (!clickedElements.has(btn) && isVisible(btn)) {
      if (safeClick(btn)) {
        setTimeout(() => removeBannersAndOverlays(getSearchRoots()), 500);
        return true;
      }
    }
  }

  // Layer 2A: Scoped phrase match inside known cookie/consent containers
  const bannerContainers = queryAllDeep(BANNER_SELECTORS.join(','), roots).filter(isVisible);
  for (const container of bannerContainers) {
    const buttons = [];
    const subRoots = [container];
    if (container.shadowRoot) subRoots.push(container.shadowRoot);
    for (const sr of subRoots) {
      try {
        buttons.push(...sr.querySelectorAll(CLICKABLE_SELECTOR));
      } catch {
        // Ignore
      }
    }
    const match = findBestButtonByPhrases(buttons, SCOPED_REJECT_PHRASES);
    if (match && safeClick(match)) {
      setTimeout(() => removeBannersAndOverlays(getSearchRoots()), 500);
      return true;
    }
  }

  // Layer 2B: If inside a consent iframe, scan clickable elements in the iframe
  if (isConsentIframe()) {
    const frameButtons = queryAllDeep(CLICKABLE_SELECTOR, roots);
    const match = findBestButtonByPhrases(frameButtons, SCOPED_REJECT_PHRASES);
    if (match && safeClick(match)) {
      setTimeout(() => removeBannersAndOverlays(getSearchRoots()), 500);
      return true;
    }
  }

  // Layer 2C: Explicit cookie-specific reject phrases anywhere on the page
  const allButtons = queryAllDeep(CLICKABLE_SELECTOR, roots);
  const globalMatch = findBestButtonByPhrases(allButtons, GLOBAL_REJECT_PHRASES);
  if (globalMatch && safeClick(globalMatch)) {
    setTimeout(() => removeBannersAndOverlays(getSearchRoots()), 500);
    return true;
  }

  // Layer 3: Fallback removal for banners with no usable reject button
  if (allowFallbackRemove && bannerContainers.length > 0) {
    removeBannersAndOverlays(roots);
    return true;
  }

  return false;
}

const observer = new MutationObserver(() => {
  if (!enabled || !storageLoaded) return;
  if (mutationTimer) return;
  mutationTimer = setTimeout(() => {
    mutationTimer = null;
    tryDismiss(false);
  }, 150);
});

function startObserving() {
  if (observerStarted || !document.documentElement) return;
  observer.observe(document.documentElement, { childList: true, subtree: true });
  observerStarted = true;
}

function stopObserving() {
  if (observerStarted) {
    observer.disconnect();
    observerStarted = false;
  }
  if (mutationTimer) {
    clearTimeout(mutationTimer);
    mutationTimer = null;
  }
  retryTimers.forEach(clearTimeout);
  retryTimers = [];
}

function scheduleRetries() {
  retryTimers.forEach(clearTimeout);
  retryTimers = [];
  const schedule = [
    { delay: 300, fallback: false },
    { delay: 900, fallback: false },
    { delay: 2000, fallback: false },
    { delay: 3500, fallback: true },
    { delay: 6000, fallback: false },
    { delay: 10000, fallback: true },
    { delay: 15000, fallback: true }
  ];
  for (const step of schedule) {
    const id = setTimeout(() => tryDismiss(step.fallback), step.delay);
    retryTimers.push(id);
  }
}

function activate() {
  startObserving();
  tryDismiss(false);
  scheduleRetries();
}

chrome.storage.sync.get('enabled', d => {
  enabled = d.enabled !== false;
  storageLoaded = true;
  if (enabled) {
    activate();
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && 'enabled' in changes) {
    enabled = changes.enabled.newValue !== false;
    if (enabled) {
      activate();
    } else {
      stopObserving();
    }
  }
});
