import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:8000/en');
  await page.getByRole('link', { name: 'Account' }).click();
  await page.goto('http://localhost:8000/en/account');
  await page.getByRole('link', { name: 'Continue with Google' }).click();
  await page.getByRole('button', { name: 'Actualiser' }).click();
});