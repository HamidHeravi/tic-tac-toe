import { expect, type Page } from '@playwright/test';

export class AppPage {
  constructor(private readonly page: Page) {}

  readonly nav = this.page.locator('[data-testid="nav"]');
  readonly cells = this.page.locator('[data-testid="board"] button');
  readonly status = this.page.locator('.status');
  readonly difficulty = this.page.locator('select').filter({ has: this.page.locator('option[value="easy"]') }).first();

  async expectPlayPage() {
    await expect(this.page.locator('[data-testid^="view-play"]')).toBeVisible();
  }

  async logout() {
    await this.page.getByRole('button', { name: 'Log Out' }).click();
  }

  async deleteAccount() {
    await this.page.getByRole('button', { name: 'delete account' }).click();
  }

  async gotoPlay() {
    await this.page.getByRole('button', { name: 'play' }).click();
    await expect(this.page.locator('[data-testid^="view-play"]')).toBeVisible();
  }

  async gotoProfile() {
    await this.page.getByRole('button', { name: 'profile' }).click();
    await expect(this.page.locator('[data-testid="profile-form"]')).toBeVisible();
  }

  async gotoHistory() {
    await this.page.getByRole('button', { name: 'history' }).click();
    await expect(this.page.getByRole('heading', { name: 'history' })).toBeVisible();
  }

  async reset() {
    await this.page.getByRole('button', { name: 'reset' }).click();
  }

  async expectFreshBoard() {
    await expect(this.cells).toHaveCount(9);
    for(let i=1; i<10; i++) {
      await expect(this.page.locator(`(//div[@data-testid="board"]/button)[${i}]`)).toHaveAttribute('aria-disabled', 'false');
      await expect(this.page.locator(`(//div[@data-testid="board"]/button)[${i}]`)).toHaveAttribute('data-state', 'empty');
    }
  }

  async newGame() {
    await this.page.getByRole('button', { name: 'new game' }).click();
  }

  async hint() {
    await this.page.getByRole('button', { name: 'hint' }).click();
  }

  async playCell(index: number) {
    await this.page.locator(`[data-testid="cell-${index}"]`).click();
  }

  async waitForComputerMove() {
    await expect(this.page.locator('[data-state="o"]')).toHaveCount(1, { timeout: 4000 });
  }

  async waitForTerminal() {
    await expect.poll(
      async () => this.cells.evaluateAll((cells) => cells.every((cell) => (cell as HTMLButtonElement).disabled)),
      { timeout: 5000, intervals: [250, 500, 1000] },
    ).toBe(true);
  }

  async finishGame() {
    for (let attempt = 0; attempt < 5; attempt++) {
      const buttons = this.cells;
      const count = await buttons.count();
      let clicked = false;

      for (let i = 0; i < count; i++) {
        const button = buttons.nth(i);
        if (await button.isEnabled()) {
          await button.click();
          clicked = true;
          break;
        }
      }

      if (!clicked) return;
      await this.page.waitForTimeout(1700);

      const allDisabled = await this.cells.evaluateAll((cells) =>
        cells.every((cell) => (cell as HTMLButtonElement).disabled),
      );
      if (allDisabled) return;
    }

    await this.waitForTerminal();
  }

  async playAnyLegalMove() {
    for (let i = 0; i < 9; i++) {
      const cell = this.page.locator(`[data-testid="cell-${i}"]`);
      if (await cell.isEnabled()) {
        await cell.click();
        return i;
      }
    }
    throw new Error('No legal move available');
  }
}
