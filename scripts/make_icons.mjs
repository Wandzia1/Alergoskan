// Generuje ikonę aplikacji z SVG (render w Chrome przez Playwright).
import { chromium } from '@playwright/test';

const bars = [[0,3],[4,1],[7,2],[11,1],[14,3],[19,2],[23,1],[26,3],[31,1],[34,2],[38,3]];
function svg({ bg = '#0F1115', fg = '#C6F432', bar = '#F2F3F5', scale = 1 }) {
  const u = 8; // szerokość modułu kodu
  const total = 41 * u;
  const x0 = 512 - total / 2;
  const barsSvg = bars.map(([x, w]) => `<rect x="${x0 + x * u}" y="392" width="${w * u}" height="240" fill="${bar}"/>`).join('');
  const t = (512 * (1 - scale)).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="${bg}"/>
  <g transform="translate(${t} ${t}) scale(${scale})" fill="none" stroke="${fg}" stroke-width="58" stroke-linecap="round" stroke-linejoin="round">
    <path d="M222 380V286a64 64 0 0 1 64-64h94"/>
    <path d="M644 222h94a64 64 0 0 1 64 64v94"/>
    <path d="M802 644v94a64 64 0 0 1-64 64h-94"/>
    <path d="M380 802h-94a64 64 0 0 1-64-64v-94"/>
    <g stroke="none">${barsSvg}</g>
    <line x1="318" y1="512" x2="706" y2="512" stroke-width="22"/>
  </g>
</svg>`;
}

const out = [
  ['assets/icon.png', {}, false],
  ['assets/splash-icon.png', { scale: 0.7 }, true],
  ['assets/android-icon-foreground.png', { bg: 'transparent', scale: 0.62 }, true],
  ['assets/android-icon-monochrome.png', { bg: 'transparent', fg: '#FFFFFF', bar: '#FFFFFF', scale: 0.62 }, true],
  ['assets/android-icon-background.png', { fg: 'transparent', bar: 'transparent' }, false],
];
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
for (const [file, opts, transparent] of out) {
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg(opts)}</body></html>`);
  await page.screenshot({ path: file, omitBackground: transparent });
}
await page.setViewportSize({ width: 1024, height: 1024 });
await page.setContent(`<html><body style="margin:0">${svg({})}</body></html>`);
await page.screenshot({ path: '/tmp/fav.png' });
await browser.close();
console.log('ok');
