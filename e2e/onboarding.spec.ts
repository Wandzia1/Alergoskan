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
