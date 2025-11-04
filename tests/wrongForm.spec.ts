import { test, expect } from '@playwright/test';

test('Wrong Form', async ({ page }) => {
  await page.goto('https://www.xx.com/en');
  await page.getByRole('link', { name: 'Contact Us' }).click();
  await page.getByRole('textbox', { name: 'Name' }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill('foulen ben foulen');
  await page.getByRole('textbox', { name: 'Name' }).press('Tab');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('wrongemail.com');
  await page.getByRole('textbox', { name: 'Email', exact: true }).press('Tab');
  await page.getByRole('textbox', { name: 'Subject' }).fill('title 1');
  await page.getByRole('textbox', { name: 'Subject' }).press('Tab');
  await page.getByRole('textbox', { name: 'Message' }).fill('description');
  await page.getByRole('button', { name: 'Send Message' }).click();
});