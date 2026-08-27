import { test, expect } from '@playwright/test';
import { AuthPage } from '../pages/AuthPage';
import { AppPage } from '../pages/AppPage';
import { uniqueUsername } from '../utils/testData';

test.describe('Language, theme and responsive UI', () => {
  test.beforeEach(async ({ page }) => {
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.register(uniqueUsername('settings'));
  });

  test('switches between English and Persian', async ({ page }) => {
    const language = page.locator('[data-testid="select-language"]');
    await language.selectOption('fa');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await language.selectOption('en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  });

  test('persists language after refresh', async ({ page }) => {
    await page.locator('[data-testid="select-language"]').selectOption('fa');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });

  test('switches between light and dark themes', async ({ page }) => {
    const theme = page.locator('[data-testid="btn-theme"]');
    const initial = await page.locator('html').getAttribute('data-theme');
    await theme.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', initial === 'dark' ? 'light' : 'dark');
  });

  test('persists theme after refresh', async ({ page }) => {
    const theme = page.locator('[data-testid="btn-theme"]');
    await theme.click();
    const expected = await page.locator('html').getAttribute('data-theme');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', expected!);
  });

  test('keeps the authenticated game state when language changes', async ({ page }) => {
    const app = new AppPage(page);
    await app.gotoPlay();
    await app.playCell(0);
    await page.waitForTimeout(500);
    await page.locator('[data-testid="select-language"]').selectOption('fa');
    await expect(page.locator('.nav')).toBeVisible();
    await expect(page.locator('[data-testid^="cell-"]')).toHaveCount(9);
  });

  test('is usable on a mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('[data-testid="app"]')).toBeVisible();
    await expect(page.locator('[data-testid^="cell-"]')).toHaveCount(9);
    await expect(page.locator('[data-testid="nav"]')).toBeVisible();
  });

  test('supports keyboard focus on interactive controls', async ({ page }) => {
    const language = page.locator('[data-testid="select-language"]');
    await language.focus();
    await expect(language).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.locator('[data-testid="btn-theme"]')).toBeFocused();
  });
});
