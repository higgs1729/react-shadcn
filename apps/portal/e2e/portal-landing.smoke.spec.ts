import { expect, test, type Page } from "playwright/test"

// Hero はデモリールを 1 回流し、終わるかスキップするまで文字とボタンを隠す（本人 2026-12-17）
const skipReel = async (page: Page) => {
  await page.getByRole("button", { name: "スキップ" }).click({ timeout: 15_000 })
  await expect(page.locator(".hero")).toHaveClass(/is-revealed/)
}

test("serves the landing page at the site root", async ({ page }) => {
  await page.goto("/")

  await expect(page).toHaveURL(/\/$/)
  await skipReel(page)
  await expect(
    page.getByRole("heading", { name: "常に、学びを止めない", level: 1 })
  ).toBeVisible()
})

test("swaps the panel for each kind of work", async ({ page }) => {
  await page.goto("/")

  const picks = page.locator("#panel-pick")
  const appList = page.locator("#panel-app")
  const siteList = page.locator("#panel-site")

  await expect(picks).toBeVisible()
  await expect(picks.locator(".pick")).toHaveCount(5)
  await expect(appList).toBeHidden()

  await page.getByRole("tab", { name: "アプリ" }).click()
  await expect(appList).toBeVisible()
  await expect(appList.locator(".item")).toHaveCount(4)
  await expect(picks).toBeHidden()

  await page.getByRole("tab", { name: "サイト" }).click()
  await expect(siteList).toBeVisible()
  await expect(siteList.locator(".item")).toHaveCount(5)
})

test("links the bundled sites from the same origin", async ({ page }) => {
  await page.goto("/")

  await page.getByRole("tab", { name: "サイト" }).click()
  const first = page.locator("#panel-site .item__a").first()
  await expect(first).toHaveAttribute(
    "href",
    "/sites/01-asagiri-coffee/index.html"
  )

  await first.click()
  await expect(page).toHaveURL(/\/sites\/01-asagiri-coffee\/index\.html$/)
  await expect(page).toHaveTitle(/朝霧/)
})

test("assembles the mail address once scripts run", async ({ page }) => {
  await page.goto("/")

  const mail = page.locator(".links a[href^='mailto:']")
  await expect(mail).toHaveCount(1)
  await expect(mail).toHaveAttribute("href", "mailto:tomoharu1008@outlook.com")
})

// Reduce Motion の設定に関係なく、演出を見せる（Google Antigravity と同じ方針）。
// ヒーローの背景は最新のデモリール（本人 2026-12-17）。動きを減らす設定でも自動再生で 1 回流し（本人 2026-11-26）、
// 流している間は文字とボタンを隠す。終わったら最後の画で止めて出す。輪にしない
const heading = (page: Page) =>
  page.getByRole("heading", { name: "常に、学びを止めない", level: 1 })

test("plays the demo reel once before showing the hero text", async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: "reduce" })
  await page.goto("/")

  await expect(page.locator("html")).toHaveClass(/js-anim/)
  const world = page.locator(".hero__world")
  const video = world.locator("video")
  await expect(world.locator("img")).toHaveJSProperty("complete", true)
  await expect(video).toHaveAttribute("src", /\/hero\/hero-world\.mp4$/)
  await expect(video).toHaveClass(/is-playing/, { timeout: 15_000 })
  await expect(video).toHaveJSProperty("paused", false)
  await expect(video).toHaveJSProperty("loop", false)
  await expect(video).toHaveJSProperty("muted", true)
  await expect(heading(page)).toBeHidden()
  await expect(page.getByRole("button", { name: "スキップ" })).toBeVisible()

  // 終わりまで送ると、最後の画で止まって文字とボタンが出る
  await video.evaluate((el: HTMLVideoElement) => {
    el.currentTime = el.duration - 0.3
  })
  await expect(page.locator(".hero")).toHaveClass(/is-revealed/, { timeout: 10_000 })
  await expect(video).toHaveJSProperty("ended", true)
  await expect(heading(page)).toBeVisible()
  const acts = page.locator(".hero__acts")
  await expect(acts).toHaveClass(/is-in/, { timeout: 5_000 })
  await expect(acts.getByRole("link", { name: "一覧を見る" })).toBeVisible()
  await expect(page.getByRole("button", { name: "スキップ" })).toBeHidden()

  await page.close()
})

test("skips to the last frame of the reel", async ({ page }) => {
  await page.goto("/")

  const video = page.locator(".hero__world video")
  await expect(video).toHaveClass(/is-playing/, { timeout: 15_000 })
  await skipReel(page)
  await expect(video).toHaveJSProperty("paused", true)
  expect(await video.evaluate((el: HTMLVideoElement) => el.duration - el.currentTime)).toBeLessThan(0.2)
  await expect(heading(page)).toBeVisible()
})

test("shows the hero text early on scroll and keeps the reel playing", async ({ page }) => {
  await page.goto("/")

  const video = page.locator(".hero__world video")
  await expect(video).toHaveClass(/is-playing/, { timeout: 15_000 })
  await page.mouse.wheel(0, 200)
  await expect(page.locator(".hero")).toHaveClass(/is-revealed/)
  await expect(heading(page)).toBeVisible()
  await expect(video).toHaveJSProperty("paused", false)
})

test("shows the hero text on the still when the reel cannot load", async ({ page }) => {
  await page.route(/\/hero\/hero-world(-sm)?\.mp4$/, (route) => route.abort())
  await page.goto("/")

  await expect(page.locator(".hero__world img")).toHaveJSProperty("complete", true)
  await expect(heading(page)).toBeVisible({ timeout: 6_000 })
  await expect(page.locator(".hero__world video")).not.toHaveClass(/is-playing/)
})

// スマホ（縦の画面）は小さい版を、幅いっぱいの帯で切らずに見せる。文字とボタンは帯の下に出し、重ねない
test("fits the reel to a portrait phone without cropping", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  await page.goto("/")

  const video = page.locator(".hero__world video")
  await expect(video).toHaveAttribute("src", /\/hero\/hero-world-sm\.mp4$/)
  await expect(video).toHaveClass(/is-playing/, { timeout: 15_000 })
  await skipReel(page)
  await expect(heading(page)).toBeVisible()

  // 帯が上へ寄り切るのを待つ
  await expect
    .poll(async () => (await video.boundingBox())?.y ?? 0, { timeout: 3_000 })
    .toBeLessThan(120)
  const band = (await video.boundingBox())!
  expect(band.x).toBeGreaterThanOrEqual(0)
  expect(band.width).toBeLessThanOrEqual(390)
  expect(Math.abs(band.width / band.height - 16 / 9)).toBeLessThan(0.02)
  const mark = (await page.locator(".hero__mark").boundingBox())!
  expect(mark.y).toBeGreaterThanOrEqual(band.y + band.height)

  await page.close()
})
