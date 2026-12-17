import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL || "http://127.0.0.1:8099";
const CHROME = process.env.CHROME_PATH;
if (!CHROME) throw new Error("CHROME_PATH gerekli");

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});

const errors = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("pageerror", (error) => errors.push(String(error)));
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});

await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
if (!(await page.locator("#hero-net").isVisible())) throw new Error("hero 3D canvas görünmüyor");
const caseCount = await page.locator(".row").count();
if (caseCount !== 7) throw new Error(`vaka sayısı 7 değil: ${caseCount}`);
const projectCount = await page.locator(".project").count();
if (projectCount !== 10) throw new Error(`proje dosyası 10 değil: ${projectCount}`);
const stat = await page.locator('.stats [data-count="7"]').count();
if (stat !== 1) throw new Error("hero vaka sayacı 7 değil");
await page.click("#sector-toggle");
const menuCount = await page.locator("#sector-menu-list a").count();
if (menuCount !== 16) throw new Error(`menüde 16 değil: ${menuCount}`);
await page.keyboard.press("Escape");
if (!(await page.locator("#sector-menu").isHidden())) throw new Error("Escape kapatmadı");

await page.goto(`${BASE}/sektorler.html#saglik`, { waitUntil: "networkidle" });
await page.waitForFunction(() => document.querySelector("#agent-title")?.textContent.includes("Sağlık"));
const rowCount = await page.locator("#sector-list .sector-list__row").count();
if (rowCount !== 16) throw new Error(`sektör listesi 16 değil: ${rowCount}`);
const tabCount = await page.locator("#department-tabs button").count();
if (tabCount < 2) throw new Error(`departman sekmesi az: ${tabCount}`);
const workCount = await page.locator(".work").count();
if (workCount < 1) throw new Error("iş kaydı yok");
await page.locator("#department-tabs button").nth(1).click();
await page.waitForFunction(() => document.querySelectorAll('.agent__tab[aria-selected="true"]').length === 1);
const workAfterTab = await page.locator(".work").count();
if (workAfterTab < 1) throw new Error("departman değişince iş kaydı yok");
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
if (overflow > 0) throw new Error(`taşma: ${overflow}`);

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
mobile.on("pageerror", (error) => errors.push(String(error)));
await mobile.goto(`${BASE}/`, { waitUntil: "networkidle" });
if (!(await mobile.locator("#menu-toggle").isVisible())) throw new Error("mobil menü düğmesi görünmüyor");
await mobile.click("#menu-toggle");
if (!(await mobile.locator("#site-nav").isVisible())) throw new Error("mobil menü açılmadı");
if (!(await mobile.locator("#sector-toggle").isVisible())) throw new Error("mobil menü görünmüyor");
await mobile.click("#sector-toggle");
if ((await mobile.locator("#sector-menu-list a").count()) !== 16) throw new Error("mobil menüde 16 değil");
const mobileOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth - innerWidth);
if (mobileOverflow > 0) throw new Error(`mobil taşma: ${mobileOverflow}`);

await mobile.goto(`${BASE}/sektorler.html#saglik`, { waitUntil: "networkidle" });
await mobile.waitForFunction(() => document.querySelector("#agent-title")?.textContent.includes("Sağlık"));
const mobileRows = await mobile.locator("#sector-rail button").count();
if (mobileRows !== 16) throw new Error(`mobil sektör rayı 16 değil: ${mobileRows}`);
if (!(await mobile.locator("#sector-select").isVisible())) throw new Error("mobil sektör seçici görünmüyor");
if ((await mobile.locator("#sector-select option").count()) !== 16) throw new Error("mobil seçicide 16 sektör yok");
const deptValues = await mobile.locator("#department-select option").evaluateAll((options) => options.map((option) => option.value));
if (deptValues.length < 2) throw new Error("mobil departman seçici az");
await mobile.selectOption("#department-select", deptValues[1]);
await mobile.waitForFunction(() => document.querySelector(".dept h3")?.textContent.includes("Klinik operasyon"));
if ((await mobile.locator(".work").count()) < 1) throw new Error("mobil iş kaydı yok");
const mobileSectorOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth - innerWidth);
if (mobileSectorOverflow > 0) throw new Error(`mobil sektör taşması: ${mobileSectorOverflow}`);

const narrow = await browser.newPage({ viewport: { width: 320, height: 800 } });
narrow.on("pageerror", (error) => errors.push(String(error)));
await narrow.goto(`${BASE}/`, { waitUntil: "networkidle" });
const narrowOverflow = await narrow.evaluate(() => document.documentElement.scrollWidth - innerWidth);
if (narrowOverflow > 0) throw new Error(`320 taşma: ${narrowOverflow}`);

if (errors.length) throw new Error(errors.join("\n"));
console.log("PASS menü 16 · sektör 16 · departman · iş · mobil · 320 taşma 0");
await browser.close();
