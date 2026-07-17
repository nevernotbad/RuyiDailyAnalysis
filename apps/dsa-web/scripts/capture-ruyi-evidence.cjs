const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
(async () => {
  const outDir = 'E:/dingtalk/workspace/zuoye/AI量化练习3/screenshots';
  const evidence = fs.readFileSync('D:/ai/RuyiDailyAnalysis/docs/siliconflow_llm_call_evidence.json', 'utf8');
  const escaped = evidence.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  await page.setContent(`<html><head><meta charset="utf-8"><title>LLM Evidence</title><style>body{font-family:Segoe UI,Arial,sans-serif;background:#08111f;color:#e8f0ff;padding:40px}.box{max-width:1000px;border:1px solid rgba(47,213,190,.4);background:#0d1728;border-radius:18px;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,.35)}h1{margin-top:0;color:#2fd5be}.meta{color:#9fb1c9}pre{background:#111d31;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:20px;white-space:pre-wrap;font-size:17px;line-height:1.55}</style></head><body><div class="box"><h1>SiliconFlow LLM 调用脱敏证据</h1><p class="meta">文件：D:/ai/RuyiDailyAnalysis/docs/siliconflow_llm_call_evidence.json</p><pre>${escaped}</pre></div></body></html>`);
  await page.screenshot({ path: path.join(outDir, '03-llm-evidence-redacted.png'), fullPage: true });
  await browser.close();
  console.log('EVIDENCE_SCREENSHOT_DONE');
})().catch((err) => { console.error(err); process.exit(1); });
