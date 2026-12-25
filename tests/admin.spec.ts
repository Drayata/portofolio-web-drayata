import { expect, test } from "@playwright/test";
import * as data from "../src/data/portfolio";
import { checkContent } from "../src/lib/completeness";

test("admin pages send signed-out visitors to the login page", async ({ page }) => {
  const paths = ["/admin", "/admin/trafik", "/admin/proyek", "/admin/proyek/baru", "/admin/proyek/any-id", "/admin/sertifikat", "/admin/profil?tab=seo"];
  for (const path of paths) {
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

test("the starting content passes 10 of 21 checks", () => {
  const withIds = <T,>(items: readonly T[]) => items.map((item, index) => ({ ...item, id: String(index) }));
  const content = {
    profile: data.profile,
    seo: data.seo,
    socialLinks: withIds(data.socialLinks),
    projects: withIds(data.projects).map((project) => ({ ...project, published: true, firstPublishedAt: null })),
    certifications: withIds(data.certifications),
    skills: withIds(data.skills),
    timeline: withIds(data.timeline),
  };
  const result = checkContent(content, false);
  expect(result).toMatchObject({ total: 21, passed: 10, percent: 48 });
  expect(result.issues.map(({ href }) => href)).toEqual([
    "/admin/sertifikat", "/admin/profil?tab=tautan", "/admin/proyek", "/admin/profil?tab=identitas", "/admin/profil?tab=skill",
  ]);
});
