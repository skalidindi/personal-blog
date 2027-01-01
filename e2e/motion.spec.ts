import { expect, test } from "@playwright/test";

test("the signature only draws once and the portrait takes a short flight", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForFunction(
    () => localStorage.getItem("signature-seen") === "1",
  );
  await page.reload();
  await expect(page.locator(".home h1 svg")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.locator(".postcard").hover();
  await expect
    .poll(() =>
      page.locator("animateMotion").evaluate((el: SVGAnimateMotionElement) => {
        try {
          return Number.isFinite(el.getStartTime());
        } catch {
          return false;
        }
      }),
    )
    .toBe(true);
});

test("Pastry previews load on intent and dismiss without taking focus", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("pastry-light")) requests.push(r.url());
  });
  await page.goto("/projects");
  const title = page.getByRole("link", { name: "Pastry", exact: true });
  const card = page.locator(".project-preview");
  expect(requests).toHaveLength(0);
  await title.hover();
  await expect(card).toBeInViewport({ ratio: 1 });
  await expect
    .poll(() => card.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await page.mouse.move(0, 0);
  await title.focus();
  await expect(card).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(title).toBeFocused();
  await expect(card).toHaveCount(0);
});

test("reduced motion leaves the content and theme switch usable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator(".home h1 svg")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.locator(".postcard").hover();
  await expect(page.locator(".postcard")).toHaveCSS(
    "transition-duration",
    "0s",
  );
  await page.getByRole("button", { name: "Dark", exact: true }).click();
  await expect(page.locator("html")).toHaveClass("dark");
  await expect(
    page.getByRole("button", { name: "Light", exact: true }),
  ).toBeVisible();
});

test("the article title keeps its transition identity between pages", async ({
  page,
}) => {
  await page.goto("/blog");
  const title = page.locator(".entry h2").first();
  const name = await title.evaluate(
    (el) => getComputedStyle(el).viewTransitionName,
  );
  expect(name).toMatch(/^article-/);
  await title.getByRole("link").click();
  await expect(page.locator(".reading-header h1")).toHaveCSS(
    "view-transition-name",
    name,
  );
});

test.describe("touch navigation", () => {
  test.use({ hasTouch: true, viewport: { width: 820, height: 1024 } });
  test("a single tap follows the project link without fetching a preview", async ({
    page,
    context,
  }) => {
    await context.route("https://pastry.santoshk.me/**", (route) =>
      route.fulfill({ body: "Pastry" }),
    );
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));
    await page.goto("/projects");
    const opening = page.waitForEvent("popup");
    await page.getByRole("link", { name: "Pastry", exact: true }).tap();
    const target = await opening;
    await expect(target).toHaveURL("https://pastry.santoshk.me/");
    expect(requests.some((url) => url.includes("pastry-light"))).toBe(false);
  });
});
