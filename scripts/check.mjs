import { isIP } from 'node:net'
import { realpathSync, statSync, readdirSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { types } from '../src/lib/core.mjs'
function check(ok, msg) {
  if (!ok) throw Error(msg)
}
export function publicUrl(str) {
  try {
    const u = new URL(str)
    return (
      str.startsWith('https://') &&
      !u.username &&
      !u.password &&
      !u.port &&
      !u.search &&
      !u.hash &&
      !isIP(u.hostname) &&
      /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname) &&
      !/(^|\.)(localhost|test|example|internal|local|invalid|home|lan|nip\.io|sslip\.io|example\.(com|net|org))$/i.test(
        u.hostname,
      ) &&
      !/token|secret|api.key|signature|gh[pousr]_|%3[fF]|%40/i.test(str)
    )
  } catch {
    return false
  }
}
export function validate(courses, rows, questions) {
  const root = realpathSync('public/resources') + sep,
    paths = new Set()
  function ids(arr, fields) {
    const values = new Set()
    for (const r of arr) {
      check(
        fields.split(' ').every((k) => typeof r[k] === 'string' && r[k].trim()),
        '缺失字段 ' + r.id,
      )
      check(
        /^[a-z0-9-]+$/.test(r.id) && !values.has(r.id),
        'ID 重复或无效 ' + r.id,
      )
      values.add(r.id)
    }
    return values
  }
  const cs = ids(courses, 'id name subject'),
    rs = ids(
      rows,
      'id courseId title type term chapter description author source license updatedAt format',
    )
  for (const r of rows) {
    const err = '无效资料 ' + r.id
    check(
      cs.has(r.courseId) &&
        types.includes(r.type) &&
        Array.isArray(r.tags) &&
        r.tags.length &&
        r.tags.every((t) => typeof t === 'string' && t.trim()),
      err,
    )
    check(
      /^\d{4}-\d{2}-\d{2}$/.test(r.updatedAt) &&
        new Date(r.updatedAt).toISOString().slice(0, 10) === r.updatedAt,
      err,
    )
    check(
      typeof r.isExample === 'boolean' &&
        (r.isExample
          ? /示例/.test(r.source)
          : !/示例|待定|未知|占位|不明|待补|example|unknown|TODO|TBD/i.test(
              [r.author, r.source, r.license].join(' '),
            )),
      err,
    )
    check(r.path || r.url, err)
    if (r.url) check(publicUrl(r.url), err + ' 网址')
    if (r.path) {
      const p = resolve('public', r.path)
      check(
        /^resources\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(md|txt|pdf|pptx|docx|cpp|c|h|java|py|js|ts)$/.test(
          r.path,
        ) &&
          r.path.endsWith('.' + r.format) &&
          p.startsWith(root) &&
          realpathSync(p) === p &&
          !paths.has(p) &&
          statSync(p).isFile() &&
          statSync(p).size <= 25 * 1024 * 1024,
        err + ' 附件',
      )
      paths.add(p)
    }
  }
  for (const f of readdirSync(root, { recursive: true, withFileTypes: true }))
    check(
      f.isDirectory() || paths.has(resolve(f.parentPath, f.name)),
      '未登记附件 ' + f.name,
    )
  const asked = new Set()
  for (const q of questions) {
    check(
      rs.has(q.resourceId) &&
        !asked.has(q.resourceId) &&
        q.question &&
        q.explanation &&
        Array.isArray(q.options) &&
        q.options.length >= 2 &&
        q.options.every((x) => typeof x === 'string' && x.trim()) &&
        Number.isInteger(q.answer) &&
        q.options[q.answer],
      '题目错误 ' + q.resourceId,
    )
    asked.add(q.resourceId)
  }
}
