import { test, expect } from '@playwright/test';

test('DarkMode', async ({ page }) => {
  await page.goto('https://www.xx.com/en');
  await page.getByRole('button', { name: 'Toggle dark mode' }).click();
  await page.getByRole('button', { name: 'Toggle dark mode' }).click();
  await page.getByRole('button', { name: 'Toggle dark mode' }).click();
});