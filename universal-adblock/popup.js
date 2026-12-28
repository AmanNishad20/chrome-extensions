const toggle = document.getElementById('toggle');
const statusEl = document.getElementById('status');
const dotEl = document.getElementById('dot');
const statusText = document.getElementById('status-text');
const totalCount = document.getElementById('totalCount');
const networkCount = document.getElementById('networkCount');
const cosmeticCount = document.getElementById('cosmeticCount');
const resetBtn = document.getElementById('resetBtn');

function refreshCounts() {
  chrome.storage.local.get(['blockedNetwork', 'blockedCosmetic'], (d) => {
    const net = d.blockedNetwork || 0;
    const cos = d.blockedCosmetic || 0;
    totalCount.textContent = net + cos;
    networkCount.textContent = `Network: ${net}`;
    cosmeticCount.textContent = `On-page: ${cos}`;
  });
}

chrome.storage.local.get(['enabled'], (d) => {
  const on = d.enabled !== false;
  toggle.checked = on;
  updateUI(on);
  refreshCounts();
});

// Keep the popup live if counts change while it's open
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if ('blockedNetwork' in changes || 'blockedCosmetic' in changes) {
    refreshCounts();
  }
});

toggle.addEventListener('change', () => {
  const on = toggle.checked;
  updateUI(on);
  // Reset counters every time the extension is switched off or back on.
  totalCount.textContent = 0;
  networkCount.textContent = 'Network: 0';
  cosmeticCount.textContent = 'On-page: 0';
  chrome.runtime.sendMessage({ type: 'TOGGLE', enabled: on });
});

resetBtn.addEventListener('click', () => {
  totalCount.textContent = 0;
  networkCount.textContent = 'Network: 0';
  cosmeticCount.textContent = 'On-page: 0';
  chrome.runtime.sendMessage({ type: 'RESET_COUNT' });
});

function updateUI(on) {
  statusEl.className = 'status' + (on ? '' : ' off');
  dotEl.className = 'dot' + (on ? '' : ' off');
  statusText.textContent = on ? 'Active on all websites' : 'Disabled — ads will show';
}
