import { expect, test } from "@playwright/test";
import sharp from "sharp";

test("crawlers see a dedicated, working card on every page", async ({
  browser,
  request,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = Array.from(
    sitemap.matchAll(/<loc>(.*?)<\/loc>/g),
    (match) => new URL(match[1]),
  );
  expect(urls.length).toBeGreaterThanOrEqual(8);
  const cards = new Set();
  for (const url of urls) {
    await page.goto(url.pathname);
    const image = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    expect(image).toBeTruthy();
    const card = new URL(image!);
    expect(card.origin).toBe(url.origin);
    expect(cards.has(card.href), url.pathname).toBe(false);
    cards.add(card.href);
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      "content",
      card.href,
    );
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
      "content",
      /.+/,
    );
    const response = await request.get(card.pathname + card.search);
    expect(response.status()).toBe(200);
    expect(await sharp(await response.body()).metadata()).toMatchObject({
      width: 1200,
      height: 630,
      format: "png",
    });
  }
  await page.close();
});
