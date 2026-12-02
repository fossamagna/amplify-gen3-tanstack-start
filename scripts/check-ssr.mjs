// Usage: node scripts/check-ssr.mjs <baseUrl>
// SSR されたマーカーが HTML に含まれ、JS アセットが取得できることを確認する。
const baseUrl = process.argv[2];
if (!baseUrl) {
  console.error('usage: node scripts/check-ssr.mjs <baseUrl>');
  process.exit(2);
}

const fail = (message) => {
  console.error(`NG: ${message}`);
  process.exit(1);
};

const res = await fetch(new URL('/', baseUrl), { redirect: 'follow' });
const html = await res.text();
console.log(`GET / -> ${res.status} ${res.headers.get('content-type') ?? ''}`);
if (!res.ok) fail(`status ${res.status}`);

const read = (key) =>
  html.match(new RegExp(`data-ssr-marker="${key}"[^>]*>([^<]*)<`))?.[1]?.trim() ?? '';

const renderedAt = read('rendered-at');
if (!renderedAt) fail('SSR marker "rendered-at" not found in HTML');
console.log(`renderedAt: ${renderedAt}`);
console.log(`nodeVersion: ${read('node-version')}`);
console.log(`lambda: ${read('lambda')}`);

const asset = html.match(/(?:src|href)="(\/assets\/[^"]+\.js)"/)?.[1];
if (!asset) fail('no /assets/*.js reference in HTML');
const assetRes = await fetch(new URL(asset, baseUrl));
// 本文を読み切らないと接続が残り、プロセスが終了しない
await assetRes.arrayBuffer();
console.log(`GET ${asset} -> ${assetRes.status}`);
if (!assetRes.ok) fail(`asset status ${assetRes.status}`);

console.log('OK');
