import { expect, test } from "@playwright/test";

test("the underline draws on every homepage load", async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener("animationend", (event) => {
      if (
        event.animationName === "autograph" &&
        event.target instanceof SVGElement
      )
        event.target.setAttribute("data-drawn", "true");
    });
  });
  const underline = page.locator(".home h1 svg");
  await page.goto("/");
  await expect(underline).toHaveAttribute("data-drawn", "true");
  await page.reload();
  await expect(underline).toHaveAttribute("data-drawn", "true");
});

test("the plane flies the loop and returns to rest", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".sf-clock time")).toBeVisible();
  const trail = page.locator(".postcard > svg");
  await trail.evaluate((svg: SVGSVGElement) => svg.pauseAnimations());
  await page.locator(".postcard").hover();
  const [start, turn, landed] = await trail.evaluate((svg: SVGSVGElement) => {
    const plane = svg.querySelector<SVGPathElement>(".paper-plane path")!;
    const path = svg.querySelector("path")!;
    const begin = svg.getCurrentTime();
    return [0.08, 0.43, 0.91].map((t) => {
      svg.setCurrentTime(begin + t);
      const m = path.getCTM()!.inverse().multiply(plane.getCTM()!);
      return {
        x: m.e,
        y: m.f,
        scale: Math.hypot(m.a, m.b),
        angle: Math.atan2(m.b, m.a),
      };
    });
  });
  expect(start.x).toBeLessThan(-190);
  expect(start.scale).toBeLessThan(1);
  expect(Math.abs(turn.angle)).toBeGreaterThan(1);
  expect(landed.x).toBeCloseTo(0);
  expect(landed.y).toBeCloseTo(0);
  expect(landed.scale).toBeCloseTo(1);
  expect(landed.angle).toBeCloseTo(0);
});

test("the SF clock follows the Pacific daylight saving change", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-03-08T09:59:30Z") });
  await page.goto("/");
  const clock = page.locator(".sf-clock time");
  await expect(clock).toHaveText("1:59 AM");
  await page.clock.fastForward(30000);
  await expect(clock).toHaveText("3:00 AM");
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
