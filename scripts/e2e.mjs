// Usage: start `pnpm dev` on 5173, then run this script.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const url = process.env.APP_URL ?? 'http://localhost:5173/'
const browser = await chromium.launch({ channel: 'chromium' })
const context = await browser.newContext({ acceptDownloads: true })
const page = await context.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const errors = []

page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`)
})
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))

async function addQuick(text) {
  await page.getByLabel('快速记录').fill(text)
  await page.getByRole('button', { name: '记下' }).click()
}

await page.goto(url, { waitUntil: 'networkidle' })
await page.getByRole('heading', { level: 1 }).waitFor()
console.log('loaded:', await page.getByRole('heading', { level: 1 }).innerText())

// 1. 自动整理：! 开头进待办
await addQuick('! 买菜')
await page.getByText('已作为待办记下').waitFor()
await page.getByText('买菜').first().waitFor()

for (const title of ['写报告', '回邮件', '运动']) {
  await addQuick(`! ${title}`)
  await page.getByText(title, { exact: true }).first().waitFor()
}

// 2. 3 件上限
for (let i = 0; i < 3; i += 1) {
  await page.getByRole('button', { name: '设为重要' }).first().click()
  await page.waitForTimeout(120)
}
await page.getByText('3/3 · 已排满').waitFor()
await page.getByRole('button', { name: '设为重要' }).first().click()
await page.getByText('今天已经定了 3 件重要的事').waitFor()

// 3. 情绪
await page.getByRole('button', { name: '情绪', exact: true }).click()
await page.getByRole('button', { name: '不错', exact: true }).click()
await page.getByLabel('情绪备注').fill('下午出去走了走')
await page.getByRole('button', { name: '记下' }).click()
await page.getByText('情绪已记下').waitFor()
await page.getByText('下午出去走了走').waitFor()

// 4. 时间块自动识别
await page.getByRole('button', { name: '自动', exact: true }).click()
await page.getByLabel('快速记录').fill('写报告 9:00-10:30')
await page.getByText('会记成：时间块').waitFor()
await page.getByRole('button', { name: '记下' }).click()
await page.getByText('1 小时 30 分钟').first().waitFor()
await page.getByText('余闲 6 小时 15 分钟').waitFor()

// 4.5 手动选「想法」
await page.getByRole('button', { name: '想法', exact: true }).click()
await page.getByLabel('想法内容').fill('下午想到一个新点子')
await page.getByRole('button', { name: '记下' }).click()
await page.getByText('想法已记下').waitFor()
await page.getByText('下午想到一个新点子').waitFor()

// 5. 担忧转待办
await page.getByRole('button', { name: '担忧', exact: true }).click()
await page.getByLabel('担忧内容').fill('下周的汇报')
await page.getByRole('button', { name: '记下' }).click()
await page.getByText('下周的汇报').waitFor()
await page.getByRole('button', { name: '转待办' }).click()
await page.getByText('已转为今天的待办').waitFor()
await page.getByText('下周的汇报').waitFor()

// 5.5 担忧放下
await page.getByRole('button', { name: '担忧', exact: true }).click()
await page.getByLabel('担忧内容').fill('明天的天气')
await page.getByRole('button', { name: '记下' }).click()
await page.getByText('已放进担忧清单').waitFor()
await page.getByRole('button', { name: '放下', exact: true }).click()
await page.getByRole('dialog').getByRole('button', { name: '放下' }).click()
await page.getByText('已放下').waitFor()

// 6. 如果…就…
await page.getByRole('button', { name: '添加计划' }).click()
await page.getByLabel('如果（触发点）').fill('周一 9:00')
await page.getByLabel('就（动作）').fill('写报告 25 分钟')
await page.getByRole('button', { name: '保存', exact: true }).click()
await page.getByText('计划已添加').waitFor()
await page.getByText('周一 9:00').waitFor()
await page.getByText('写报告 25 分钟').waitFor()
await page.getByRole('checkbox', { name: '标记今天已做' }).click()
await page.getByRole('checkbox', { name: '取消今天的完成' }).waitFor()

// 7. 每日复盘
await page.getByRole('button', { name: '开始复盘' }).click()
await page.getByLabel('今天做成了什么？').fill('写完了报告')
await page.getByLabel('明天最重要的一件事？').fill('先写第一段')
await page.getByRole('button', { name: '保存复盘' }).click()
await page.getByText('复盘已保存').waitFor()
await page.getByRole('dialog').waitFor({ state: 'hidden' })
await page.getByText('写完了报告').waitFor()
await page.getByText('先写第一段').waitFor()

// 8. 刷新后数据还在
await page.reload({ waitUntil: 'networkidle' })
await page.getByText('买菜').first().waitFor()
await page.getByText('下午出去走了走').waitFor()
await page.getByText('写完了报告').waitFor()
console.log('persistence ok')

// 9. 回看、搜索、月历
await page.getByRole('button', { name: '回看' }).click()
await page.getByRole('heading', { name: '回看' }).waitFor()
await page.getByText('近 14 天').waitFor()
await page.getByLabel('搜索记录').fill('买菜')
await page.getByText('搜索结果').waitFor()
await page.getByRole('button', { name: /买菜/ }).first().click()
assert.equal(await page.getByLabel('搜索记录').inputValue(), '')
await page.getByText('当天记录', { exact: true }).waitFor()
await page.getByRole('button', { name: '上个月' }).click()
await page.getByRole('button', { name: '回到本月' }).waitFor()
await page.getByRole('button', { name: '回到本月' }).click()
console.log('history ok')

// 10. 设置：余闲容量
await page.getByRole('button', { name: '设置' }).click()
await page.getByLabel('每天最多排多少小时').fill('6')
await page.getByRole('button', { name: '保存', exact: true }).click()
await page.getByText('余闲设置已保存').waitFor()
await page.getByRole('button', { name: '今日' }).click()
await page.getByText('余闲 4 小时 15 分钟').waitFor()

// 11. 导出与导入
await page.getByRole('button', { name: '设置' }).click()
const [download] = await Promise.all([
  page.waitForEvent('download'),
  page.getByRole('button', { name: '导出备份' }).click(),
])
const backupPath = await download.path()
assert.ok(backupPath, 'backup download path missing')
await page.locator('input[type="file"]').setInputFiles(backupPath)
await page.getByText('用这个备份覆盖当前数据？').waitFor()
await page.getByRole('button', { name: '覆盖并导入' }).click()
await page.getByText('备份已导入').waitFor()
await page.getByRole('button', { name: '今日' }).click()
await page.getByText('买菜').first().waitFor()
console.log('backup import/export ok')

// 12. 移动端无横向溢出
for (const width of [390, 360]) {
  await page.setViewportSize({ width, height: 844 })
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  assert.equal(overflow, false, `horizontal overflow at ${width}px`)
}
console.log('layout ok')

// 13. 截图
await page.getByText('备份已导入').waitFor({ state: 'hidden' })
await page.setViewportSize({ width: 390, height: 844 })
await page.evaluate(() => window.scrollTo(0, 0))
await page.screenshot({ path: 'docs/screenshots/today.png' })

await page.getByRole('button', { name: '回看' }).click()
await page.getByRole('heading', { name: '回看' }).waitFor()
await page.evaluate(() => window.scrollTo(0, 0))
await page.screenshot({ path: 'docs/screenshots/history.png' })

await page.getByRole('button', { name: '设置' }).click()
await page.getByRole('heading', { name: '设置', exact: true }).waitFor()
await page.evaluate(() => window.scrollTo(0, 0))
await page.screenshot({ path: 'docs/screenshots/settings.png' })

// 14. 清空数据
await page.getByRole('button', { name: '清空所有本地数据' }).click()
await page.getByRole('dialog').getByRole('button', { name: '清空' }).click()
await page.getByText('本地数据已清空').waitFor()
await page.getByRole('button', { name: '今日' }).click()
await page.getByText('今天还没有待办').waitFor()
await page.getByText('还没记今天的情绪').waitFor()
console.log('clear ok')

assert.deepEqual(errors, [], `console errors: ${errors.join('\n')}`)
console.log('all flows passed')
await browser.close()
