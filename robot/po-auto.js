// MKA PO CHECK – robot auto-process (GitHub Actions)
// Buka PO Check versi GitHub, login admin guna secret PO_ADMIN_PIN, kemudian proses semua PO baru
// (sorok harga + simpan clean copy) – sama macam tekan "⚡ Process all".
const { chromium } = require('playwright');

(async () => {
  const pin = process.env.PO_ADMIN_PIN;
  if (!pin) { console.log('Secret PO_ADMIN_PIN belum diset.'); process.exit(1); }
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('page error:', e.message));
  await page.goto('https://purchasedeptmka.github.io/MKA-/v2/pocheck.html?env=live&robot=1', { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => typeof run === 'function' && typeof processOne === 'function', null, { timeout: 90000 });
  const res = await page.evaluate(async (pin) => {
    await run('api_adminLogin', pin);
    ADMIN.pin = pin;
    const list = await run('api_adminList', pin);
    const out = { found: list.length, done: [], failed: [] };
    for (const it of list) {
      try { await processOne(it.id, false); out.done.push(it.po); }
      catch (e) { out.failed.push(it.po + ': ' + ((e && e.message) || e)); }
    }
    return out;
  }, pin);
  console.log('New PO found: ' + res.found);
  if (res.done.length) console.log('Processed: ' + res.done.join(', '));
  if (res.failed.length) { console.log('Failed: ' + res.failed.join(' | ')); }
  await browser.close();
  if (res.failed.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
