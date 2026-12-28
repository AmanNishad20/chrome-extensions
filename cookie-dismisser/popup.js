const toggle = document.getElementById('toggle');
const statusEl = document.getElementById('status');
const dotEl = document.getElementById('dot');
const statusText = document.getElementById('status-text');

chrome.storage.sync.get('enabled', d => {
  const on = d.enabled !== false;
  toggle.checked = on;
  updateUI(on);
});

toggle.addEventListener('change', () => {
  const on = toggle.checked;
  chrome.storage.sync.set({ enabled: on });
  updateUI(on);
});

function updateUI(on) {
  statusEl.className = 'status' + (on ? '' : ' off');
  dotEl.className = 'dot' + (on ? '' : ' off');
  statusText.textContent = on ? 'Active on all websites' : 'Disabled — banners will show';
}
