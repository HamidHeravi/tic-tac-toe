import { test, expect } from '@playwright/test';
import { AuthPage } from '../pages/AuthPage';
import { AppPage } from '../pages/AppPage';
import { uniqueUsername } from '../utils/testData';

test.describe('Game', () => {
  async function signedIn(page: import('@playwright/test').Page) {
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.register(uniqueUsername('game'));
    return new AppPage(page);
  }

  test('starts with a 3x3 empty board and a playable first cell', async ({ page }) => {
    const app = await signedIn(page);
    await expect(app.cells).toHaveCount(9);
    await app.expectFreshBoard();
    await expect(app.cells.first()).toBeEnabled();
  });

  test('allows the player to mark an empty cell', async ({ page }) => {
    const app = await signedIn(page);
    await app.playCell(0);
    await expect(page.locator('[data-testid="cell-0"]')).toHaveAttribute('data-state', 'x');
  });

  test('does not allow an occupied cell to be played twice', async ({ page }) => {
    const app = await signedIn(page);
    await app.playCell(0);
    const cell = page.locator('[data-testid="cell-0"]');
    await expect(cell).toHaveAttribute('data-state', 'x');
    await expect(cell).toBeDisabled();
  });

  test('computer makes a move after the player move', async ({ page }) => {
    const app = await signedIn(page);
    await app.playCell(0);
    await app.waitForComputerMove();
    await expect(page.locator('[data-state="o"]')).toHaveCount(1);
  });

  test('offers Easy, Medium and Hard difficulty options', async ({ page }) => {
    await signedIn(page);
    const difficulty = page.getByTestId('select-difficulty');
    await difficulty.selectOption('medium');
    await expect(difficulty).toHaveValue('medium');

    await difficulty.selectOption('hard');
    await expect(difficulty).toHaveValue('hard');

    await difficulty.selectOption('easy');
    await expect(difficulty).toHaveValue('easy');
  });

  test('cancels a difficulty change when the confirmation dialog is dismissed', async ({ page }) => {
    const app = await signedIn(page);
    await app.playCell(0);

    page.once('dialog', async (dialog) => dialog.dismiss());
    const select = page.locator('.toolbar select').first();
    await select.selectOption('hard');

    await expect(select).toHaveValue('easy');
    await expect(page.locator('[data-testid="cell-0"]')).toHaveAttribute('data-state', 'x');
  });

  test('provides a hint during an active player turn', async ({ page }) => {
    const app = await signedIn(page);
    await app.playCell(0);
    await page.waitForTimeout(500);

    const hintButton = page.getByRole('button', { name: 'hint' });
    await expect(hintButton).toBeEnabled();
    await hintButton.click();
    await expect(page.locator('.cell.is-hint')).toHaveCount(1);
  });

  test('reset clears the current board', async ({ page }) => {
    const app = await signedIn(page);
    await app.playCell(0);
    await page.waitForTimeout(500);
    await app.reset();
    await app.expectFreshBoard();
  });

  test('new game starts a fresh board', async ({ page }) => {
    const app = await signedIn(page);
    await app.playCell(0);
    await page.waitForTimeout(500);
    await app.newGame();
    await app.expectFreshBoard();
  });

  test('ends with a valid terminal result and disables the board', async ({ page }) => {
    const app = await signedIn(page);
    await app.finishGame();
    await expect(app.status).toHaveAttribute('data-status', 'human');
    expect(await app.cells.evaluateAll((cells) => cells.every((cell) => (cell as HTMLButtonElement).disabled))).toBe(true);
  });

  test('highlights winning cells when a winning line exists', async ({ page }) => {
    const app = await signedIn(page);
    await app.finishGame();
    const winningCells = page.locator('.cell.is-win');
    const total = await winningCells.count();
    const status = await app.status.getAttribute('data-status');
    if (status !== 'draw') {
      expect(total).toBe(3);
    }
  });

  test('shows score counters for player, computer and draws', async ({ page }) => {
    const app = await signedIn(page);
    await app.gotoProfile();
    await expect(page.locator('dt').filter({ hasText: 'Win' })).toBeVisible();
    await expect(page.locator('dt').filter({ hasText: 'Loss' })).toBeVisible();
    await expect(page.locator('dt').filter({ hasText: 'Draw' })).toBeVisible();
  });
});
