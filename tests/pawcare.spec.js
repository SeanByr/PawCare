const { test, expect } = require("@playwright/test");

const BASE = "http://localhost:3000";

// Logs a user in through the login form. Reused by several tests (DRY).
async function login(page, email, password) {
  await page.goto(`${BASE}/login`);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
}

test("T-01 valid login reaches the home page", async ({ page }) => {
  await login(page, "alice@pawcare.test", "Password1!");
  // The Logout button only shows when logged in
  await expect(page.locator('button:has-text("Logout")')).toBeVisible();
});

test("T-02 wrong password shows a generic error", async ({ page }) => {
  await login(page, "alice@pawcare.test", "wrongpassword");
  await expect(page.locator(".error")).toHaveText(/Invalid email or password/);
});

test("T-05 vet search finds a match", async ({ page }) => {
  await page.goto(`${BASE}/vets`);
  await page.fill('input[name="search"]', "kelly");
  await page.click('button[type="submit"]');
  await expect(page.locator("body")).toContainText("Dr. Sarah Kelly");
});

test("T-12 cannot view another user's appointment (IDOR)", async ({ page }) => {
  await login(page, "alice@pawcare.test", "Password1!");
  await page.goto(`${BASE}/appointments/2`); // Bob's appointment
  await expect(page.locator("body")).toContainText("Appointment not found");
});

test("T-14 pet owner is denied admin access", async ({ page }) => {
  await login(page, "alice@pawcare.test", "Password1!");
  await page.goto(`${BASE}/admin`);
  await expect(page.locator("body")).toContainText("Access Denied");
});
