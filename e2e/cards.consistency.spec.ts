import { test, expect } from '@playwright/test'

test.describe('Consistência visual de cards', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('Accommodations: imagem dos cards preenche a área', async ({ page }) => {
    const img = page.locator('#accommodations .card-media-fixed img').first()
    await img.scrollIntoViewIfNeeded()
    await expect(img).toBeVisible()
    await expect(img).toHaveCSS('object-fit', 'cover')
  })

  test('Highlights: cards usam padrão de card-standard', async ({ page }) => {
    const cards = page.locator('#highlights .card-standard')
    const count = await cards.count()
    expect(count).toBeGreaterThan(0)

    const heights: number[] = []
    for (let i = 0; i < count; i++) {
      const box = await cards.nth(i).boundingBox()
      heights.push(Math.round(box?.height || 0))
    }

    const min = Math.min(...heights)
    const max = Math.max(...heights)
    expect(max - min).toBeLessThanOrEqual(2)
  })
})
