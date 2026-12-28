const RULESET_ID = 'ruleset_1';

function applyEnabledState(enabled) {
  const opts = enabled
    ? { enableRulesetIds: [RULESET_ID] }
    : { disableRulesetIds: [RULESET_ID] };
  return chrome.declarativeNetRequest.updateEnabledRulesets(opts).catch(() => {});
}

function initState() {
  chrome.storage.local.get(['enabled', 'blockedNetwork', 'blockedCosmetic'], (d) => {
    const enabled = d.enabled !== false;
    applyEnabledState(enabled);
    const updates = {};
    if (d.blockedNetwork === undefined) updates.blockedNetwork = 0;
    if (d.blockedCosmetic === undefined) updates.blockedCosmetic = 0;
    if (Object.keys(updates).length) chrome.storage.local.set(updates);
  });
}

chrome.runtime.onInstalled.addListener(initState);
chrome.runtime.onStartup.addListener(initState);

// Batch network block increments to prevent race conditions when
// multiple requests are blocked simultaneously.
let pendingNetwork = 0;
let networkFlushTimer = null;

function bumpNetwork(n = 1) {
  pendingNetwork += n;
  if (networkFlushTimer) return;
  networkFlushTimer = setTimeout(() => {
    const toAdd = pendingNetwork;
    pendingNetwork = 0;
    networkFlushTimer = null;
    if (!toAdd) return;
    chrome.storage.local.get(['blockedNetwork'], (d) => {
      chrome.storage.local.set({ blockedNetwork: (d.blockedNetwork || 0) + toAdd });
    });
  }, 350);
}

// NOTE: onRuleMatchedDebug only fires for extensions loaded unpacked
// with Developer Mode on — this is a Chrome platform restriction.
// Cosmetic + pop-up/redirect counts (from content scripts) work everywhere.
if (chrome.declarativeNetRequest.onRuleMatchedDebug) {
  chrome.declarativeNetRequest.onRuleMatchedDebug.addListener(() => {
    bumpNetwork(1);
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'TOGGLE') {
    pendingNetwork = 0;
    applyEnabledState(msg.enabled).then(() => {
      chrome.storage.local.set(
        { enabled: msg.enabled, blockedNetwork: 0, blockedCosmetic: 0 },
        () => sendResponse({ ok: true })
      );
    });
    return true;
  }
  if (msg.type === 'RESET_COUNT') {
    pendingNetwork = 0;
    chrome.storage.local.set(
      { blockedNetwork: 0, blockedCosmetic: 0 },
      () => sendResponse({ ok: true })
    );
    return true;
  }
  return false;
});
