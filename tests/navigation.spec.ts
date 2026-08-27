import { test, expect } from '@playwright/test';
import { AuthPage } from '../pages/AuthPage';
import { AppPage } from '../pages/AppPage';
import { uniqueUsername } from '../utils/testData';

test.describe('Navigation and session', () => {
  test.beforeEach(async ({ page }) => {
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.register(uniqueUsername('nav'));
  });

  test('navigates between Play, Profile and History', async ({ page }) => {
    const app = new AppPage(page);
    await app.gotoProfile();
    await expect(page.getByRole('heading', { name: 'profile' })).toBeVisible();

    await app.gotoHistory();
    await expect(page.getByRole('heading', { name: 'history' })).toBeVisible();

    await app.gotoPlay();
    await expect(page.locator('[data-testid^="view-play"]')).toBeVisible();
  });

  test('marks the current navigation item as active', async ({ page }) => {
    const profileButton = page.getByRole('button', { name: 'profile' });
    await profileButton.click();
    await expect(profileButton).toHaveClass('btn btn--nav is-active');
  });

  test('preserves the current user while navigating and refreshing', async ({ page }) => {
    const hello = page.locator('[class*="nav__hello"]');
    await expect(hello).toContainText('Hello');
    await page.getByRole('button', { name: 'history' }).click();
    await page.reload();
    await expect(page.getByRole('button', { name: 'history' })).toBeVisible();
    await expect(page.getByText('Hello')).toBeVisible();
  });
});
