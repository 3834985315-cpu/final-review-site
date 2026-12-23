export const types = [
  '笔记',
  '练习',
  '代码',
  '公式',
  '解析',
  '课件',
  '链接',
  '试卷',
]
export function search(rows, filters, text) {
  const words = (filters.q || '').trim().toLowerCase().split(/\s+/)
  return rows
    .filter(
      (r) =>
        ['courseId', 'chapter', 'type', 'term', 'subject'].every(
          (k) => !filters[k] || r[k] === filters[k],
        ) &&
        (!filters.tag || r.tags.includes(filters.tag)) &&
        words.every((w) => text(r).toLowerCase().includes(w)),
    )
    .sort((a, b) =>
      filters.sort === '名称'
        ? a.title.localeCompare(b.title, 'zh')
        : b.updatedAt.localeCompare(a.updatedAt),
    )
}
export function dayDiff(date, now = new Date()) {
  return Math.round(
    (Date.parse(date + 'T00:00:00Z') -
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) /
      86400000,
  )
}
export function restore(raw) {
  const data = JSON.parse(raw || '{}')
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    (data.v !== undefined && data.v !== 1)
  )
    throw Error('未知版本')
  const ids = (a) =>
    Array.isArray(a) ? [...new Set(a.filter((x) => typeof x === 'string'))] : []
  return {
    v: 1,
    stars: ids(data.stars ?? data.favorites),
    done: ids(data.done),
    wrong: ids(data.wrong),
    todos: Array.isArray(data.todos)
      ? data.todos.filter(
          (t) => typeof t?.label === 'string' && typeof t.done === 'boolean',
        )
      : [],
    exam:
      typeof data.exam === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(data.exam) &&
      Number.isFinite(dayDiff(data.exam))
        ? data.exam
        : '',
    dark: data.dark === true,
  }
}
export function toggle(list, id) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
}
