# Steam Torrent Finder

## 1.1.0

- Isolate concurrent searches and mirror races. Cancel requests, response reads and retry delays when a panel closes.
- Require explicit site access for custom sources, preserve synced settings and omit cookies on every custom request.
- Keep diagnostics for blocked, unknown and unavailable sources visible in English and Russian. Escape tracker names in error views.
- Support a custom test query and distinguish empty results from unrecognized pages.
- Add a test-only GitHub Actions workflow, Chromium coverage and the MIT license.

### Upgrade from 1.0.0

Update the existing extension in place and refresh open Steam pages. Open the popup and grant access to any saved sites marked **Allow access**. No re-entry of tracker settings is required.

### Packaging

The manifest already contains 1.1.0. For a future manual release from main, select **current** in the Release workflow to package that version without incrementing it. Extension CI never publishes.
