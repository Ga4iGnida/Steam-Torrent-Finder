// Fresh profile, synthetic Steam document and a synced source without a grant.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function main() {
  const root = path.resolve(__dirname, '..');
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium', headless: true,
    args: ['--disable-extensions-except=' + root, '--load-extension=' + root]
  });
  try {
    context.setDefaultTimeout(10000);
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    const extension = 'chrome-extension://' + new URL(worker.url()).host;
    const name = '<b id="unsafe-name">Example</b>';
    await worker.evaluate(async name => {
      await chrome.storage.sync.set({
        language: 'en',
        trackers: { custom1: {
          name, custom: true, enabled: true, group: 'regular',
          color: '#123456;background:red', searchUrl: 'https://tracker.invalid/search?q={q}'
        } }
      });
    }, name);
    const popup = await context.newPage();
    await popup.goto(extension + '/popup.html');
    await popup.locator('.grant').waitFor();
    assert.equal(await popup.locator('.tracker-name').textContent(), name);
    assert.equal(await popup.locator('.grant').textContent(), 'Allow access');
    await popup.locator('#lang-ru').click();
    await popup.getByText('Дать доступ', { exact: true }).waitFor();
    await popup.locator('#lang-en').click();
    await popup.getByText('Allow access', { exact: true }).waitFor();
    await popup.waitForFunction(async () => (await chrome.storage.sync.get('language')).language === 'en');

    const steam = await context.newPage();
    await steam.route('**/*', route => route.fulfill({
      contentType: 'text/html', body: '<h1 id="appHubAppName">Example Game</h1>'
    }));
    await steam.goto('https://store.steampowered.com/app/123/Example/');
    await steam.getByRole('button', { name: 'Search torrents' }).click();
    await steam.getByText('Allow access in extension settings', { exact: false }).waitFor();
    assert.equal(await steam.locator('.stf-badge').textContent(), name);
    assert.equal(await steam.locator('#unsafe-name').count(), 0);
    assert.equal(await steam.locator('.stf-badge').evaluate(el => el.style.background), '');
    await steam.locator('#stf-close').click();
    await steam.locator('#stf-overlay').waitFor({ state: 'detached' });
    console.log('Passed: MV3 worker, synced tracker, RU/EN, permission error, escaped name, close');
  } finally {
    await context.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
