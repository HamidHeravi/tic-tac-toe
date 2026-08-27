import { test, expect } from '@playwright/test';
import { AuthPage } from '../pages/AuthPage';
import { AppPage } from '../pages/AppPage';
import { ProfilePage } from '../pages/ProfilePage';
import { uniqueUsername } from '../utils/testData';

test.describe('Profile', () => {
  test.beforeEach(async ({ page }) => {
    const auth = new AuthPage(page);
    await auth.goto();
    await auth.register(uniqueUsername('profile'));
    await new AppPage(page).gotoProfile();
  });

  test('displays the current username', async ({ page }) => {
    const value = await page.locator('[data-testid^="input-profile"]').inputValue();
    expect(value).toMatch(/^profile_/);
  });

  test('updates the username successfully', async ({ page }) => {
    const profile = new ProfilePage(page);
    const newName = uniqueUsername('renamed');
    await profile.saveName(newName);
    await profile.expectSaved();
    await profile.expectName(newName);
    await expect(page.getByText(`Hello, ${newName}`)).toBeVisible();
  });

  test('rejects an empty profile name', async ({ page }) => {
    const profile = new ProfilePage(page);
    await profile.nameInput.fill('');
    await page.getByRole('button', { name: 'save' }).click();
    await expect(profile.nameInput).toHaveAttribute('required', '');
  });

  test('rejects a profile name shorter than the minimum length', async ({ page }) => {
    const profile = new ProfilePage(page);
    await profile.nameInput.fill('a');
    await page.getByRole('button', { name: 'save' }).click();
    await expect(profile.nameInput).toHaveAttribute('minlength', /2/);
    await expect(profile.error).not.toBeVisible();
  });

  test('shows profile statistics', async ({ page }) => {
    const profile = new ProfilePage(page);
    await profile.expectStatsVisible();
    await expect(page.locator('dd[data-testid$="wins"], dd[data-testid*="wins"]')).toBeVisible();
    await expect(page.locator('dd[data-testid*="losses"]')).toBeVisible();
  });
});

