import { expect, type Page } from '@playwright/test';

export class AuthPage {
  constructor(private readonly page: Page) {}

  readonly nameInput = this.page.locator('input').first();
  readonly submitButton = this.page.locator('button').filter({ hasText: /Create account|Login/i }).first();

  async goto() {
    await this.page.goto('/');
  }

  async register(name: string) {
    await this.nameInput.fill(name);
    await this.page.getByRole('button', { name: 'Create account' }).click();
  }

  async login(name: string) {
    await this.nameInput.fill(name);
    await this.page.getByRole('button', { name: 'Log in' }).click();
  }

  async switchToLogin() {
    await this.page.getByRole('button', { name: 'already have an account' }).click();
  }

  async switchToRegister() {
    await this.page.getByRole('button', { name: 'New player? Create an account' }).click();
  }

  async expectError(text: string) {
    await expect(this.page.getByText(text)).toBeVisible();
  }

  async expectLoggedIn(name: string) {
    await expect(this.page.getByText(new RegExp(`Hello.*${name}`, 'i'))).toBeVisible();
  }

  async expectRegisterMode() {
    await expect(this.page.getByRole('button', { name: 'create account' })).toBeVisible();
  }

  async expectLoginMode() {
    await expect(this.page.getByRole('button', { name: 'login' })).toBeVisible();
  }
}
