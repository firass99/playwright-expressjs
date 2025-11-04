import { test, expect } from '@playwright/test';

test('multi-lang', async ({ page }) => {
  await page.goto('https://www.xx.com/en');
  await page.getByRole('button', { name: 'Language menu' }).click();
  await page.getByRole('button', { name: 'Language menu' }).click();
  await page.getByRole('button', { name: 'Language menu' }).click();
  await page.getByRole('button', { name: '🇫🇷 French' }).click();
  await page.getByRole('button', { name: 'Language menu' }).click();
  await page.getByRole('button', { name: '🇸🇦 Arabe' }).click();
});