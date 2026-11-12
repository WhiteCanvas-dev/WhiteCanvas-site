// 使い方: node cdp-shot.mjs <port> <urlの部分一致> <出力ファイル> [scriptFile]
// driver.mjs が扱わない別ウィンドウ（ビューアー等）の CDP ターゲットに直接つなぎ、JS を評価してからスクリーンショットを撮る
import fs from 'node:fs';
const [port, match, out, scriptFile] = process.argv.slice(2);
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const t = targets.find(x => x.type === 'page' && x.url.includes(match));
if (!t) { console.error('target not found', targets.map(x => x.url)); process.exit(1); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map();
ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
if (scriptFile) {
  const expr = fs.readFileSync(scriptFile, 'utf8');
  const r = await send('Runtime.evaluate', { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true });
  console.log(JSON.stringify(r.result?.result?.value ?? r.result?.exceptionDetails ?? r));
}
if (out) {
  const jpeg = out.endsWith('.jpg');
  // 最大化したウィンドウがほかのウィンドウの裏にあると、Page.captureScreenshot は返ってこない
  // （実際の画面は正しく描かれている。本体の T169 の調査で分かった）。撮る前に前面へ出し、
  // それでも返らなければ待ち続けずに理由を出して終わる
  await send('Page.bringToFront');
  const TIMEOUT_MS = 15000;
  const shot = send('Page.captureScreenshot', jpeg ? { format: 'jpeg', quality: 85 } : { format: 'png' });
  const r = await Promise.race([shot, new Promise((res) => setTimeout(() => res(null), TIMEOUT_MS))]);
  if (!r || !r.result?.data) {
    console.error(`screenshot did not return within ${TIMEOUT_MS / 1000}s. ウィンドウが裏に隠れていないか確認する（win/fg.ps1 で前面に出すか、win/screencap.ps1 で OS の画面から撮る）`);
    ws.close();
    process.exit(2);
  }
  fs.writeFileSync(out, Buffer.from(r.result.data, 'base64'));
  console.log('saved', out);
}
ws.close();
