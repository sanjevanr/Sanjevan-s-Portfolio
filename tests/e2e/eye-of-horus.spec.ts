import { expect, test } from './fixtures'

test('Eye of Horus animation advances on supported browsers', async ({ page }) => {
  await page.goto('/')

  const panel = page.locator('section.retro-window--eye-horus')
  await panel.getByRole('button', { name: /maximise/i }).click()
  const dialog = page.locator('dialog.retro-window--eye-horus[open]')
  await expect(dialog).toBeVisible()

  const image = dialog.locator('.eye-panel__animation')
  await expect(image).toBeVisible()
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.currentSrc)).toContain('/rotating-eye.webp')
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBe(296)
  const cornerAlpha = await image.evaluate((element) => {
    const imageElement = element as HTMLImageElement
    const canvas = document.createElement('canvas')
    canvas.width = imageElement.naturalWidth
    canvas.height = imageElement.naturalHeight
    const context = canvas.getContext('2d')!
    context.drawImage(imageElement, 0, 0)
    return context.getImageData(0, 0, 1, 1).data[3]
  })
  expect(cornerAlpha, 'the artwork background should remain transparent').toBe(0)

  const screenshots: Buffer[] = []
  for (let sample = 0; sample < 6; sample += 1) {
    screenshots.push(await image.screenshot({ animations: 'allow' }))
    await page.waitForTimeout(250)
  }
  expect(screenshots.some((frame) => !frame.equals(screenshots[0])), 'the transparent animation should advance').toBe(true)
})

test('Eye of Horus uses its static image when reduced motion is requested', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/')

  const image = page.locator('.eye-panel__animation').first()
  await expect(image).toBeVisible()
  await expect(image).toHaveJSProperty('tagName', 'IMG')
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.currentSrc)).toContain('/rotating-eye-static.webp')

  await context.close()
})

test('Eye of Horus falls back to the static image if animation loading fails', async ({ page }) => {
  await page.route('**/rotating-eye.webp', (route) => route.abort())
  await page.goto('/')

  const image = page.locator('.eye-panel__animation').first()
  await expect(image).toHaveJSProperty('tagName', 'IMG')
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.currentSrc)).toContain('/rotating-eye-static.webp')
})
