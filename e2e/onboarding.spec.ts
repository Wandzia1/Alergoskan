import { expect, test } from '@playwright/test';

test('E2E-11: ekran powitalny przy pierwszym uruchomieniu', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(page.getByTestId('onboarding-step-1')).toBeVisible();
  await page.getByTestId('onboarding-next').click();

  await expect(page.getByTestId('onboarding-step-2')).toBeVisible();
  await page.getByTestId('allergen-switch-milk').click();
  await page.getByTestId('allergen-switch-peanuts').click();
  await page.getByTestId('onboarding-next').click();

  await expect(page.getByTestId('onboarding-step-3')).toBeVisible();
  await page.getByTestId('onboarding-skip-camera').click();

  await expect(page.getByTestId('profile-summary')).toContainText('2 alergeny w profilu');
  // Po ponownym uruchomieniu ekran powitalny się nie pojawia.
  await page.reload();
  await expect(page.getByTestId('profile-summary')).toBeVisible();
  await expect(page).not.toHaveURL(/onboarding/);
});

test('E2E-12: usunięcie wszystkich danych przywraca ekran powitalny', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.setItem('alergoskan:onboarded:v1', 'true');
    localStorage.setItem('alergoskan:profile:v1', JSON.stringify(['milk']));
  });
  await page.goto('/profile');
  await page.getByTestId('reset-all').click();
  await expect(page.getByTestId('reset-all')).toContainText('Na pewno?');
  await page.getByTestId('reset-all').click();

  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(page.getByTestId('onboarding-step-1')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('alergoskan:profile:v1'))).toBeNull();
});
