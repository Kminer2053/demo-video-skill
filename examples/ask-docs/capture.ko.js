// capture.ko.js — 한글 자막 버전. assets/demo.ko.gif 를 만든 실제 캡처 씬.
// "지식검색" 데모 앱(app.ko.html)을 조작하며 오버레이를 코드로 굽고, LLM 대기를 감지해 { waitMs, webm } 를 출력한다.
//   npm i playwright-core
//   python3 -m http.server 4599     # http://localhost:4599/app.ko.html
//   APP=http://localhost:4599/app.ko.html node capture.ko.js
// Chrome은 자동 탐지(macOS/Linux/Windows). CHROME_PATH 로 덮어쓸 수 있다.
const SCR = __dirname;
const { chromium } = require(SCR + '/node_modules/playwright-core');
const fs = require('fs');
const OUT = SCR + '/clips_raw';
fs.mkdirSync(OUT, { recursive: true });
const APP = process.env.APP || 'http://localhost:4599/app.ko.html';
const LABEL = '지식검색 · AI 검색';
const sleep = ms => new Promise(r => setTimeout(r, ms));

function resolveChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const candidates = ({
    darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
             '/Applications/Chromium.app/Contents/MacOS/Chromium',
             '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'],
    linux:  ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium',
             '/usr/bin/chromium-browser', '/snap/bin/chromium', '/usr/bin/microsoft-edge'],
    win32:  ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
             'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
             (process.env.LOCALAPPDATA || '') + '\\Google\\Chrome\\Application\\chrome.exe'],
  })[process.platform] || [];
  for (const p of candidates) { try { if (p && fs.existsSync(p)) return p; } catch (_) {} }
  return null;
}

(async () => {
  const executablePath = resolveChrome();
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true, args: ['--no-sandbox', '--force-color-profile=srgb'],
  });
  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1,
    recordVideo: { dir: OUT, size: { width: 1920, height: 1080 } },
  });
  const page = await ctx.newPage();
  await page.goto(APP, { waitUntil: 'networkidle', timeout: 60000 });

  // ── 오버레이는 <html> 직속 — body 줌에 영향받지 않는다 ──
  await page.evaluate((label) => {
    const html = document.documentElement;
    const mk = (id) => { const d = document.createElement('div'); d.id = id; html.appendChild(d); return d; };
    mk('__cap'); const lbl = mk('__lbl'); lbl.textContent = label; mk('__cur');
    const st = document.createElement('style');
    st.textContent = `
      #__cap{position:fixed;left:50%;bottom:54px;transform:translateX(-50%);background:rgba(15,18,28,.85);color:#fff;font:600 30px/1.45 'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',-apple-system,sans-serif;padding:16px 34px;border-radius:12px;z-index:2147483646;max-width:80%;text-align:center;opacity:0;transition:opacity .35s;box-shadow:0 8px 28px rgba(0,0,0,.35)}
      #__cap.on{opacity:1}
      #__lbl{position:fixed;left:36px;bottom:36px;background:rgba(37,99,235,.95);color:#fff;font:700 24px 'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',-apple-system,sans-serif;padding:9px 18px;border-radius:9px;z-index:2147483646}
      #__cur{position:fixed;left:960px;top:540px;width:30px;height:30px;z-index:2147483647;pointer-events:none;transition:left .7s cubic-bezier(.4,0,.2,1),top .7s cubic-bezier(.4,0,.2,1);background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M5 2l15 9-7 1 4 8-3 1-4-8-5 5z' fill='black' stroke='white' stroke-width='1.4'/></svg>") no-repeat;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}
      body{transition:transform .8s cubic-bezier(.4,0,.2,1)}
    `;
    html.appendChild(st);
    window.__cap = (t) => { const c = document.getElementById('__cap'); c.textContent = t; c.classList.add('on'); };
    window.__capOff = () => document.getElementById('__cap').classList.remove('on');
    window.__cur = (x, y) => { const c = document.getElementById('__cur'); c.style.left = (x - 5) + 'px'; c.style.top = (y - 3) + 'px'; };
    window.__zoom = (s, ox, oy) => { document.body.style.transformOrigin = ox + 'px ' + oy + 'px'; document.body.style.transform = 'scale(' + s + ')'; };
    window.__unzoom = () => { document.body.style.transform = 'none'; };
  }, LABEL);

  const box = async (sel) => page.evaluate((sel) => {
    const el = document.querySelector(sel); if (!el) return null;
    const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, sel);
  const moveClick = async (p) => { if (!p) return; await page.evaluate(({ x, y }) => window.__cur(x, y), p); await sleep(800); await page.mouse.click(p.x, p.y); await sleep(350); };

  // ════════ SEQUENCE ════════
  let waitMs = 0;
  await page.evaluate(() => window.__cur(960, 620));
  await page.evaluate(() => window.__cap('로컬 앱 하나로 완성형 데모 영상을, 전부 코드로')); await sleep(2800);

  const q = await box('#q');
  await page.evaluate(({ x, y }) => window.__cur(x, y), q); await sleep(750);
  await page.mouse.click(q.x, q.y); await sleep(300);
  await page.evaluate(() => window.__cap('가짜 커서와 실제 타이핑, 화면 녹화 앱은 없다'));
  await page.type('#q', '연간 요금제 환불 정책이 어떻게 되나요?', { delay: 55 }); await sleep(700);

  const tSubmit = Date.now();
  await moveClick(await box('#ask'));
  await page.evaluate(() => window.__cap('AI가 분석하는 중…'));
  await page.waitForFunction(() => {
    const a = document.getElementById('answer');
    return a && getComputedStyle(a).display === 'block';
  }, { timeout: 30000 });
  waitMs = Date.now() - tSubmit;                 // ← ffmpeg 배속 구간 산정 근거
  await sleep(600);

  await page.evaluate(() => window.__cap('LLM 대기는 ffmpeg로 6–9배 자동 압축')); await sleep(2400);
  const card = await box('.card');
  await page.evaluate(({ y }) => window.__zoom(1.32, document.body.clientWidth * 0.55, y - 30), card); await sleep(2600);
  await page.evaluate(() => window.__cap('커서·줌·자막까지, 전부 프레임에 코드로')); await sleep(2600);
  await page.evaluate(() => window.__unzoom()); await sleep(900);

  await page.evaluate(() => window.__cap('스킬 하나로, 모든 코딩 에이전트에서')); await sleep(2200);
  await page.evaluate(() => window.__capOff()); await sleep(800);
  // ════════ END ════════

  await ctx.close();                             // ★ browser.close() 보다 먼저 — webm flush
  await browser.close();
  const webm = fs.readdirSync(OUT).filter(f => f.endsWith('.webm')).map(f => OUT + '/' + f).sort();
  console.log(JSON.stringify({ waitMs, webm: webm[webm.length - 1] }));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
