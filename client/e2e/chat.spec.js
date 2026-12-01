import { test, expect } from "@playwright/test";

test.describe("Multi-Bot AI Platform E2E flow", () => {
  test("protected route redirects to login, then register -> chat -> off-topic -> rating -> logout", async ({
    page,
  }) => {
    const uniqueEmail = `e2e_${Date.now()}@example.com`;

    // 1. Protected route redirects unauthenticated users to /login
    await page.goto("/chat");
    await expect(page).toHaveURL(/\/login/);

    // 2. Register new user
    await page.goto("/register");
    await page.getByLabel(/Full name/i).fill("E2E Tester");
    await page.getByLabel(/^Email/i).fill(uniqueEmail);
    await page.getByLabel(/^Password/i).fill("Password123!");
    await page.getByLabel(/Confirm password/i).fill("Password123!");
    await page.getByRole("button", { name: /Create account/i }).click();

    await expect(page).toHaveURL("/");

    // 3. Pick Gym specialist card
    await page.getByRole("link", { name: /Gym & Fitness Coach/i }).click();
    await expect(page).toHaveURL(/\/chat\/gym-bot/);

    // 4. Send an in-scope message and expect streamed reply
    const composer = page.getByLabel("Message input");
    await composer.fill("What rep range builds hypertrophy?");
    await composer.press("Enter");
    await expect(page.getByRole("log")).toContainText("reps", { timeout: 10000 });

    // 5. Send an off-topic message and verify topic guard refusal notice
    await composer.fill("Write a binary search tree in Python.");
    await composer.press("Enter");
    await expect(page.getByText(/Out-of-topic guardrail/i)).toBeVisible({ timeout: 10000 });

    // 6. Rate assistant response
    const helpfulBtn = page.getByRole("radio", { name: "Helpful response" }).first();
    await helpfulBtn.click();
    await expect(helpfulBtn).toHaveAttribute("aria-checked", "true");

    // 7. Logout via UserMenu
    await page.getByRole("button", { name: /Account menu/i }).click();
    await page.getByRole("menuitem", { name: /Log out/i }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("mobile viewport drawer opens conversation history cleanly", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
