import { createClient } from "@supabase/supabase-js";
import { expect, test, type APIRequestContext, type Browser, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

// Who may change content, and what the public can see of it.
// These tests need a database and are skipped without one. They only read, except for one draft that is removed again.

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const { NEXT_PUBLIC_SUPABASE_URL: url = "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key = "" } = process.env;
const admin = { email: process.env.TEST_ADMIN_EMAIL ?? "", password: process.env.TEST_ADMIN_PASSWORD ?? "" };
const outsider = { email: process.env.TEST_USER_EMAIL ?? "", password: process.env.TEST_USER_PASSWORD ?? "" };

const ACTIONS_FILE = "src/app/admin/(panel)/actions.ts";
const ACTION_PAGES = ["/admin/proyek", "/admin/proyek/baru", "/admin/sertifikat", "/admin/profil"];
const REFUSED = "Sesi sudah berakhir";

/** Every Server Action in the admin's actions file, with a page that serves it. The dev server lists them once those pages are compiled. */
async function findActions(request: APIRequestContext) {
  // With this header proxy.ts lets the request through to the page, which is what compiles it.
  for (const page of ACTION_PAGES) await request.get(page, { headers: { "next-action": "none" } });
  type Manifest = { node: Record<string, { exportedName: string; filename: string; workers: Record<string, unknown> }> };
  const { node } = JSON.parse(readFileSync(".next/dev/server/server-reference-manifest.json", "utf8")) as Manifest;
  const known = Object.entries(node).filter(([, { filename }]) => filename === ACTIONS_FILE);
  const names = Array.from(readFileSync(ACTIONS_FILE, "utf8").matchAll(/^export async function (\w+)/gm), ([, name]) => name);
  return names.map((name) => {
    const [id, action] = known.find(([, { exportedName }]) => exportedName === name) ?? [];
    const page = Object.keys(action?.workers ?? {})[0]?.replace(/^app|\/\([^)]*\)|\/page$/g, "").replace("[id]", "any-id");
    return { name, id: id ?? "", page: page ?? "" };
  });
}

/** Calls the action the way the browser does. The arguments are invalid, so nothing is written even if a check were missing. */
async function call(request: APIRequestContext, { id, page }: { id: string; page: string }, baseURL: string) {
  const headers = { "next-action": id, origin: baseURL, accept: "text/x-component", "content-type": "text/plain;charset=UTF-8" };
  return (await request.post(page, { headers, data: "[]", maxRedirects: 0 })).text();
}

async function expectAllRefused(request: APIRequestContext, baseURL: string) {
  const actions = await findActions(request);
  expect(actions.length).toBeGreaterThan(10);
  for (const action of actions) {
    expect(action.id, `${action.name} was not found`).not.toBe("");
    const answer = await call(request, action, baseURL);
    expect(answer, action.name).toContain('"ok":false');
    expect(answer, action.name).toContain(REFUSED);
  }
}

async function signIn(page: Page, { email, password }: typeof admin) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Masuk" }).click();
}

test("every Server Action refuses a visitor who is not signed in (needs Supabase in .env.local)", async ({ request, baseURL }) => {
  test.skip(!url, "Set the Supabase variables in .env.local to run this test. Without them /admin is closed completely.");
  test.slow();
  await expectAllRefused(request, baseURL!);
});

test("a signed-in account that is not an admin is refused (needs TEST_USER_EMAIL and TEST_USER_PASSWORD)", async ({ page, baseURL }) => {
  test.skip(!url || !outsider.email || !outsider.password, "Set TEST_USER_EMAIL and TEST_USER_PASSWORD in .env.local to run this test.");
  test.slow();
  // The login form signs non-admins out again, so this session is made directly and handed to the browser.
  const { data, error } = await createClient(url, key).auth.signInWithPassword(outsider);
  expect(error).toBeNull();
  const name = `sb-${new URL(url).hostname.split(".")[0]}-auth-token`;
  const value = `base64-${Buffer.from(JSON.stringify(data.session)).toString("base64url")}`;
  const parts = value.match(/.{1,3180}/g)!;
  await page.context().addCookies(parts.map((part, index) => ({ name: parts.length > 1 ? `${name}.${index}` : name, value: part, url: baseURL! })));
  await page.goto("/admin");
  await expect(page).toHaveURL("/admin/login");
  await expectAllRefused(page.request, baseURL!);
});

test.describe("with a database (needs TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD)", () => {
  test.skip(!url || !admin.email || !admin.password, "Set the Supabase variables, TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD in .env.local to run these tests.");
  test.describe.configure({ mode: "serial" });

  let session: Awaited<ReturnType<typeof signedIn>>;
  async function signedIn(browser: Browser, baseURL: string) {
    const context = await browser.newContext({ baseURL });
    const page = await context.newPage();
    await signIn(page, admin);
    await expect(page).toHaveURL("/admin");
    const state = await context.storageState();
    await context.close();
    return state;
  }
  // One login for the whole group, because Supabase limits how often you can try.
  test.beforeAll(async ({ browser }, { project }) => {
    test.slow();
    session = await signedIn(browser, project.use.baseURL!);
  });

  test("the same call reaches the action when an admin makes it", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, storageState: session });
    const action = (await findActions(context.request)).find(({ name }) => name === "deleteProject")!;
    const answer = await call(context.request, action, baseURL!);
    expect(answer).toContain('"ok":false');
    expect(answer).not.toContain(REFUSED);
    await context.close();
  });

  test("a draft is a 404, is not in the sitemap and cannot be read through the public API", async ({ browser, baseURL }) => {
    test.slow();
    const context = await browser.newContext({ baseURL, storageState: session });
    const page = await context.newPage();
    const slug = `test-draft-${randomUUID().slice(0, 8)}`;
    try {
      await page.goto("/admin/proyek/baru");
      await page.getByLabel("Judul", { exact: true }).first().fill(slug);
      await expect(page.getByLabel("Alamat halaman")).toHaveValue(slug);
      await page.getByRole("button", { name: /^Simpan/ }).click();
      await expect(page).toHaveURL(/\/admin\/proyek\/[0-9a-f-]{36}$/);
      await page.goto("/admin/proyek?status=draf");
      await expect(page.getByRole("heading", { name: slug })).toBeVisible();

      expect((await page.request.get(`/projects/${slug}`)).status()).toBe(404);
      expect(await (await page.request.get("/")).text()).not.toContain(slug);
      const sitemap = await (await page.request.get("/sitemap.xml")).text();
      expect(sitemap).toContain("/certifications");
      expect(sitemap).not.toContain(slug);
      const { data, error } = await createClient(url, key).from("projects").select("slug").eq("slug", slug);
      expect(error).toBeNull();
      expect(data).toEqual([]);
    } finally {
      const db = createClient(url, key);
      await db.auth.signInWithPassword(admin);
      const { data } = await db.from("projects").delete().eq("slug", slug).eq("published", false).select("slug");
      expect(data, `remove the draft ${slug} by hand`).toEqual([{ slug }]);
      await context.close();
    }
  });

  for (const width of [360, 1440]) {
    test(`admin screens work at ${width}px`, async ({ browser, baseURL }, testInfo) => {
      test.slow();
      const context = await browser.newContext({ baseURL, storageState: session, viewport: { width, height: 900 }, reducedMotion: "reduce" });
      const page = await context.newPage();
      const problems: string[] = [];
      page.on("console", (message) => { if (message.type() === "error") problems.push(message.text()); });
      page.on("pageerror", (error) => problems.push(error.message));

      const screens = ["", "/trafik", "/proyek", "/proyek/baru", "/sertifikat", "/profil?tab=tautan", "/profil?tab=identitas", "/profil?tab=skill", "/profil?tab=seo"];
      await page.goto("/admin/proyek");
      const edit = await page.getByRole("link", { name: /^Edit / }).first().getAttribute("href", { timeout: 5000 }).catch(() => null);
      if (edit) screens.push(edit.replace("/admin", ""));
      for (const screen of screens) {
        await page.goto(`/admin${screen}`);
        await expect(page.getByRole("heading", { level: 1 }), screen).toBeVisible();
        await expect(page.getByRole("navigation", { name: "Menu admin" }), screen).toBeVisible();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, `${screen} scrolls sideways`).toBe(0);
        const name = screen.replace(/\W+/g, "-").slice(1, 30) || "dashboard";
        await page.screenshot({ path: testInfo.outputPath(`${name}-${width}.png`), fullPage: true, caret: "initial" });
      }
      expect(problems).toEqual([]);
      await context.close();
    });
  }
});
