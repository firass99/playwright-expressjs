import { test, expect } from '@playwright/test';

test('navigation', async ({ page }) => {
  await page.goto('https://www.xx.com/en');
  await page.getByRole('navigation').getByRole('link', { name: 'Services' }).click();
  await page.getByRole('main').getByRole('link', { name: 'Contact Us' }).click();
});