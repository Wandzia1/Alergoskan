import { chromium, devices, type Page } from '@playwright/test';
import { PRODUCTS } from '../e2e/fixtures';

const OUT = './shots';
const fixtures = new Map<string, unknown>(
  [PRODUCTS.chocolateBar, PRODUCTS.oatBiscuits, PRODUCTS.riceCakes, PRODUCTS.noData].map((p) => [p.code, p.body]),
);

async function setProfile(page: Page, ids: string[]) {
  await page.evaluate((ids) => localStorage.setItem('alergoskan:profile:v1', JSON.stringify(ids)), ids);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2, locale: 'pl-PL', timezoneId: 'Europe/Warsaw' });
  const page = await context.newPage();
  await page.route('**/api/v2/product/**', (route) => {
    const code = new URL(route.request().url()).pathname.split('/').pop()!;
    const body = fixtures.get(code);
    return body ? route.fulfill({ status: 200, json: body }) : route.fulfill({ status: 404, json: { status: 0 } });
  });
  const shot = async (name: string) => {
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/${name}.png` });
  };

  await page.goto('http://localhost:8081/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await shot('ekran_skanuj_pusty_profil');

  await page.goto('http://localhost:8081/profile');
  for (const id of ['gluten', 'milk', 'peanuts']) await page.getByTestId(`allergen-switch-${id}`).click();
  await shot('ekran_profil');

  await page.goto('http://localhost:8081/');
  await page.getByTestId('manual-code-input').fill('5900000000016');
  await page.getByTestId('manual-code-submit').click();
  await shot('ekran_skanuj_blad_walidacji');

  const scan = async (code: string, name: string) => {
    await page.goto('http://localhost:8081/');
    await page.getByTestId('manual-code-input').fill(code);
    await page.getByTestId('manual-code-submit').click();
    await page.waitForSelector('[data-testid="product-result"], [data-testid="error"]');
    await shot(name);
  };
  await scan(PRODUCTS.chocolateBar.code, 'wynik_danger');
  await scan(PRODUCTS.oatBiscuits.code, 'wynik_danger_sklad');
  await setProfile(page, ['peanuts', 'sesame']);
  await scan(PRODUCTS.chocolateBar.code, 'wynik_warning');
  await setProfile(page, ['milk', 'nuts']);
  await scan(PRODUCTS.riceCakes.code, 'wynik_safe');
  await scan(PRODUCTS.noData.code, 'wynik_unknown');
  await scan(PRODUCTS.notFoundCode, 'wynik_nie_znaleziono');

  await page.goto('http://localhost:8081/history');
  await shot('ekran_historia');
  await browser.close();
})();
