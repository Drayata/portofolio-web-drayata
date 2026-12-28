import { expect, test } from "@playwright/test";
import * as data from "../src/data/portfolio";
import { categoriesOf, filterProjects, technologiesOf } from "../src/lib/project-filter";

const projectRoutes = [
  "/projects/ruang-usaha-kita",
  "/projects/online-bus-ticketing-database",
  "/projects/focusflow-productivity-app",
];

const pages = ["/", "/projects", "/about", "/certifications"];

test("home page shows the first five projects and opens case studies from anywhere on the card", async ({ page, request }) => {
  // Projects are edited in the admin, so the sitemap says how many there are.
  const published = (await (await request.get("/sitemap.xml")).text()).match(/\/projects\/[^<]+/g) ?? [];
  expect(published.length).toBeGreaterThan(0);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Indra Surya Adinata");
  await expect(page.locator("#work article")).toHaveCount(Math.min(5, published.length));
  await expect(page.getByRole("link", { name: /View case study/i })).toHaveCount(Math.min(5, published.length));
  await page.locator("#work article").first().click({ position: { x: 60, y: 60 } });
  await expect(page).toHaveURL(published[0] ?? "");
  await page.locator("main").getByRole("link", { name: "All projects" }).first().click();
  await expect(page).toHaveURL("/projects");
  await expect(page.locator(".project-grid article")).toHaveCount(published.length);
  await page.goto("/");
  await page.getByRole("link", { name: "View all projects" }).click();
  await expect(page).toHaveURL("/projects");
});

test("the projects page filters by text, category and technology and keeps it in the address", async ({ page }) => {
  await page.goto("/projects");
  const cards = page.locator(".project-grid article");
  const search = page.getByRole("searchbox", { name: "Search projects" });
  const total = await cards.count();
  const title = await cards.last().getByRole("heading").innerText();

  await search.pressSequentially(title);
  await expect(search).toHaveValue(title);
  await expect(cards.filter({ hasText: title })).toHaveCount(1);
  await expect.poll(() => new URL(page.url()).searchParams.get("q")).toBe(title);
  await page.reload();
  await expect(search).toHaveValue(title);
  await cards.filter({ hasText: title }).click({ position: { x: 60, y: 60 } });
  await expect(page).toHaveURL(/\/projects\/./);
  await page.goBack();
  await expect(search).toHaveValue(title);

  await search.fill("no project has these words");
  await expect(page.getByText("No projects match these filters.")).toBeVisible();
  await expect(cards).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(cards).toHaveCount(total);
  await expect(search).toBeFocused();
  await expect(page).toHaveURL("/projects");

  const category = page.getByRole("group", { name: "Category" }).getByRole("button").nth(1);
  await category.click();
  await expect(category).toHaveAttribute("aria-pressed", "true");
  await expect(cards).toHaveCount(Number(await category.locator("span").innerText()));
  // The menu link leads to the same page without filters, so the field and the buttons must follow.
  await search.fill("a");
  await page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "Projects", exact: true }).click();
  await expect(cards).toHaveCount(total);
  await expect(search).toHaveValue("");

  const technology = page.getByRole("combobox", { name: "Technology" });
  await technology.selectOption({ index: 1 });
  const name = await technology.inputValue();
  await expect(page).toHaveURL(/technology=/);
  for (const text of await cards.allInnerTexts()) expect(text).toContain(name);
});

test("project search matches every word, ignores case and keeps the order", () => {
  const [first, second, third] = data.projects;
  const projects = [first, second, { ...third, category: "web APP" }];
  const find = (change: object) => filterProjects(projects, { query: "", category: "", technology: "", ...change }).map(({ slug }) => slug);
  expect(find({})).toEqual(projects.map(({ slug }) => slug));
  expect(find({ query: "  SUPABASE marketplace " })).toEqual([first.slug]);
  expect(find({ query: "supabase flutter" })).toEqual([]);
  expect(find({ category: "Web app" })).toEqual([first.slug, third.slug]);
  expect(find({ category: "Web app", technology: "dart" })).toEqual([third.slug]);
  expect(categoriesOf([...projects, { category: "" }])).toEqual([{ name: "Web app", count: 2 }, { name: "Database", count: 1 }]);
  expect(technologiesOf([{ stack: ["b", "A"] }, { stack: ["a", "c"] }])).toEqual(["A", "b", "c"]);
});

test("primary navigation reaches all pages and marks the current one", async ({ page }) => {
  const issues: string[] = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) issues.push(message.text());
  });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary navigation" });
  for (const [label, url] of [["About", "/about"], ["Certifications", "/certifications"], ["Projects", "/projects"]]) {
    await nav.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(url);
    await expect(nav.locator('[aria-current="page"]')).toHaveText(label);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  }
  expect(issues).toEqual([]);
});

test("about page has contact actions without template links", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/about");
  await page.getByRole("button", { name: /^Copy /i }).click();
  await expect(page.getByText("Email address copied to clipboard.")).toBeAttached();
  await expect(page.locator('.social-row a[href*="USERNAME"]')).toHaveCount(0);
});

for (const route of projectRoutes) {
  test(`${route} renders a complete case study`, async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "What exists today" })).toBeVisible();
    await expect(page.getByText("Next case study")).toBeVisible();
  });
}

test("old resume URL redirects and custom 404 renders", async ({ page }) => {
  await page.goto("/resume");
  await expect(page).toHaveURL("/about");
  await page.goto("/projects/not-a-real-project");
  await expect(page.getByRole("heading", { name: "This route is outside the map." })).toBeVisible();
});

for (const path of ["/not-a-real-page", "/projects/not-a-real-project"]) {
  test(`${path} returns 404 inside a single site header and footer`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "This route is outside the map." })).toBeVisible();
    await expect(page.locator(".site-header")).toHaveCount(1);
    await expect(page.locator(".site-footer")).toHaveCount(1);
  });
}

test("mobile menu is keyboard-dismissible and pages do not overflow", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open navigation" });
  await menu.click();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toHaveCount(0);
  const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(hasOverflow).toBe(false);
});

test("supports reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".reveal").first()).toHaveCSS("opacity", "1");
});

for (const viewport of [
  { width: 360, height: 800 },
  { width: 768, height: 900 },
  { width: 1024, height: 900 },
  { width: 1440, height: 1000 },
]) {
  for (const path of [...pages, projectRoutes[0]]) test(`${path} visual surface at ${viewport.width}px`, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.evaluate(async () => { await document.fonts.ready; });
    const overflow = await page.evaluate(() => ({
      hasOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      offenders: Array.from(document.querySelectorAll("body *"))
        .filter((element) => element.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
        .slice(0, 8)
        .map((element) => `${element.tagName.toLowerCase()}.${element.className}`),
    }));
    expect(overflow, JSON.stringify(overflow.offenders)).toMatchObject({ hasOverflow: false });
    expect(errors).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`page-${viewport.width}.png`), fullPage: true });
  });
}

test("homepage exposes consistent site name and crawlable raster favicons", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "Drayata");
  await expect(page.locator('meta[name="application-name"]')).toHaveAttribute("content", "Drayata");
  const iconHrefs = await page.locator('head link[rel="icon"], head link[rel="apple-touch-icon"]').evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
  expect(iconHrefs).toEqual(expect.arrayContaining(["/icon-192.png", "/favicon.ico", "/apple-touch-icon.png"]));
  for (const iconPath of ["/icon-192.png", "/favicon.ico", "/apple-touch-icon.png", "/icon.svg", "/opengraph-image.png"]) {
    expect((await request.get(iconPath)).status()).toBe(200);
  }
  const ldEntries = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
    nodes.flatMap((node) => {
      const parsed = JSON.parse(node.textContent || "null");
      return Array.isArray(parsed) ? parsed : [parsed];
    }),
  );
  const website = ldEntries.find((entry) => entry?.["@type"] === "WebSite");
  expect(website).toMatchObject({ name: "Drayata", url: "https://www.drayata.my.id/" });

  await page.goto("/projects/ruang-usaha-kita");
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "Drayata");
});
