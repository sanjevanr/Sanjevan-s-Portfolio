import { expect, test } from './fixtures'

test('Eye of Horus uses a lightweight CSS coin turn over its transparent artwork', async ({ page }) => {
  await page.goto('/')
  const panel = page.locator('section.retro-window--eye-horus')
  await panel.getByRole('button', { name: /maximise/i }).click()

  const dialog = page.locator('dialog.retro-window--eye-horus[open]')
  const image = dialog.locator('.eye-panel__animation')
  await expect(dialog).toBeVisible()
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.currentSrc)).toContain('/rotating-eye-static.webp')
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => getComputedStyle(element).animationName)).toBe('eye-coin-turn')
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => getComputedStyle(element).animationDuration)).toBe('3.2s')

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

  const transforms: string[] = []
  for (let sample = 0; sample < 5; sample += 1) {
    transforms.push(await image.evaluate((element) => getComputedStyle(element).transform))
    await page.waitForTimeout(100)
  }
  expect(new Set(transforms).size, 'the coin should keep turning').toBeGreaterThan(1)
})

test('reduced motion shows the still artwork without the coin animation', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/')

  const image = page.locator('.eye-panel__animation').first()
  await expect(image).toBeVisible()
  await expect.poll(() => image.evaluate((element) => getComputedStyle(element).animationName)).toBe('none')

  await context.close()
})

test('expanded Eye of Horus keeps its main preview and lays out copy beside the artwork', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const panel = page.locator('section.retro-window--eye-horus')
  await panel.getByRole('button', { name: /maximise/i }).click()

  const mainBody = panel.locator(':scope > .retro-window__body')
  const dialog = page.locator('dialog.retro-window--eye-horus[open]')
  await expect(mainBody).toContainText('To me, this logo represents')
  await expect(mainBody.locator('.eye-panel__animation--static')).toBeVisible()
  await expect(dialog.locator('.intro-panel__content')).toBeVisible()
  await expect(dialog).toContainText('To me, this logo represents')

  const layout = await dialog.evaluate((element) => {
    const body = element.querySelector<HTMLElement>('.retro-window__dialog-body')!
    const panel = element.querySelector<HTMLElement>('.eye-panel')!
    const copy = element.querySelector<HTMLElement>('.eye-panel__copy')!
    const art = element.querySelector<HTMLElement>('.eye-panel__art')!
    const panelBox = panel.getBoundingClientRect()
    const bodyBox = body.getBoundingClientRect()
    return {
      display: getComputedStyle(panel).display,
      horizontalOverflow: panel.scrollWidth > panel.clientWidth,
      copyRight: copy.getBoundingClientRect().right,
      artLeft: art.getBoundingClientRect().left,
      panelLeft: panelBox.left,
      panelRight: panelBox.right,
      bodyLeft: bodyBox.left,
      bodyRight: bodyBox.right,
    }
  })
  expect(layout.display).toBe('grid')
  expect(layout.horizontalOverflow).toBe(false)
  expect(layout.copyRight).toBeLessThan(layout.artLeft)
  expect(layout.panelLeft).toBeGreaterThanOrEqual(layout.bodyLeft - 1)
  expect(layout.panelRight).toBeLessThanOrEqual(layout.bodyRight + 1)
})

test('expanded Eye of Horus stacks copy and artwork at narrow tablet widths', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 1100 })
  await page.goto('/')
  const panel = page.locator('section.retro-window--eye-horus')
  await panel.getByRole('button', { name: /maximise/i }).click()

  const dialog = page.locator('dialog.retro-window--eye-horus[open]')
  await expect(dialog).toBeVisible()
  const layout = await dialog.locator('.eye-panel').evaluate((element) => ({
    columns: getComputedStyle(element).gridTemplateColumns,
    horizontalOverflow: element.scrollWidth > element.clientWidth,
  }))
  expect(layout.columns.trim().split(/\s+/)).toHaveLength(1)
  expect(layout.horizontalOverflow).toBe(false)
})
