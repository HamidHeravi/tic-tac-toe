import { test, expect } from '@playwright/test';
import { AuthPage } from '../pages/AuthPage';
import { AppPage } from '../pages/AppPage';

const uniqueUser = () => `pw_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

test.describe('Authentication', () => {
  let auth: AuthPage;

  test.beforeEach(async ({ page }) => {
    auth = new AuthPage(page);
    await auth.goto();
  });

  test('registers a new user successfully', async ({ page }) => {
    const username = uniqueUser();

    await auth.register(username);

    await expect(page.getByText(new RegExp(`Hello.*${username}`, 'i'))).toBeVisible();
    await expect(page.getByRole('button', { name: 'Log Out' })).toBeVisible();
  });

  test('shows validation error when username is empty', async () => {
    await auth.register('');
    await auth.expectError('Please enter a name.');
  });

  test('shows validation error for a username that is too short', async () => {
    await auth.register('a');
    await auth.expectError('Name must be at least 2 characters.');
  });

  test('prevents registering an existing username', async ({ page }) => {
    const username = uniqueUser();

    await auth.register(username);
    await expect(page.getByRole('button', { name: 'Log Out' })).toBeVisible();

    await page.getByRole('button', { name: 'Log Out' }).click();
    await auth.register(username);

    await auth.expectError('This name is already taken. Try logging in.');
  });

  test('switches between register and login modes', async ({ page }) => {
    await auth.switchToLogin();
    await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible();

    await auth.switchToRegister();
    await expect(page.getByRole('button', { name: 'Create Account' })).toBeVisible();
  });

  test('logs in with an existing user', async ({ page }) => {
    const username = uniqueUser();

    await auth.register(username);
    await expect(page.getByRole('button', { name: 'Log Out' })).toBeVisible();

    await page.getByRole('button', { name: 'Log Out' }).click();
    await auth.switchToLogin();
    await auth.login(username);

    await auth.expectLoggedIn(username);
  });

  test('shows an error when logging in with an unknown user', async () => {
    await auth.switchToLogin();
    await auth.login(uniqueUser());

    await auth.expectError('No account with this name. Please register.');
  });

  test('logs the user out', async ({ page }) => {
    const username = uniqueUser();

    await auth.register(username);
    await new AppPage(page).logout();

    await expect(page.getByRole('button', { name: 'Create account' })).toBeVisible();
  });

  test('can cancel account deletion', async ({ page }) => {
    const username = uniqueUser();

    await auth.register(username);
    await page.getByRole('button', { name: 'Profile' }).click()
    await page.getByRole('button', { name: 'Delete Account' }).click();

    page.once('dialog', async (dialog) => dialog.dismiss());
    await expect(page.getByText(new RegExp(`Hello, ${username}`, 'i'))).toBeVisible();
  });
});
