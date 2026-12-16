// Usage: build + preview the PWA on 4173, then run this script.
import assert from 'node:assert/strict'
import { webkit } from 'playwright'
const url = process.env.APP_URL ?? 'http://localhost:4173/'
const browser = await webkit.launch()
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push(e.message))
await page.goto(url, { waitUntil: 'networkidle' })
await page.getByLabel('快速记录').fill('! WebKit 测试待办')
await page.getByRole('button', { name: '记下' }).click()
await page.getByText('已作为待办记下').waitFor()
await page.getByText('WebKit 测试待办').waitFor()
await page.getByRole('button', { name: '情绪', exact: true }).click()
await page.getByRole('button', { name: '很好', exact: true }).click()
await page.getByRole('button', { name: '记下' }).click()
await page.getByText('情绪已记下').waitFor()
await page.reload({ waitUntil: 'networkidle' })
await page.getByText('WebKit 测试待办').waitFor()
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
assert.equal(overflow, false)
console.log('webkit smoke ok, errors:', errors)
await browser.close()
