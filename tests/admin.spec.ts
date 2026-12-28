import { expect, test } from "@playwright/test";
import * as data from "../src/data/portfolio";
import { checkContent } from "../src/lib/completeness";
import { imageType } from "../src/lib/images";
import { identitySchema, linksSchema, projectSchema, seoSchema } from "../src/lib/schemas";
import { shrinkImage } from "../src/lib/shrink-image";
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
  await expect(page.locator("#login-error")).toHaveText(/Email atau password salah\.|Supabase belum diatur/, { timeout: 15_000 });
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
  const save = (change: object) => projectSchema.safeParse({ ...project, imageUrl: "", extraImages: [], ...change });
  expect(save({}).success).toBe(true);
  for (const liveUrl of ["javascript:alert(1)", "ftp://example.com", "example.com"]) expect(save({ liveUrl }).success, liveUrl).toBe(false);
  for (const slug of ["", "Has Space", "../admin", "-dash"]) expect(save({ slug }).success, slug).toBe(false);
  for (const imageUrl of ["https://example.com/a.png", "//example.com/a.png", "data:image/png;base64,AA"]) expect(save({ imageUrl }).success, imageUrl).toBe(false);
  expect(save({ extraImages: ["/a.png", "", "/b.png"] }).data?.extraImages).toEqual(["/a.png", "/b.png"]);
  expect(save({ extraImages: ["https://example.com/a.png"] }).success).toBe(false);
  expect(save({ extraImages: Array(5).fill("/a.png") }).error?.issues[0].message).toBe("Maksimal 5 gambar per proyek.");
  expect(save({ features: [" One ", "", "Two"], liveUrl: "" }).data).toMatchObject({ features: ["One", "Two"], liveUrl: null });
  expect(save({ approach: [{ title: "", body: "Text" }] }).error?.issues[0].message).toBe("Setiap langkah pendekatan perlu judul.");

  // The starter links are unfinished, and must stay savable while they are fixed one at a time.
  const links = data.socialLinks.map((link, index) => ({ ...link, id: `00000000-0000-4000-8000-00000000000${index}` }));
  expect(linksSchema.safeParse({ email: data.profile.email, links }).success).toBe(true);
  expect(linksSchema.safeParse({ email: data.profile.email, links: [{ ...links[0], href: "javascript:alert(1)" }] }).success).toBe(false);
  expect(seoSchema.parse({ ...data.seo, url: "https://example.com/path/", imageUrl: "" })).toMatchObject({ url: "https://example.com", imageUrl: "/opengraph-image.png" });

  expect(identitySchema.parse({ ...data.profile, contactText: " Hire me. " })).toMatchObject({ contactText: "Hire me." });
  expect(identitySchema.safeParse({ ...data.profile, contactText: " " }).error?.issues[0].message).toBe("Kalimat ajakan kontak wajib diisi.");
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

test("large images are made smaller before the upload, small ones stay as they are", async ({ page }) => {
  const results = await page.evaluate(`(async () => {
    const shrinkImage = ${shrinkImage};
    const draw = async (width, height) => {
      const canvas = Object.assign(document.createElement("canvas"), { width, height });
      const context = canvas.getContext("2d");
      // Noise in the top half makes the PNG large; the bottom half stays transparent.
      const noise = context.createImageData(width, height / 2);
      for (let i = 0; i < noise.data.length; i++) noise.data[i] = i % 4 === 3 ? 255 : Math.random() * 60;
      context.putImageData(noise, 0, 0);
      return new File([await new Promise((done) => canvas.toBlob(done))], "a.png", { type: "image/png" });
    };
    const look = async (file, type) => {
      const blob = await shrinkImage(file, type);
      const image = await createImageBitmap(blob);
      const context = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height }).getContext("2d");
      context.drawImage(image, 0, 0);
      return { type: blob.type, size: [image.width, image.height], smaller: blob.size < file.size, bottom: [...context.getImageData(5, image.height - 5, 1, 1).data] };
    };
    const large = await draw(3000, 1500);
    const small = await draw(40, 20);
    const broken = new File([new Uint8Array(400 * 1024)], "a.png", { type: "image/png" });
    return { webp: await look(large, "image/webp"), jpeg: await look(large, "image/jpeg"), small: (await shrinkImage(small, "image/webp")) === small, broken: (await shrinkImage(broken, "image/webp")) === broken };
  })()`);
  expect(results).toEqual({
    webp: { type: "image/webp", size: [2400, 1200], smaller: true, bottom: [0, 0, 0, 0] },
    jpeg: { type: "image/jpeg", size: [2400, 1200], smaller: true, bottom: [255, 255, 255, 255] },
    small: true,
    broken: true,
  });
});
