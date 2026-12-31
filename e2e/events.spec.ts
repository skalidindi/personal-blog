import { expect, test } from "@playwright/test";

test("counts globe loads and outbound clicks only on the production hostname", async ({
  page,
  baseURL,
}) => {
  const events: string[] = [];
  const site = "https://www.santoshk.me";
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.startsWith("/events/")) {
      events.push(url.pathname);
      return route.fulfill({ status: 204 });
    }
    if (url.origin === site)
      return route.fulfill({
        response: await route.fetch({ url: baseURL + url.pathname }),
      });
    if (url.origin === baseURL) return route.continue();
    return route.abort();
  });
  await page.goto("/where.html");
  await page.goto(site + "/where.html");
  await page.goto(site + "/");
  await page.waitForSelector("script[data-cf-beacon]", { state: "attached" });
  await page.evaluate(() =>
    document.addEventListener("click", (event) => event.preventDefault()),
  );
  for (const label of ["GitHub", "LinkedIn", "X", "Email"])
    await page.getByRole("link", { name: label, exact: true }).click();
  await page.goto(site + "/projects");
  await page.waitForSelector("script[data-cf-beacon]", { state: "attached" });
  await page.evaluate(() =>
    document.addEventListener("click", (event) => event.preventDefault()),
  );
  for (const label of ["Pastry", "Website", "Source"])
    await page.getByRole("link", { name: label, exact: true }).click();
  await expect
    .poll(() => events.toSorted())
    .toEqual(
      [
        "/events/globe/open",
        "/events/social/github",
        "/events/social/linkedin",
        "/events/social/x",
        "/events/social/email",
        "/events/project/pastry/website",
        "/events/project/pastry/website",
        "/events/project/pastry/source",
      ].sort(),
    );
});
