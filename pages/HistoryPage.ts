import { expect, type Page } from '@playwright/test';

export class HistoryPage {
  constructor(private readonly page: Page) {}

  readonly heading = this.page.getByRole('heading', { name: 'history' });
  readonly rows = this.page.locator('[data-testid^="history-result-"]');

  async expectEmpty() {
    await expect(this.page.locator('main p.muted').last()).toContainText(/no games|empty|yet/i);
  }

  async expectHasRecord() {
    await expect(this.rows.first()).toBeVisible();
  }

  async expectResultIsValid() {
    await expect(this.rows.first()).toHaveText(/^(Win|Loss|Draw)$/);
  }

  async clear() {
    await this.page.getByRole('button', { name: 'clear history' }).click();
  }
}
