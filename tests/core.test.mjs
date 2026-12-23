import test from 'node:test'
import assert from 'node:assert/strict'
import { validate, publicUrl } from '../scripts/check.mjs'
import { dayDiff, search, restore, toggle } from '../src/lib/core.mjs'
import courses from '../src/data/courses.json' with { type: 'json' }
import rows from '../src/data/resources.json' with { type: 'json' }
import quiz from '../src/data/quizzes.json' with { type: 'json' }
test('检索', () => {
  assert.equal(
    search(
      rows,
      { courseId: 'ds', q: ' 二叉树 ', tag: '递归', type: '笔记' },
      (r) => r.title,
    ).length,
    1,
  )
  assert.equal(
    search(rows, { type: '代码', q: '遍历' }, (r) => r.title).some(
      (r) => r.courseId === 'ds',
    ),
    false,
  )
  assert.deepEqual(search([], { q: '' }, String), [])
})
test('收藏与迁移', () => {
  assert.deepEqual(toggle(['a'], 'a'), [])
  assert.deepEqual(restore('{"favorites":["a","a",0]}').stars, ['a'])
  assert.throws(() => restore('{'))
  assert.equal(dayDiff('2026-03-01', new Date(2026, 1, 28)), 1)
})
test('附件与元数据', () => {
  validate(courses, rows, quiz)
  for (const prop of [
    { path: 'resources/../bad.md' },
    { license: '' },
    { courseId: 'none' },
    { updatedAt: '2025-02-30' },
    { isExample: false },
    { id: rows[1].id },
  ])
    assert.throws(() =>
      validate(courses, [{ ...rows[0], ...prop }, ...rows.slice(1)], quiz),
    )
  for (const url of [
    'javascript:1',
    'https://localhost',
    'https://127.0.0.1',
    'https://site.com/?token=abc',
    'https://user:password@site.com',
  ])
    assert.equal(publicUrl(url), false)
  assert.equal(publicUrl('https://github.com/'), true)
})
