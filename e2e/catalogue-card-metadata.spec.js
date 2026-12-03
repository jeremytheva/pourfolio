import { expect, test } from '@playwright/test'
import { installMockApi, product } from './mockApi.js'

test.beforeEach(async ({ page }) => {
  await installMockApi(page)
})

test('catalogue preserves a valid zero IBU value', async ({ page }) => {
  await page.route('**/api/nocodebackend/catalog/products?**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      items: [{ ...product, ibu: 0 }],
      page: 1,
      pageSize: 24,
      total: 1,
      totalPages: 1
    })
  }))

  await page.goto('/home')

  const productCard = page.locator('article').filter({ hasText: 'Ace' })
  await expect(productCard.getByText('IBU', { exact: true })).toBeVisible()
  await expect(productCard.getByText('0', { exact: true })).toBeVisible()
})

test('catalogue card exposes real image meaning and keeps the primary action keyboard focusable', async ({ page }) => {
  const realImage = 'https://images.example.test/ace.svg'
  // A 204 response is not a decodable image and correctly triggers the fallback.
  await page.route(realImage, (route) => route.fulfill({
    status: 200,
    contentType: 'image/svg+xml',
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="gold"/></svg>'
  }))
  await page.route('**/api/nocodebackend/catalog/products?**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      items: [{ ...product, product_image: realImage }],
      page: 1,
      pageSize: 24,
      total: 1,
      totalPages: 1
    })
  }))

  await page.goto('/home')

  const productCard = page.locator('article').filter({ hasText: 'Ace' })
  const image = productCard.getByRole('img', { name: 'Ace by Rocky Ridge Brewing' })
  await expect(image).toBeVisible()
  await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBeGreaterThan(0)
  await expect(productCard.locator('[data-beer-palette]')).toHaveCount(0)

  const productLink = page.locator('a[href="/products/4"]').filter({ hasText: 'Ace' })
  await expect(productLink).toHaveCount(1)
  await productLink.focus()
  await expect(productLink).toBeFocused()
})

test('catalogue fallback image remains decorative', async ({ page }) => {
  await page.goto('/home')

  const productCard = page.locator('article').filter({ hasText: 'Ace' })
  const glass = productCard.locator('[data-beer-palette]')
  await expect(glass).toBeVisible()
  await expect(glass).toHaveAttribute('aria-hidden', 'true')
  await expect(glass).toHaveAttribute('focusable', 'false')
  await expect(productCard.getByRole('img')).toHaveCount(0)
  await expect(productCard.getByRole('link', { name: /Ace.*Rocky Ridge Brewing/i })).toBeVisible()
})
