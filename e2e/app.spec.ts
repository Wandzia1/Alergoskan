import { expect, test, type Page } from '@playwright/test';
import { PRODUCTS } from './fixtures';

const fixturesByCode = new Map<string, unknown>(
  [PRODUCTS.chocolateBar, PRODUCTS.oatBiscuits, PRODUCTS.riceCakes, PRODUCTS.noData].map((p) => [p.code, p.body]),
);

/** Przechwycenie zapytań do Open Food Facts i zwrócenie danych testowych. */
async function mockOpenFoodFacts(page: Page, options: { failFirst?: boolean } = {}) {
  let failed = false;
  await page.route('**/api/v2/product/**', async (route) => {
    if (options.failFirst && !failed) {
      failed = true;
      return route.abort('internetdisconnected');
    }
    const code = new URL(route.request().url()).pathname.split('/').pop()!;
    const body = fixturesByCode.get(code);
    if (!body) {
      return route.fulfill({ status: 404, json: { status: 0, status_verbose: 'product not found' } });
    }
    return route.fulfill({ status: 200, json: body });
  });
}

async function selectAllergens(page: Page, ids: string[]) {
  await page.goto('/profile');
  for (const id of ids) {
    await page.getByTestId(`allergen-switch-${id}`).click();
  }
}

async function scanManually(page: Page, code: string) {
  await page.goto('/');
  await page.getByTestId('manual-code-input').fill(code);
  await page.getByTestId('manual-code-submit').click();
}

test.beforeEach(async ({ page }) => {
  // Scenariusze zakładają użytkownika po ekranie powitalnym (osobny test: onboarding.spec.ts).
  await page.addInitScript(() => localStorage.setItem('alergoskan:onboarded:v1', 'true'));
  await mockOpenFoodFacts(page);
});

test('E2E-01: pusty profil – podpowiedź prowadzi do ekranu profilu', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('empty-profile-hint')).toBeVisible();
  await page.getByTestId('empty-profile-hint').click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByTestId('allergen-switch-gluten')).toBeVisible();
});

test('E2E-02: produkt zawierający alergen z profilu – status „danger”', async ({ page }) => {
  await selectAllergens(page, ['milk', 'gluten']);
  await scanManually(page, PRODUCTS.chocolateBar.code);
  await expect(page.getByTestId('status-danger')).toBeVisible();
  await expect(page.getByTestId('match-milk')).toContainText('ZAWIERA');
  await expect(page.getByTestId('match-gluten')).toContainText('MOŻE ZAWIERAĆ');
});

test('E2E-03: alergen wykryty w tekście składu przy braku znaczników', async ({ page }) => {
  await selectAllergens(page, ['gluten']);
  await scanManually(page, PRODUCTS.oatBiscuits.code);
  await expect(page.getByTestId('status-danger')).toBeVisible();
  await expect(page.getByTestId('match-gluten')).toContainText('wykryto w składzie');
});

test('E2E-04: produkt bez alergenów z profilu – status „safe”', async ({ page }) => {
  await selectAllergens(page, ['milk', 'nuts']);
  await scanManually(page, PRODUCTS.riceCakes.code);
  await expect(page.getByTestId('status-safe')).toBeVisible();
  await expect(page.getByTestId('match-list')).toHaveCount(0);
});

test('E2E-05: produkt bez danych o składzie – status „unknown”', async ({ page }) => {
  await selectAllergens(page, ['milk']);
  await scanManually(page, PRODUCTS.noData.code);
  await expect(page.getByTestId('status-unknown')).toBeVisible();
});

test('E2E-06: produkt nieobecny w bazie – komunikat „Nie znaleziono”', async ({ page }) => {
  await selectAllergens(page, ['milk']);
  await scanManually(page, PRODUCTS.notFoundCode);
  await expect(page.getByTestId('error')).toContainText('Nie znaleziono produktu');
});

test('E2E-07: błąd sieci i ponowienie próby', async ({ page }) => {
  await page.unrouteAll();
  await mockOpenFoodFacts(page, { failFirst: true });
  await selectAllergens(page, ['milk']);
  await scanManually(page, PRODUCTS.chocolateBar.code);
  await expect(page.getByTestId('error')).toContainText('Brak połączenia');
  await page.getByTestId('retry').click();
  await expect(page.getByTestId('status-danger')).toBeVisible();
});

test('E2E-08: walidacja kodu z błędną cyfrą kontrolną', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('manual-code-input').fill('5900000000016');
  await page.getByTestId('manual-code-submit').click();
  await expect(page.getByTestId('manual-code-error')).toHaveText('Nieprawidłowa cyfra kontrolna');
  await expect(page).toHaveURL(/\/$/);
});

test('E2E-09: historia skanów – zapis wpisu i czyszczenie', async ({ page }) => {
  await selectAllergens(page, ['milk']);
  await scanManually(page, PRODUCTS.chocolateBar.code);
  await expect(page.getByTestId('status-danger')).toBeVisible();
  await page.goto('/history');
  await expect(page.getByTestId(`history-${PRODUCTS.chocolateBar.code}`)).toContainText('Baton mleczny');
  await page.getByTestId('clear-history').click();
  await expect(page.getByTestId('history-empty')).toBeVisible();
});

test('E2E-10: profil alergii zachowany po ponownym uruchomieniu', async ({ page }) => {
  await selectAllergens(page, ['sesame']);
  await page.reload();
  await page.goto('/');
  await expect(page.getByTestId('profile-summary')).toContainText('1 alergen w profilu');
});
