import { test, expect, type Page } from '@playwright/test';
import { AuthPage } from '../pages/AuthPage';
import { AppPage } from '../pages/AppPage';
import { HistoryPage } from '../pages/HistoryPage';
import { uniqueUsername } from '../utils/testData';

test.describe('History', () => {
  async function signedIn(page: Page) {
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.register(uniqueUsername('history'));
    return new AppPage(page);
  }

  test('shows the empty state for a new user', async ({ page }) => {
    const app = await signedIn(page);
    await app.gotoHistory();
    await new HistoryPage(page).expectEmpty();
  });

  test('records a completed game with date, difficulty and result', async ({ page }) => {
    const app = await signedIn(page);
    await app.finishGame();
    await app.gotoHistory();

    const history = new HistoryPage(page);
    await history.expectHasRecord();
    await history.expectResultIsValid();
    await expect(page.locator('[data-testid^="history-date-"]').first()).toBeVisible();
    await expect(page.locator('[data-testid^="history-difficulty-"]').first()).toBeVisible();
  });

  test('shows one of Win, Loss or Draw for a completed game', async ({ page }) => {
    const app = await signedIn(page);
    await app.finishGame();
    await app.gotoHistory();
    await expect(page.locator('[data-testid^="history-result-"]').first()).toHaveText(/^(Win|Loss|Draw)$/);
  });

  test('cancels clearing history', async ({ page }) => {
    const app = await signedIn(page);
    await app.finishGame();
    await app.gotoHistory();
    const history = new HistoryPage(page);
    await history.expectHasRecord();

    page.once('dialog', async (dialog) => dialog.dismiss());
    await history.clear();
    await history.expectHasRecord();
  });

  test('clears all history after confirmation', async ({ page }) => {
    const app = await signedIn(page);
    await app.finishGame();
    await app.gotoHistory();
    const history = new HistoryPage(page);
    await history.expectHasRecord();

    page.once('dialog', async (dialog) => dialog.accept());
    await history.clear();
    await history.expectEmpty();
  });
});
