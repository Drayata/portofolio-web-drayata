import { expect, test } from "@playwright/test";
import { axisTop, compare, formatShare } from "../src/lib/format";
import { deviceOf, isBot, sourceOf, visitSchema } from "../src/lib/visits";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const ANDROID_TABLET = "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const CUBOT_PHONE = "Mozilla/5.0 (Linux; Android 11; CUBOT X50) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";

test("visits are sorted by source, and utm_source wins over the referrer", () => {
  const cases: Array<[referrer: string, campaign: string, source: string]> = [
    ["www.google.co.id", "", "Google"],
    ["www.linkedin.com", "", "LinkedIn"],
    ["lnkd.in", "", "LinkedIn"],
    ["com.linkedin.android", "", "LinkedIn"],
    ["github.com", "", "GitHub"],
    ["", "", "Langsung"],
    ["www.drayata.my.id", "", "Langsung"],
    ["drayata.my.id", "", "Langsung"],
    ["www.google.com", "LinkedIn", "LinkedIn"],
    ["", "newsletter", "Lainnya"],
    ["notgoogle.com", "", "Lainnya"],
    ["github.com.example.org", "", "Lainnya"],
  ];
  for (const [referrer, campaign, source] of cases) expect(sourceOf(referrer, campaign, "www.drayata.my.id"), `${referrer} ${campaign}`).toBe(source);
});

test("devices and bots are told apart", () => {
  expect(deviceOf(IPHONE, true)).toBe("Ponsel");
  expect(deviceOf(CUBOT_PHONE, true)).toBe("Ponsel");
  expect(deviceOf(ANDROID_TABLET, true)).toBe("Tablet");
  expect(deviceOf(MAC, true)).toBe("Tablet");
  expect(deviceOf(MAC, false)).toBe("Desktop");
  for (const person of [IPHONE, MAC, ANDROID_TABLET, CUBOT_PHONE]) expect(isBot(person)).toBe(false);
  for (const bot of ["", "curl/8.1", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", `${MAC} HeadlessChrome/140.0`, "Mozilla/5.0 (compatible; AhrefsBot/7.0)"]) expect(isBot(bot), bot).toBe(true);
});

test("changes against an empty period say Baru instead of a percentage", () => {
  expect(compare(5, 0)).toEqual({ text: "Baru", down: false });
  expect(compare(0, 0)).toBeNull();
  expect(compare(0, 4)).toEqual({ text: "−100,0%", down: true });
  expect(compare(12, 10)).toEqual({ text: "+20,0%", down: false });
  expect(formatShare(0, 0)).toBe("0%");
  expect(formatShare(1, 20)).toBe("5,0%");
  for (const highest of [0, 1, 25, 301, 9999, 1_234_567]) {
    expect(axisTop(highest)).toBeGreaterThan(highest);
    expect(axisTop(highest) % 4).toBe(0);
  }
});

test("the visit endpoint turns away other sites, large bodies and invalid data", async ({ request, baseURL }) => {
  const view = { kind: "view", id: "0b0c7f0e-8a43-4a9e-8f5b-2f6f3a3f9f10", path: "/", referrer: "", campaign: "", touch: false };
  const send = (origin: string, data: string) => request.post("/api/visit", { headers: { origin, "content-type": "text/plain" }, data });
  expect((await send("https://example.com", JSON.stringify(view))).status()).toBe(403);
  expect((await send("", JSON.stringify(view))).status()).toBe(403);
  expect((await send(baseURL!, "x".repeat(2000))).status()).toBe(413);
  expect((await send(baseURL!, JSON.stringify(view))).status()).toBe(204);
  expect((await request.get("/api/visit")).status()).toBe(405);

  expect(visitSchema.safeParse(view).success).toBe(true);
  for (const wrong of [{ path: "https://example.com" }, { id: "1" }, { kind: "contact", channel: "Fax" }, { kind: "time", visibleMs: -1 }]) {
    expect(visitSchema.safeParse({ ...view, ...wrong }).success, JSON.stringify(wrong)).toBe(false);
  }
});
