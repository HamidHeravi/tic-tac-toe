import { test, expect } from '@playwright/test';
import { AuthPage } from '../pages/AuthPage';

test('authenticated user can reach the game', async ({ page }) => {
  const auth = new AuthPage(page);
  await auth.goto();

  const username = `smoke_${Date.now()}`;
  await auth.register(username);

  await expect(page.locator('[data-testid^="view-play"]')).toBeVisible();
  await expect(page.locator('[data-testid^="view-play"] button[data-index="0"]')).toBeVisible();
});
