const { chromium } = require('@playwright/test');
const path = require('path');
(async () => {
  const outDir = 'E:/dingtalk/workspace/zuoye/AI量化练习3/screenshots';
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:8000', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  await page.screenshot({ path: path.join(outDir, '01-ruyi-quant-home.png'), fullPage: true });
  const health = await page.request.get('http://127.0.0.1:8000/api/health');
  const body = await health.text();
  await page.setContent(`<html><head><meta charset="utf-8"><title>Health Check</title><style>body{font-family:Segoe UI,Arial,sans-serif;background:#f5f7fa;color:#132033;padding:40px}.box{max-width:900px;border:1px solid #d6dee8;background:#fff;border-radius:16px;padding:28px;box-shadow:0 16px 40px rgba(15,36,60,.12)}code{display:block;background:#eef5f6;border-radius:12px;padding:18px;white-space:pre-wrap;font-size:18px}</style></head><body><div class="box"><h1>Ruyi Quant Compass API Health</h1><p>GET http://127.0.0.1:8000/api/health</p><code>${body.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</code></div></body></html>`);
  await page.screenshot({ path: path.join(outDir, '02-api-health.png'), fullPage: true });
  await browser.close();
  console.log('SCREENSHOTS_DONE');
})().catch((err) => { console.error(err); process.exit(1); });


