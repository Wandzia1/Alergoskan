import { chromium, devices, type Page } from '@playwright/test';
import { PRODUCTS } from '../e2e/fixtures';

const OUT = process.env.SHOTS_DIR ?? './shots';
const BASE = 'http://localhost:8081';
const fixtures = new Map<string, unknown>(
  [PRODUCTS.chocolateBar, PRODUCTS.oatBiscuits, PRODUCTS.riceCakes, PRODUCTS.noData].map((p) => [p.code, p.body]),
);

async function setStorage(page: Page, profile: string[], onboarded = true) {
  await page.evaluate(
    ([p, o]) => {
      localStorage.setItem('alergoskan:profile:v1', JSON.stringify(p));
      if (o) localStorage.setItem('alergoskan:onboarded:v1', 'true');
    },
    [profile, onboarded] as const,
  );
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-video-capture=${process.env.FAKE_CAMERA ?? '/tmp/fakecam.y4m'}`] });
  const context = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2, locale: 'pl-PL', timezoneId: 'Europe/Warsaw' });
  const page = await context.newPage();
  await page.route('**/api/v2/product/**', (route) => {
    const code = new URL(route.request().url()).pathname.split('/').pop()!;
    const body = fixtures.get(code);
    return body ? route.fulfill({ status: 200, json: body }) : route.fulfill({ status: 404, json: { status: 0 } });
  });
  const shot = async (name: string, wait = 900) => {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${OUT}/${name}.png` });
  };

  // Ekran powitalny
  await page.goto(BASE);
  await page.evaluate(() => localStorage.clear());
  await page.goto(BASE);
  await page.waitForSelector('[data-testid="onboarding-step-1"]');
  await shot('01_powitanie_1');
  await page.getByTestId('onboarding-next').click();
  for (const id of ['gluten', 'milk', 'peanuts']) await page.getByTestId(`allergen-switch-${id}`).click();
  await shot('02_powitanie_2');
  await page.getByTestId('onboarding-next').click();
  await shot('03_powitanie_3');
  await page.getByTestId('onboarding-skip-camera').click();
  await page.waitForSelector('[data-testid="profile-summary"]');
  await shot('04_skanuj');

  await page.goto(`${BASE}/profile`);
  await shot('05_profil');

  await page.goto(BASE);
  await page.getByTestId('manual-code-input').fill('5900000000016');
  await page.getByTestId('manual-code-submit').click();
  await page.getByTestId('manual-code-error').scrollIntoViewIfNeeded();
  await shot('06_skanuj_blad_walidacji', 400);

  const scan = async (code: string, name: string) => {
    await page.goto(BASE);
    await page.getByTestId('manual-code-input').fill(code);
    await page.getByTestId('manual-code-submit').click();
    await page.waitForSelector('[data-testid="product-result"], [data-testid="error"]');
    await shot(name);
  };
  await scan(PRODUCTS.chocolateBar.code, '07_wynik_danger');
  await scan(PRODUCTS.oatBiscuits.code, '08_wynik_danger_sklad');
  await setStorage(page, ['peanuts', 'sesame']);
  await scan(PRODUCTS.chocolateBar.code, '09_wynik_warning');
  await setStorage(page, ['milk', 'nuts']);
  await scan(PRODUCTS.riceCakes.code, '10_wynik_safe');
  await scan(PRODUCTS.noData.code, '11_wynik_unknown');
  await scan(PRODUCTS.notFoundCode, '12_wynik_nie_znaleziono');

  await page.goto(`${BASE}/history`);
  await shot('13_historia');

  await browser.close();

  // Ekran skanowania przed udzieleniem zgody na aparat (przeglądarka bez sztucznej kamery).
  const plain = await chromium.launch({ channel: 'chrome' });
  const ctx2 = await plain.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2, locale: 'pl-PL' });
  const p2 = await ctx2.newPage();
  await p2.goto(BASE);
  await p2.evaluate(() => {
    localStorage.setItem('alergoskan:onboarded:v1', 'true');
    localStorage.setItem('alergoskan:profile:v1', JSON.stringify(['gluten', 'milk', 'peanuts']));
  });
  await p2.goto(BASE);
  await p2.waitForSelector('[data-testid="grant-camera"]');
  await p2.waitForTimeout(800);
  await p2.screenshot({ path: `${OUT}/14_skanuj_bez_zgody.png` });
  await plain.close();
})();
