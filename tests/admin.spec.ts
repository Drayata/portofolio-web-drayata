import { expect, test } from "@playwright/test";
import * as data from "../src/data/portfolio";
import { checkContent } from "../src/lib/completeness";
import { imageType } from "../src/lib/images";
import { linksSchema, projectSchema, seoSchema } from "../src/lib/schemas";
import { slugify } from "../src/lib/utils";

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

test("saved content is checked on the server", () => {
  const [project] = data.projects;
  const save = (change: object) => projectSchema.safeParse({ ...project, imageUrl: "", ...change });
  expect(save({}).success).toBe(true);
  for (const liveUrl of ["javascript:alert(1)", "ftp://example.com", "example.com"]) expect(save({ liveUrl }).success, liveUrl).toBe(false);
  for (const slug of ["", "Has Space", "../admin", "-dash"]) expect(save({ slug }).success, slug).toBe(false);
  for (const imageUrl of ["https://example.com/a.png", "//example.com/a.png", "data:image/png;base64,AA"]) expect(save({ imageUrl }).success, imageUrl).toBe(false);
  expect(save({ features: [" One ", "", "Two"], liveUrl: "" }).data).toMatchObject({ features: ["One", "Two"], liveUrl: null });
  expect(save({ approach: [{ title: "", body: "Text" }] }).error?.issues[0].message).toBe("Setiap langkah pendekatan perlu judul.");

  // The starter links are unfinished, and must stay savable while they are fixed one at a time.
  const links = data.socialLinks.map((link, index) => ({ ...link, id: `00000000-0000-4000-8000-00000000000${index}` }));
  expect(linksSchema.safeParse({ email: data.profile.email, links }).success).toBe(true);
  expect(linksSchema.safeParse({ email: data.profile.email, links: [{ ...links[0], href: "javascript:alert(1)" }] }).success).toBe(false);
  expect(seoSchema.parse({ ...data.seo, url: "https://example.com/path/", imageUrl: "" })).toMatchObject({ url: "https://example.com", imageUrl: "/opengraph-image.png" });
});

test("an image is recognised by its content, not its name", () => {
  const bytes = (text: string) => Uint8Array.from(text, (letter) => letter.charCodeAt(0));
  expect(imageType(bytes("\xff\xd8\xff\xe0"))).toBe("image/jpeg");
  expect(imageType(bytes("\x89PNG\r\n\x1a\n"))).toBe("image/png");
  expect(imageType(bytes("RIFF\0\0\0\0WEBPVP8 "))).toBe("image/webp");
  expect(imageType(bytes("\0\0\0\x1cftypavif"))).toBe("image/avif");
  expect(imageType(bytes("\0\0\0\x1cftypmp42"))).toBeNull();
  expect(imageType(bytes("<svg onload=alert(1)>"))).toBeNull();
});

test("page addresses are made from titles", () => {
  expect(slugify("  Café Ünïcode & Co! ")).toBe("cafe-unicode-co");
  expect(slugify("!!!")).toBe("");
});
