import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import rows from '../src/data/resources.json' with { type: 'json' }
mkdirSync('.test', { recursive: true })
const base = process.env.SITE_BASE || '/'
const server = process.env.TEST_URL
  ? null
  : await preview({
      base,
      preview: { host: '127.0.0.1', port: 4181, strictPort: true },
    })
const url = process.env.TEST_URL || 'http://127.0.0.1:4181' + base
let browser
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  for (const width of [1440, 390]) {
    const p = await browser.newPage({
      viewport: { width, height: width > 500 ? 980 : 844 },
    })
    p.setDefaultTimeout(8000)
    const errors = []
    p.on('pageerror', (err) => errors.push(err.message))
    p.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    const check = async () =>
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        p.url(),
      )
    const goto = async (hash) => {
      await p.goto(url + '#' + hash, { waitUntil: 'domcontentloaded' })
      await p.waitForTimeout(200)
      await check()
    }
    const find = (t) => p.getByText(t, { exact: true })
    const label = (t) => p.getByLabel(t, { exact: true })
    await goto('')
    await p.locator('.hero img').waitFor()
    await p.screenshot({ path: '.test/home' + width + '.png' })
    await label('搜索资料').fill('findIndex')
    await find('搜索').click()
    await find('共 1 份资料').waitFor()
    await p.locator('.entry').first().click()
    await p
      .locator('pre')
      .getByText(/findIndex/)
      .waitFor()
    await goto('library')
    await label('课程').selectOption('ds')
    await label('章节').selectOption('树与二叉树')
    await label('类型').selectOption('笔记')
    await find('共 1 份资料').waitFor()
    await label('类型').selectOption('公式')
    await find('暂时没有符合条件的资料').waitFor()
    await goto('course/ds')
    await find('二叉树遍历与递归').click()
    await p.locator('table').waitFor()
    await label('收藏').click()
    await find('标为已学').click()
    await p.reload()
    await label('取消收藏').waitFor()
    await find('已学完').waitFor()
    await check()
    const [download] = await Promise.all([
      p.waitForEvent('download'),
      find('下载资料').click(),
    ])
    assert.ok(readFileSync(await download.path(), 'utf8').includes('层次遍历'))
    await goto('plan')
    await p.locator('#date').fill('2031-09-01')
    await label('新增待办').fill('刷题')
    await label('添加').click()
    await p.reload()
    await find('刷题').waitFor()
    await p.getByText(/距离考试还有/).waitFor()
    await check()
    await find('开始自测').click()
    await p.locator('.option').first().click()
    await p.getByText(/回答有误/).waitFor()
    await find('下一题').click()
    for (let i = 1; i < 8; i++) {
      await p.locator('.option').first().click()
      await find(i === 7 ? '查看分数' : '下一题').click()
    }
    await p.getByText(/答对 .*8 题/).waitFor()
    await goto('plan')
    await find('错题重练').waitFor()
    await goto('share')
    assert.match(
      await find('前往 GitHub 投稿').getAttribute('href'),
      /issues\/new\?template=share.yml$/,
    )
    if (width < 500) {
      await label('打开导航').click()
      await find('首页').first().click()
      await p.locator('.hero').waitFor()
    }
    if (width > 500)
      for (const r of rows) {
        const res = await p.request.get(url + r.path)
        assert.ok(res.ok(), r.path)
        assert.equal(
          (await res.text()).replaceAll('\r', '').trim(),
          readFileSync('public/' + r.path, 'utf8')
            .replaceAll('\r', '')
            .trim(),
        )
      }
    assert.deepEqual(errors, [])
    console.log('PASS', width, url)
    await p.close()
  }
} finally {
  await browser?.close()
  await server?.close()
}
