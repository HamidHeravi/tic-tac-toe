import { expect, type Page } from '@playwright/test';

export class ProfilePage {
  constructor(private readonly page: Page) {}

  readonly form = this.page.locator('[data-testid="profile-form"]');
  readonly nameInput = this.page.locator('[data-testid^="input-profile"]');
  readonly error = this.page.locator('[data-testid^="profile-error"], .alert--error');
  readonly saved = this.page.locator('[data-testid^="profile-message"], .alert--ok');

  async expectName(name: string) {
    await expect(this.nameInput).toHaveValue(name);
  }

  async saveName(name: string) {
    await this.nameInput.fill(name);
    await this.page.getByRole('button', { name: 'save' }).click();
  }

  async expectSaved() {
    await expect(this.saved).toBeVisible();
  }

  async expectError(text: string | RegExp) {
    await expect(this.error).toContainText(text);
  }

  async expectStatsVisible() {
    await expect(this.page.locator('text=Win')).toBeVisible();
    await expect(this.page.locator('text=Loss')).toBeVisible();
    await expect(this.page.locator('text=Draw')).toBeVisible();
  }
}
