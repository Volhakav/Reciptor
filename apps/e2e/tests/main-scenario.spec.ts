import { expect, test } from '@playwright/test';
import { PASSWORD, register, signIn, uniqueEmail } from './helpers';

// The core journey of the product, through the real UI, backend and database:
// register -> sign in -> generate -> save -> browse saved -> remove -> history -> sign out.
test('a new user registers, generates, saves and removes a recipe, then signs out', async ({
  page,
}) => {
  const email = uniqueEmail();

  await test.step('register through the three-step form', async () => {
    await register(page, email);
    await expect(page.getByRole('heading', { name: /account/i }).first()).toBeVisible();
  });

  await test.step('sign in', async () => {
    await page.getByRole('link', { name: 'Go to sign in' }).click();
    await signIn(page, email);
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('button', { name: 'Generate recipe' })).toBeVisible();
  });

  await test.step('generate recipes from the default ingredients', async () => {
    await page.getByRole('button', { name: 'Generate recipe' }).click();
    // Three different recipes come back; the first one is shown and the others are one click away.
    await expect(page.getByText('Fake Chicken Skillet').first()).toBeVisible();
    await expect(page.getByText(/Pan-fry the chicken/)).toBeVisible();
    for (const name of ['Recipe 1', 'Recipe 2', 'Recipe 3']) {
      await expect(page.getByRole('button', { name })).toBeVisible();
    }

    await page.getByRole('button', { name: 'Recipe 2' }).click();
    await expect(page.getByText('Fake Spinach Omelette').first()).toBeVisible();
    await page.getByRole('button', { name: 'Recipe 3' }).click();
    await expect(page.getByText('Fake Protein Bowl').first()).toBeVisible();
    await page.getByRole('button', { name: 'Recipe 1' }).click();
  });

  await test.step('save the recipe', async () => {
    await page.getByRole('button', { name: 'Save recipe' }).click();
    await expect(page.getByRole('button', { name: 'Saved' })).toBeDisabled();
  });

  await test.step('it appears in the saved list', async () => {
    await page.getByRole('link', { name: 'Saved' }).click();
    await expect(page).toHaveURL(/\/favorites/);
    await expect(page.getByRole('heading', { name: 'Fake Chicken Skillet' })).toBeVisible();
    await expect(page.getByText('1 recipe in your personal cookbook')).toBeVisible();
  });

  await test.step('removing it asks for confirmation', async () => {
    await page.getByRole('button', { name: 'Remove Fake Chicken Skillet from saved' }).click();
    const dialog = page.getByRole('dialog', { name: 'Remove from saved?' });
    await expect(dialog).toBeVisible();

    // Cancel keeps it ...
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('heading', { name: 'Fake Chicken Skillet' })).toBeVisible();

    // ... confirm removes it.
    await page.getByRole('button', { name: 'Remove Fake Chicken Skillet from saved' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Remove' }).click();
    await expect(page.getByRole('heading', { name: 'Nothing saved yet' })).toBeVisible();
  });

  await test.step('the recipe is still in the history', async () => {
    await page.getByRole('link', { name: 'History' }).click();
    await expect(page.getByRole('heading', { name: 'Fake Chicken Skillet' })).toBeVisible();
    await expect(page.getByText('3 recipes generated')).toBeVisible();
  });

  await test.step('sign out clears the session on the server too', async () => {
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/login/);

    const afterLogout = await page.request.get('http://localhost:3002/recipes/history');
    expect(afterLogout.status()).toBe(401);

    await page.goto('/favorites');
    await expect(page).toHaveURL(/\/login/);
  });

  await test.step('the same user can sign in again and still sees the history', async () => {
    await signIn(page, email, PASSWORD);
    await expect(page).toHaveURL('/');
    await page.getByRole('link', { name: 'History' }).click();
    await expect(page.getByRole('heading', { name: 'Fake Spinach Omelette' })).toBeVisible();
  });
});
