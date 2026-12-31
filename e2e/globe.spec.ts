import { expect, test } from "@playwright/test";

test("reduced motion stays on while browsing grouped trips", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/where.html");
  await expect(page.locator("#place")).toHaveText("SF Bay Area");
  await page.getByRole("button", { name: /Nov 2026 Australia/ }).click();
  await expect(
    page.getByRole("button", { name: "Resume animation" }),
  ).toBeVisible();
  await expect(page.locator("#place")).toHaveText(/Sydney|Hamilton Island/);
  await page.locator("#globe").press("Home");
  await expect(page.locator("#place")).toHaveText("SF Bay Area");
});

test("rapid navigation keeps the final selection", async ({ page }) => {
  await page.goto("/where.html");
  const prev = page.getByRole("button", { name: "Previous stop" });
  await prev.click();
  await prev.click();
  await expect(page.locator("#place")).toHaveText("Washington, DC");
  await page.locator("#home").click();
  await expect(page.locator("#place")).toHaveText("SF Bay Area");
});
