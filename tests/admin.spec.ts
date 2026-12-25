import { expect, test } from "@playwright/test";

test("admin pages send signed-out visitors to the login page", async ({ page }) => {
  for (const path of ["/admin", "/admin/proyek"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/admin/login");
  }
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Masuk, lalu atur situsmu.");
});

test("login page stays out of search engines and the public stylesheet", async ({ page, request }) => {
  await page.goto("/admin/login");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator(".site-header")).toHaveCount(0);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--container"))).toBe("");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/admin");
});

test("a failed login shows one message and keeps the email", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("nobody@example.com");
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page.locator("#login-error")).toHaveText(/Email atau password salah\.|Supabase belum diatur/);
  await expect(page.getByLabel("Email")).toHaveValue("nobody@example.com");
  await expect(page.getByLabel("Password")).toHaveValue("");
});

for (const width of [360, 1440]) {
  test(`login page fits ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/admin/login");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    await page.screenshot({ path: testInfo.outputPath(`login-${width}.png`) });
  });
}
