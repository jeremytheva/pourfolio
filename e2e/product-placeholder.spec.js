import { expect, test } from '@playwright/test'
import { RATING_DISTRIBUTION_BUCKETS } from '../src/lib/completedRatingContract.js'
import { installMockApi, product } from './mockApi.js'

const detail = (image) => ({
  ...product,
  product_image: image,
  ratingSummary: { count: 0, average: null },
  ratingInsights: { distribution: RATING_DISTRIBUTION_BUCKETS.map((bucket) => ({ ...bucket, count: 0 })), attributes: [] },
  ratings: []
})

test.beforeEach(async ({ page }) => { await installMockApi(page) })

test('missing catalogue and detail images show the same style glass and brewery name', async ({ page }) => {
  await page.goto('/home')
  const card = page.getByRole('link', { name: /Ace.*Rocky Ridge Brewing/i }).first()
  await expect(card.locator('[data-beer-palette="golden"]')).toBeVisible()
  await expect(card.locator('svg text').filter({ hasText: 'Rocky Ridge Brewing' })).toBeVisible()
  await page.goto('/products/4')
  await expect(page.locator('[data-beer-palette="golden"]')).toBeVisible()
  await expect(page.locator('svg text').filter({ hasText: 'Rocky Ridge Brewing' })).toBeVisible()
})

test('real image wins and failed image recovers to the glass', async ({ page }) => {
  const routeDetail = (route) => route.fulfill({ json: detail('/test-beer-image.svg') })
  await page.route('**/api/nocodebackend/catalog/products/4', routeDetail)
  await page.route('**/test-beer-image.svg', (route) => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="gold"/></svg>' }))
  await page.goto('/products/4')
  await expect(page.getByRole('img', { name: 'Ace packaging' })).toBeVisible()
  await expect.poll(() => page.getByRole('img', { name: 'Ace packaging' }).evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
  await expect(page.locator('[data-beer-palette]')).toHaveCount(0)
  await page.unroute('**/test-beer-image.svg')
  await page.route('**/test-beer-image.svg', (route) => route.fulfill({ status: 404, body: 'not found' }))
  await page.reload()
  await expect(page.locator('[data-beer-palette="golden"]')).toBeVisible()
  await expect(page.getByRole('img', { name: 'Ace packaging' })).toHaveCount(0)
})

test('broken catalogue image falls back without adding a misleading accessible image', async ({ page }) => {
  await page.route('**/test-broken-beer.svg', (route) => route.fulfill({ status: 404, body: 'not found' }))
  await page.route('**/api/nocodebackend/catalog/products?**', (route) => route.fulfill({
    json: { items: [{ ...product, product_image: '/test-broken-beer.svg' }], page: 1, pageSize: 24, total: 1, totalPages: 1 }
  }))
  await page.goto('/home')
  const card = page.locator('article').filter({ hasText: 'Ace' })
  await expect(card.locator('[data-beer-palette="golden"]')).toBeVisible()
  await expect(card.getByRole('img')).toHaveCount(0)
  await expect(card.getByRole('link', { name: /Ace.*Rocky Ridge Brewing/i })).toBeVisible()
})

test('glass remains visible and fits catalogue and details at a mobile viewport', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/home')
  const glass = page.locator('[data-beer-palette="golden"]').first()
  await expect(glass).toBeVisible()
  const bounds = await glass.boundingBox()
  expect(bounds.width).toBeGreaterThan(100)
  expect(bounds.height).toBeGreaterThan(100)
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390)
  await testInfo.attach('mobile-catalogue-placeholder', { body: await glass.screenshot(), contentType: 'image/png' })
  await page.goto('/products/4')
  await expect(glass).toBeVisible()
  const detailBounds = await glass.boundingBox()
  expect(detailBounds.height).toBeGreaterThan(100)
  expect(detailBounds.x + detailBounds.width).toBeLessThanOrEqual(390)
  await testInfo.attach('mobile-detail-placeholder', { body: await glass.screenshot(), contentType: 'image/png' })
})
