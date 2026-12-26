import { expect, test } from '@playwright/test';
import { createLoggedInUser, register, signIn, uniqueEmail } from './helpers';

const API = 'http://localhost:3002';
const GENERATE = {
  ingredients: ['chicken breast', 'eggs'],
  dietType: 'weight_loss',
  servings: 1,
};

test.describe('access control', () => {
  test('private pages redirect guests to the login screen', async ({ page }) => {
    for (const path of [
      '/',
      '/favorites',
      '/history',
      '/pantry',
      '/shopping-list',
      '/preferences',
    ]) {
      await page.goto(path);
      await expect(page, path).toHaveURL(/\/login/);
    }
  });

  test('a wrong password shows an error and keeps the user on the login page', async ({ page }) => {
    const email = uniqueEmail();
    await register(page, email);

    await signIn(page, email, 'Wrong0password!');

    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText(/not valid email or password/i)).toBeVisible();
  });

  test('registration blocks an already used email', async ({ page }) => {
    const email = uniqueEmail();
    await register(page, email);

    await page.goto('/register');
    await page.getByLabel('First name').fill('Second');
    await page.getByLabel('Last name').fill('Person');
    await page.getByLabel('Date of birth').fill('1990-01-01');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByLabel('Email address').fill(email);

    await expect(page.getByText('Email is already registered')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
  });
});

test.describe('lists and pagination', () => {
  test('history pagination opens every page from the top', async ({ page }) => {
    await createLoggedInUser(page);
    // 4 generations x 3 recipes = 12 recipes -> 2 pages of 9.
    for (let i = 0; i < 4; i++) {
      expect((await page.request.post(`${API}/recipes/generate`, { data: GENERATE })).ok()).toBe(
        true,
      );
    }

    await page.goto('/history');
    await expect(page.getByText('12 recipes generated')).toBeVisible();
    await expect(page.getByText('Page 1 of 2')).toBeVisible();

    // Scroll down to the pagination bar, then go to the next page.
    await page.getByRole('button', { name: /next/i }).scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
    await page.getByRole('button', { name: /next/i }).click();

    await expect(page.getByText('Page 2 of 2')).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);

    // ... and back again, also from the top.
    await page.getByRole('button', { name: /previous/i }).scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: /previous/i }).click();
    await expect(page.getByText('Page 1 of 2')).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
  });

  test('saved recipes: removing the only recipe of the last page goes back a page', async ({
    page,
  }) => {
    await createLoggedInUser(page);
    // 3 generations = 9 recipes; saving 7 gives 2 pages of 6 (6 + 1).
    const ids: string[] = [];
    for (let i = 0; i < 3; i++) {
      const response = await page.request.post(`${API}/recipes/generate`, { data: GENERATE });
      ids.push(...(await response.json()).map((r: { id: string }) => r.id));
    }
    for (const id of ids.slice(0, 7)) {
      expect((await page.request.post(`${API}/recipes/${id}/save`)).ok()).toBe(true);
    }

    await page.goto('/favorites');
    await expect(page.getByText('7 recipes in your personal cookbook')).toBeVisible();
    await page.getByRole('button', { name: /next/i }).click();
    await expect(page.getByText('Page 2 of 2')).toBeVisible();

    await page.getByRole('button', { name: /remove .* from saved/i }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Remove' }).click();

    await expect(page.getByText('6 recipes in your personal cookbook')).toBeVisible();
    await expect(page.getByText('Page 2 of 2')).toBeHidden(); // single page left
  });
});

test.describe('generation limit', () => {
  test('after 10 generations the UI explains that the daily limit is reached', async ({ page }) => {
    await createLoggedInUser(page);
    for (let i = 0; i < 10; i++) {
      expect((await page.request.post(`${API}/recipes/generate`, { data: GENERATE })).ok()).toBe(
        true,
      );
    }

    await page.goto('/');
    await page.getByRole('button', { name: 'Generate recipe' }).click();

    await expect(page.getByText(/Daily limit of 10 recipe generations reached/)).toBeVisible();
  });
});
