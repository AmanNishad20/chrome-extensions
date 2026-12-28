# Chrome Extensions

A small collection of privacy-focused Chrome extensions built with Manifest V3.

## Extensions

### Cookie Consent Dismisser

Automatically detects and dismisses cookie consent banners, with support for iframes and shadow DOM.

- Attempts to reject optional or non-essential cookies
- Dismisses or removes banners when no reject action is available
- Runs across all websites
- Includes an extension popup with an enable/disable switch

Source: [`cookie-dismisser`](cookie-dismisser)

### Universal AdShield

Blocks advertising, trackers, pop-ups, redirects, and on-page ad elements across websites.

- Declarative network request rules
- Cosmetic element blocking
- Pop-up and redirect protection
- YouTube ad filtering
- Live network and on-page block counters
- Includes an extension popup with an enable/disable switch and reset control

Source: [`universal-adblock`](universal-adblock)

## Installation

These extensions are not published in the Chrome Web Store and must be loaded unpacked.

1. Clone or download this repository.
2. Open `chrome://extensions/` in Chrome or a compatible Chromium browser.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select either `cookie-dismisser` or `universal-adblock`.
6. Pin the extension from the Chrome toolbar if desired.

Repeat the load step for each extension you want to use.

## Usage

Open an extension's toolbar popup to enable or disable it.

Universal AdShield also displays separate network and on-page block counts. Use **Reset** in its popup to clear the counters.

## Permissions

The extensions request only the permissions declared in their manifests:

- **Cookie Consent Dismisser:** `storage` and access to web pages for its content script.
- **Universal AdShield:** `storage`, `declarativeNetRequest`, `declarativeNetRequestFeedback`, and access to web pages.

## Privacy

These extensions operate locally in the browser. They use Chrome storage for settings and block counters. No analytics or external account services are included.

## Development

Each directory is an independent extension:

```text
cookie-dismisser/
  manifest.json
  content.js
  popup.html
  popup.js
  icons/

universal-adblock/
  manifest.json
  background.js
  content.js
  inject.js
  popup.html
  popup.js
  rules.json
  icons/
```

After editing an extension, open `chrome://extensions/` and click **Reload** for that extension.

## License

Released under the [MIT License](LICENSE).
