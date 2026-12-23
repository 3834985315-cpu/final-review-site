import courses from '../src/data/courses.json' with { type: 'json' }
import resources from '../src/data/resources.json' with { type: 'json' }
import quizzes from '../src/data/quizzes.json' with { type: 'json' }
import { validate } from './check.mjs'
validate(courses, resources, quizzes)
console.log(
  courses.length,
  '门课程',
  resources.length,
  '份资料',
  quizzes.length,
  '道题',
)
if (process.argv.includes('--links')) {
  for (const r of resources.filter((r) => r.url)) {
    try {
      const res = await fetch(r.url, {
        method: 'HEAD',
        redirect: 'manual',
        signal: AbortSignal.timeout(8000),
      })
      if ([404, 410].includes(res.status)) {
        console.error('已失效', r.id)
        process.exitCode = 1
      } else if (!res.ok) console.warn('需人工复核', r.id, res.status)
      else console.log('可达', r.id)
    } catch {
      console.warn('暂不可达', r.id)
    }
  }
}
