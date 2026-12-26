import { expect, type Page } from '@playwright/test';

export const PASSWORD = 'Passw0rd!Test';

export const uniqueEmail = (prefix = 'e2e') =>
  `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.test`;

/** Walks through the 3-step registration form. */
export async function register(page: Page, email: string) {
  await page.goto('/register');

  await page.getByLabel('First name').fill('Anna');
  await page.getByLabel('Last name').fill('Tester');
  await page.getByLabel('Date of birth').fill('1995-04-12');
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByLabel('Email address').fill(email);
  await expect(page.getByText('Email is available')).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByLabel(/^Password/).fill(PASSWORD);
  await page.getByLabel(/^Confirm password/).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/register\/success/);
}

export async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel(/^Password/).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

/** Registers through the API (fast) and logs the browser in through the UI-free cookie. */
export async function createLoggedInUser(page: Page, email = uniqueEmail()) {
  const response = await page.request.post('http://localhost:3002/auth/register', {
    data: { firstName: 'Anna', lastName: 'Tester', email, password: PASSWORD, gender: 'female' },
  });
  expect(response.ok()).toBe(true);
  const { user } = await response.json();

  // The app treats the session as "logged in" when it finds the profile in
  // localStorage; the API session itself is the HttpOnly cookie set above.
  const cookies = await page.request.storageState();
  await page.context().addCookies(cookies.cookies);
  await page.addInitScript(
    (profile) => localStorage.setItem('user', JSON.stringify(profile)),
    user,
  );
  return { email, user };
}
