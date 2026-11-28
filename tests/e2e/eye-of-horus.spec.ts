import { expect, test } from './fixtures'

test('Eye of Horus animation advances on supported browsers', async ({ page }) => {
  await page.goto('/')

  const panel = page.locator('section.retro-window--eye-horus')
  await panel.getByRole('button', { name: /maximise/i }).click()
  const dialog = page.locator('dialog.retro-window--eye-horus[open]')
  await expect(dialog).toBeVisible()

  const image = dialog.locator('.eye-panel__gif')
  await expect(image).toBeVisible()
  await expect(image).toHaveJSProperty('complete', true)
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.currentSrc)).toContain('/rotating-eye.gif')
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBe(296)

  const screenshots: Buffer[] = []
  for (let sample = 0; sample < 5; sample += 1) {
    screenshots.push(await image.screenshot({ animations: 'allow' }))
    await page.waitForTimeout(300)
  }

  const firstFrame = screenshots[0]
  expect(
    screenshots.some((frame) => !frame.equals(firstFrame)),
    'the rendered GIF frame should change during sampling',
  ).toBe(true)
})

test('Eye of Horus uses its static image when reduced motion is requested', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/')

  const image = page.locator('.eye-panel__gif').first()
  await expect(image).toBeVisible()
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.currentSrc)).toContain('/rotating-eye-static.webp')

  await context.close()
})
