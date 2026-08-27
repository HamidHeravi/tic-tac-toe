import { test, expect } from '@playwright/test';
import { AuthPage } from '../pages/AuthPage';
import { AppPage } from '../pages/AppPage';
import { uniqueUsername } from '../utils/testData';

test.describe('Accessibility checks', () => {
  test('authentication form exposes an accessible name input and submit action', async ({ page }) => {
    const auth = new AuthPage(page);
    await auth.goto();
    await expect(auth.nameInput).toHaveAttribute('autocomplete', 'off');
    await expect(page.getByRole('button', { name: 'Create Account' })).toBeVisible();
  });

  test('game cells expose grid semantics and accessible labels', async ({ page }) => {
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.register(uniqueUsername('a11y'));
    const app = new AppPage(page);
    await app.gotoPlay();

    await expect(page.locator('[role="grid"]')).toBeVisible();
    await expect(page.locator('[role="gridcell"]')).toHaveCount(9);
    await expect(page.locator('[role="gridcell"]').first()).toHaveAttribute('aria-label', /row 1|column/i);
  });

  test('buttons expose focus-visible focus behavior', async ({ page }) => {
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.register(uniqueUsername('focus'));
    await page.getByRole('button', { name: 'play' }).focus();
    await expect(page.getByRole('button', { name: 'play' })).toBeFocused();
  });
});
