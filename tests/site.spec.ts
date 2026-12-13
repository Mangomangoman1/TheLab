import { test, expect } from '@playwright/test'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import {
  models,
  parts,
  familyRows,
  pairs,
  brands,
  familyURL,
  pairURL,
  modelURL,
  partURL,
  compareRows,
} from '../src/data/catalog'

test('follow the illustrated board into two model records and back', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Inspect main control board' }).click()
  await expect(page.getByText('One board, two brands')).toBeVisible()
  await page.getByRole('link', { name: 'Part 17120100A04094' }).click()
  await expect(page).toHaveURL(/parts\/17120100a04094\/$/)
  await expect(page.locator('.record a[href^="/models/"]')).toHaveCount(2)
  await page.goBack()
  await expect(page.getByText('One board, two brands')).toBeVisible()
  await page.getByRole('link', { name: 'All components' }).click()
  await expect(page.locator('#chooser')).toBeVisible()
  await page.locator('#chooser [data-pick="motor"]').click()
  await page.getByRole('link', { name: 'Compare these models' }).click()
  await expect(page.locator('.entry').filter({ hasText: 'Fan motor' })).toContainText('Check')
})
test('filter and restore the index', async ({ page }) => {
  await page.goto('/library/')
  await page.getByRole('button', { name: 'Parts', exact: true }).click()
  await page.locator('select').selectOption('Pelonis')
  await expect(page.locator('.entries a:visible')).toHaveCount(6)
  await page.getByLabel('Search index').fill('board')
  await page.locator('.entries a:visible').click()
  await page.goBack()
  await expect(page.locator('.entries a:visible')).toHaveCount(1)
  await page.getByLabel('Search index').fill('unlisted thing')
  await page.getByText('Reset filters').click()
  await expect(page.locator('.entries a:visible')).toHaveCount(familyRows.length + parts.length + 1)
  await page.getByRole('checkbox').check()
  await expect(page.locator('.entries a:visible')).toHaveCount(6)
})
test('open global search and follow an identifier by keyboard', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('/')
  const input = page.getByLabel('Search all records')
  await expect(input).toBeFocused()
  await input.fill('mad-50p1-aws')
  await expect(page.locator('#found a:visible')).toHaveCount(1)
  await input.press('Enter')
  await expect(page).toHaveURL(/models\/mad50p1aws\/$/)
  await page.getByRole('button', { name: 'Search Object Lab' }).click()
  await input.fill('two possible')
  await input.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/investigations\/two-motors\/$/)
})
test('comparison preserves differences and handles both motors', async ({ page }) => {
  await page.goto('/compare/')
  const toggle = page.getByLabel('Differences only')
  await toggle.check()
  await expect(page.locator('.entry[data-status=Match]:visible')).toHaveCount(0)
  await page.getByLabel('Second model').selectOption({ label: 'Midea MAD50PS1WBL' })
  await expect(page).toHaveURL(/mad50p1aws-vs-mad50ps1wbl\/\?differences=1/)
  await expect(page.locator('#same')).toBeVisible()
  await expect(page.locator('.entry').filter({ hasText: 'Fan motor' }).locator('a')).toHaveCount(3)
  await page.getByLabel('Swap models').click()
  await expect(page).toHaveURL(/mad50ps1wbl-vs-mad50p1aws\/\?differences=1/)
  await toggle.uncheck()
  await expect(page.locator('.entry:visible')).toHaveCount(9)
  await page.getByLabel('First model').selectOption({ label: 'Pelonis PAD50P1ABL' })
  await expect(page.locator('aside')).toContainText('PAD50C1ABL')
  await page.getByRole('button', { name: 'Copy comparison' }).click()
  await expect(page.getByText('Link copied')).toBeVisible()
})
test('select every brand and open an unreviewed model', async ({ page }) => {
  await page.goto(familyURL)
  for (const name of brands) {
    await page.getByRole('button', { name, exact: true }).click()
    await expect(page.locator('[data-group]:visible a')).toHaveCount(
      familyRows.filter((m) => m.brand === name).length,
    )
  }
  await page.reload()
  await page.locator('[data-group]:visible a').first().click()
  await expect(page.locator('.record-title')).toContainText('unreviewed')
  await page.getByText('35 models across 16 brands').click()
  await expect(page.locator('[data-group]:visible h2')).toContainText('Vremi')
})
test('all public files, pairs, record IDs and internal hrefs resolve', async ({ request }) => {
  expect(new Set(familyRows.map((m) => m.code)).size).toBe(35)
  expect(new Set(brands).size).toBe(16)
  expect(pairs).toHaveLength(30)
  expect(models).toHaveLength(6)
  for (const row of parts) expect(row.id).toMatch(/^[A-Z0-9]{14}$/)
  for (const { left, right } of pairs) {
    const response = await request.get(pairURL(left.code, right.code))
    expect(response.status()).toEqual(200)
    const body = await response.text()
    for (const row of compareRows(left, right)) {
      for (const id of [...row.left, ...row.right]) expect(body).toContain(partURL(id))
    }
  }
  for (const model of familyRows)
    expect(existsSync(join('dist', modelURL(model.code), 'index.html'))).toBeTruthy()
  const files = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((f) =>
    f.endsWith('.html'),
  )
  const absent = new Set<string>()
  for (const file of files) {
    const doc = readFileSync(join('dist', file), 'utf8')
    for (const [, address] of doc.matchAll(/(?:href|src)="(\/[^"]+)"/g)) {
      const path = address.split(/[?#]/)[0]
      if (!existsSync(join('dist', path, path.endsWith('/') ? 'index.html' : ''))) absent.add(path)
    }
  }
  expect([...absent]).toEqual([])
  const records = await (await request.get('/collection.json')).json()
  expect(records.models).toHaveLength(6)
})
test('major surfaces fit the viewport without horizontal scrolling', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const width = info.project.name === 'phone' ? 320 : 810
  await page.setViewportSize({ width, height: 800 })
  for (const path of [
    '/',
    '/#board',
    '/library/',
    '/compare/',
    familyURL,
    '/parts/17120100a04094/',
    '/models/mad50ps1wbl/',
    '/models/ddr050bj2wdb-me/',
    '/investigations/',
    '/investigations/shared-board/',
    '/investigations/two-motors/',
    '/evidence/',
    '/about/',
  ]) {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    if (extra > 1) errors.push(path + ' overflows by ' + extra + 'px')
  }
  expect(errors).toEqual([])
})
