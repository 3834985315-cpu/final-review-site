import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react'
import { createRoot } from 'react-dom/client'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  BookOpen,
  CalendarDays,
  FileText,
  Check,
  Clock3,
  Sun,
  Moon,
  Menu,
  X,
  CloudUpload,
  Search,
  ChevronRight,
  ArrowRight,
  Bookmark,
  Network,
  CodeXml,
  Coffee,
  Shapes,
  Atom,
  Radical,
  LayoutGrid,
  ChartPie,
  Plus,
  Trash2,
  Download,
  ExternalLink,
  ArrowLeft,
  Library,
  GraduationCap,
  FolderOpen,
  ClipboardList,
  MessageSquareText,
  GitPullRequest,
  Link2,
  FileCode2,
  FilePenLine,
  Sigma,
  Lightbulb,
  Presentation,
  BookMarked,
} from 'lucide-react'
import courses from './data/courses.json'
import data from './data/resources.json'
import quizzes from './data/quizzes.json'
import { restore, search, toggle, dayDiff, types } from './lib/core.mjs'
import './style.css'

declare const __REPO__: string
const repo = 'https://github.com/' + __REPO__
const issues = repo + '/issues/new'
const base = import.meta.env.BASE_URL
type Resource = Omit<(typeof data)[number], 'path' | 'url'> & {
  path?: string | null
  url?: string | null
}
const rows: Resource[] = data
const documents = import.meta.glob(
  '../public/resources/**/*.{md,txt,cpp,c,h,java,py,js,ts}',
  { query: '?raw', import: 'default', eager: true },
) as Record<string, string>
const body = (r: Resource) => documents['../public/' + r.path] || ''
const course = (id: string) => courses.find((c) => c.id === id)!
const all = rows.map((r) => ({ ...r, subject: course(r.courseId).subject }))
const text = (r: Resource) =>
  [
    r.title,
    r.description,
    r.chapter,
    ...r.tags,
    course(r.courseId).name,
    r.format,
    r.author,
    body(r),
  ].join(' ')
const newest = search(all, {}, text) as Resource[]
const icons: Record<string, typeof Network> = {
  ds: Network,
  cpp: CodeXml,
  math: Radical,
  java: Coffee,
  logic: Shapes,
  physics: Atom,
}
const files: Record<string, typeof FileText> = {
  笔记: FileText,
  公式: Sigma,
  练习: FilePenLine,
  解析: Lightbulb,
  课件: Presentation,
  代码: FileCode2,
  链接: Link2,
  试卷: ClipboardList,
}
const courseLink = (id: string) => '#course/' + id
const library = (values: Record<string, string>) =>
  '#library?' + new URLSearchParams(values).toString()
const storage = 'review-v1'
type State = {
  v: number
  stars: string[]
  done: string[]
  wrong: string[]
  exam: string
  dark: boolean
  todos: { label: string; done: boolean }[]
}
let error = ''
function read(): State {
  try {
    return restore(localStorage.getItem(storage))
  } catch {
    error = '本地记录无法读取，已临时使用空白清单。重置后可尝试恢复保存。'
    return restore('')
  }
}
const Context = createContext({
  state: restore('') as State,
  update: (_value: Partial<State>, _reset = false) => {},
  route: '',
  query: '',
})
const useSite = () => useContext(Context)
function useTimer(date: string) {
  const [now, set] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => set(new Date()), 60000)
    return () => clearInterval(id)
  }, [])
  return dayDiff(date, now)
}
const nav = [
  ['', '首页'],
  ['courses', '课程'],
  ['library', '资料库'],
  ['plan', '我的复习'],
]
function App() {
  const [state, setState] = useState(read)
  const [hash, setHash] = useState(location.hash)
  const [menu, setMenu] = useState(false)
  const [warning, warn] = useState(error)
  const [path, query = ''] = hash.slice(1).split('?')
  const [route, id] = path.split('/')
  useEffect(() => {
    function go() {
      setHash(location.hash)
      setMenu(false)
      window.scrollTo(0, 0)
    }
    addEventListener('hashchange', go)
    return () => removeEventListener('hashchange', go)
  }, [])
  function update(value: Partial<State>, reset = false) {
    const next = { ...state, ...value }
    setState(next)
    if (!error || reset)
      try {
        localStorage.setItem(storage, JSON.stringify(next))
        error = ''
        warn('')
      } catch {
        warn('无法保存到浏览器，当前修改只在本页有效。')
      }
  }
  const active =
    route === 'course'
      ? 'courses'
      : route === 'item'
        ? 'library'
        : route === 'quiz'
          ? 'plan'
          : route
  return (
    <Context.Provider value={{ state, update, route, query }}>
      <div className={state.dark ? 'app dark' : 'app'}>
        <header>
          <div className="wrap bar">
            <a className="brand" href="#">
              <img alt="" src={base + 'book.svg'} />
              期末复习站
            </a>
            <nav className={menu ? 'open' : ''} onClick={() => setMenu(false)}>
              {nav.map(([key, name]) => (
                <a
                  key={key}
                  className={active === key ? 'active' : ''}
                  href={'#' + key}
                >
                  {name}
                </a>
              ))}
            </nav>
            <div className="actions">
              <button
                className="icon theme"
                aria-label="切换明暗主题"
                onClick={() => update({ dark: !state.dark })}
              >
                {state.dark ? <Sun /> : <Moon />}
              </button>
              <a href="#share" className="btn">
                <CloudUpload />
                贡献资料
              </a>
              <button
                className="icon mobile"
                aria-label="打开导航"
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </header>
        <main className="wrap">
          {warning && <p role="alert">{warning}</p>}
          {route && (
            <div className="crumb">
              <a href="#">首页</a>
              <ChevronRight />
              {route === 'course' ? (
                <a href="#courses">课程</a>
              ) : route === 'item' ? (
                <a href="#library">资料库</a>
              ) : route === 'quiz' ? (
                <a href="#plan">我的复习</a>
              ) : null}
              {['course', 'item', 'quiz'].includes(route) && <ChevronRight />}
              {(
                {
                  course: course(id)?.name,
                  item: rows.find((r) => r.id === id)?.title,
                  share: '贡献资料',
                  quiz: '知识自测',
                } as Record<string, string>
              )[route] ||
                nav.find((n) => n[0] === route)?.[1] ||
                '页面'}
            </div>
          )}
          {route === '' ? (
            <Home />
          ) : route === 'library' ? (
            <LibraryPage key={hash} />
          ) : route === 'courses' ? (
            <Courses />
          ) : route === 'course' && course(id) ? (
            <LibraryPage key={hash} id={id} />
          ) : route === 'item' ? (
            <Item id={id} />
          ) : route === 'plan' ? (
            <Plan />
          ) : route === 'quiz' ? (
            <Quiz key={hash} id={id} />
          ) : route === 'share' ? (
            <Share />
          ) : (
            <Empty />
          )}
        </main>
        <footer className="wrap">
          <span>期末复习站 · 开放学习，互助分享</span>
          <a href={repo} target="_blank" rel="noopener noreferrer">
            GitHub 仓库 <ExternalLink />
          </a>
          <a
            href={issues + '?title=' + encodeURIComponent('[纠错或移除] ')}
            target="_blank"
            rel="noopener noreferrer"
          >
            纠错与移除
          </a>
        </footer>
      </div>
    </Context.Provider>
  )
}
function Section({
  icon: Icon,
  title,
  to,
  label,
  children,
}: {
  icon: typeof Network
  title: string
  to?: string
  label?: string
  children?: ReactNode
}) {
  return (
    <div className="section">
      <h2>
        <Icon />
        {title}
      </h2>
      {children}
      {to && (
        <a href={to}>
          {label}
          <ChevronRight />
        </a>
      )}
    </div>
  )
}
function SearchBox({
  initial = '',
  submit,
}: {
  initial?: string
  submit: (value: string) => void
}) {
  const [q, set] = useState(initial)
  useEffect(() => {
    function press(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(
          (e.target as HTMLElement).tagName,
        )
      ) {
        e.preventDefault()
        document.getElementById('search')?.focus()
      }
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [])
  return (
    <form
      className="search"
      onSubmit={(e) => {
        e.preventDefault()
        submit(q.trim())
      }}
    >
      <Search />
      <input
        id="search"
        type="search"
        value={q}
        onChange={(e) => set(e.target.value)}
        aria-label="搜索资料"
        placeholder="搜索课程、知识点、复习资料…"
      />
      {!q && <kbd>/</kbd>}
      <button className="btn">搜索</button>
    </form>
  )
}
function Home() {
  return (
    <>
      <div className="hero">
        <img src={base + 'study.svg'} alt="" />
        <div className="intro">
          <h1>
            今天想复习<span>什么</span>？
          </h1>
          <SearchBox submit={(q) => (location.hash = library({ q }))} />
          <div className="hot">
            热门搜索
            {['二叉树', '微积分', '指针', '命题逻辑'].map((q) => (
              <a key={q} href={library({ q })}>
                {q}
              </a>
            ))}
          </div>
        </div>
      </div>
      <Section
        icon={LayoutGrid}
        title="课程导航"
        to="#courses"
        label="全部课程"
      />
      <CourseCards />
      <div className="columns">
        <section className="panel recent">
          <Section
            icon={Clock3}
            title="最近更新"
            to="#library"
            label="查看全部"
          />
          <List items={newest.slice(0, 6)} />
        </section>
        <aside>
          <Progress />
          <section className="panel">
            <Section icon={FolderOpen} title="按类型浏览" />
            <div className="typegrid">
              {types
                .filter((t) => rows.some((r) => r.type === t))
                .map((t) => {
                  const Icon = files[t]
                  return (
                    <a href={library({ type: t })} key={t}>
                      <Icon />
                      {t}
                      <small>{rows.filter((r) => r.type === t).length}</small>
                    </a>
                  )
                })}
            </div>
          </section>
        </aside>
      </div>
    </>
  )
}
function CourseCards({ subject = '' }) {
  return (
    <div className="cards">
      {courses
        .filter((c) => !subject || c.subject === subject)
        .map((c) => {
          const Icon = icons[c.id] || BookOpen
          const count = rows.filter((r) => r.courseId === c.id).length
          return (
            <a href={courseLink(c.id)} key={c.id} className="card">
              <i className={'badge ' + c.id}>
                <Icon />
              </i>
              <div>
                <strong>{c.name}</strong>
                <small>{count ? count + ' 份资料' : '待补充'}</small>
              </div>
            </a>
          )
        })}
    </div>
  )
}
function Courses() {
  const [subject, set] = useState('')
  return (
    <>
      <h1>全部课程</h1>
      <div className="tabs">
        {['', ...new Set(courses.map((c) => c.subject))].map((s) => (
          <button
            key={s}
            className={s === subject ? 'selected' : ''}
            onClick={() => set(s)}
          >
            {s || '全部学科'}
          </button>
        ))}
      </div>
      <CourseCards subject={subject} />
    </>
  )
}
function Star({ id }: { id: string }) {
  const { state, update } = useSite()
  const active = state.stars.includes(id)
  return (
    <button
      className={'icon ' + (active ? 'blue' : '')}
      aria-label={active ? '取消收藏' : '收藏'}
      aria-pressed={active}
      onClick={() => update({ stars: toggle(state.stars, id) })}
    >
      <Bookmark fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}
function Empty() {
  return (
    <div className="empty">
      <Library />
      <p>暂时没有符合条件的资料</p>
      <a href="#share">
        贡献资料或提出需求 <ArrowRight />
      </a>
    </div>
  )
}
function List({ items }: { items: Resource[] }) {
  const { state } = useSite()
  if (!items.length) return <Empty />
  return (
    <div className="list">
      {items.map((r) => {
        const Icon = files[r.type] || FileText
        return (
          <div className="row" key={r.id}>
            <a href={'#item/' + r.id} className="entry">
              <i className={'file t' + types.indexOf(r.type)}>
                <Icon />
              </i>
              <div className="info">
                <strong>
                  {r.title}
                  {state.done.includes(r.id) && <Check className="blue" />}
                </strong>
                <small>
                  {course(r.courseId).name}
                  <b>·</b>
                  {r.chapter}
                  {r.isExample && (
                    <>
                      <b>·</b>原创示例
                    </>
                  )}
                </small>
              </div>
              <span className={'tag t' + types.indexOf(r.type)}>{r.type}</span>
              <time dateTime={r.updatedAt} title={r.updatedAt}>
                <span>{r.updatedAt.slice(0, 5)}</span>
                {r.updatedAt.slice(5)}
              </time>
            </a>
            <Star id={r.id} />
          </div>
        )
      })}
    </div>
  )
}
function Progress() {
  const { state, route } = useSite()
  const n = rows.filter((r) => state.done.includes(r.id)).length,
    pct = Math.round((n * 100) / (rows.length || 1))
  const days = useTimer(state.exam)
  return (
    <section className="panel progress">
      <Section
        icon={ChartPie}
        title="我的复习"
        to={route ? '' : '#plan'}
        label="查看详情"
      />
      <div className="stats">
        <div
          className="ring"
          style={{
            background:
              'conic-gradient(var(--blue) ' + pct + '%,var(--track) 0)',
          }}
        >
          <div>
            {pct}%<small>学习进度</small>
          </div>
        </div>
        <div className="counts">
          <div>
            <strong>
              {n}
              <small> / {rows.length}</small>
            </strong>
            已学资料
          </div>
          <div>
            <strong>
              {rows.filter((r) => state.stars.includes(r.id)).length}
            </strong>
            我的收藏
          </div>
        </div>
      </div>
      <a
        className="exam"
        href="#plan?edit=1"
        onClick={() => document.getElementById('date')?.focus()}
      >
        <CalendarDays />
        {state.exam
          ? days > 0
            ? '距离考试还有 ' + days + ' 天'
            : days === 0
              ? '今天考试，加油！'
              : '考试已结束'
          : '设置考试倒计时'}
        <ChevronRight />
      </a>
    </section>
  )
}
function LibraryPage({ id = '' }) {
  const { query } = useSite()
  const params = new URLSearchParams(query)
  const filters: Record<string, string> = Object.fromEntries(params)
  if (id) filters.courseId = id
  const set = (name: string, value: string) => {
    if (value) params.set(name, value)
    else params.delete(name)
    if (name === 'courseId' || name === 'subject') {
      params.delete('chapter')
      params.delete('tag')
      if (name === 'subject') params.delete('courseId')
    }
    location.hash = (id ? courseLink(id) : '#library') + '?' + params.toString()
  }
  const subset = all.filter(
    (r) =>
      (!filters.courseId || r.courseId === filters.courseId) &&
      (!filters.subject || r.subject === filters.subject),
  )
  const items = search(all, filters, text)
  const labels: Record<string, string> = {
    subject: '学科',
    courseId: '课程',
    chapter: '章节',
    type: '类型',
    term: '学期',
    tag: '标签',
  }
  const options: Record<string, string[]> = {
    subject: courses.map((c) => c.subject),
    courseId: courses
      .filter((c) => !filters.subject || filters.subject === c.subject)
      .map((c) => c.id),
    chapter: subset.map((r) => r.chapter),
    type: rows.map((r) => r.type),
    term: rows.map((r) => r.term),
    tag: subset.flatMap((r) => r.tags),
  }
  return (
    <>
      <div className="line">
        <h1>{id ? course(id).name : '资料库'}</h1>
        {id &&
          quizzes.some((q) => subset.some((r) => r.id === q.resourceId)) && (
            <a className="btn" href={'#quiz/' + id}>
              <GraduationCap />
              课程自测
            </a>
          )}
      </div>
      {id && (
        <p>
          {course(id).subject} · {new Set(subset.map((r) => r.chapter)).size}{' '}
          个章节 · {subset.length} 份资料
        </p>
      )}
      <section className="panel filters">
        <SearchBox initial={filters.q} submit={(q) => set('q', q)} />
        <div className="selects">
          {Object.keys(labels)
            .filter((k) => !id || !['courseId', 'subject'].includes(k))
            .map((k) => (
              <select
                key={k}
                aria-label={labels[k]}
                value={filters[k] || ''}
                onChange={(e) => set(k, e.target.value)}
              >
                <option value="">全部{labels[k]}</option>
                {[...new Set(options[k])].map((v) => (
                  <option key={v} value={v}>
                    {k === 'courseId' ? course(v).name : v}
                  </option>
                ))}
              </select>
            ))}
          <a href={id ? courseLink(id) : '#library'}>清空筛选</a>
        </div>
      </section>
      <section className="panel">
        <div className="line">
          <h2>共 {items.length} 份资料</h2>
          <select
            aria-label="排序"
            value={filters.sort || '最近更新'}
            onChange={(e) => set('sort', e.target.value)}
          >
            <option>最近更新</option>
            <option value="名称">按名称</option>
          </select>
        </div>
        <List items={items} />
      </section>
    </>
  )
}
function Item({ id }: { id: string }) {
  const { state, update } = useSite()
  const r = rows.find((i) => i.id === id)
  if (!r) return <Empty />
  const path = r.path ? base + r.path : ''
  const done = state.done.includes(id)
  return (
    <article className="panel">
      <a className="back" href={courseLink(r.courseId)}>
        <ArrowLeft />
        {course(r.courseId).name} · {r.chapter}
      </a>
      <h1>{r.title}</h1>
      <p>{r.description}</p>
      <div className="meta">
        {[r.type, r.format.toUpperCase(), r.term, ...r.tags].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <p className="by">
        作者 {r.author}　·　来源 {r.source}　·　更新于 {r.updatedAt}
        <br />
        授权　{r.license}
      </p>
      <div className="toolbar">
        {path && (
          <a className="btn" href={path} download>
            <Download />
            下载资料
          </a>
        )}
        {(r.url || r.format === 'pdf') && (
          <a
            className="btn"
            href={r.url || path}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink />
            打开原文
          </a>
        )}
        <button
          className="secondary"
          aria-pressed={done}
          onClick={() => update({ done: toggle(state.done, id) })}
        >
          <Check />
          {done ? '已学完' : '标为已学'}
        </button>
        <Star id={id} />
      </div>
      <div className="paper">
        {r.format === 'md' ? (
          <Markdown
            remarkPlugins={[remarkGfm]}
            skipHtml
            components={{
              img: () => null,
              a: ({ href, children }) =>
                href?.startsWith('https://') ? (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                ) : (
                  <>{children}</>
                ),
            }}
          >
            {body(r)}
          </Markdown>
        ) : path && r.format === 'pdf' ? (
          <iframe title={r.title} src={path} />
        ) : body(r) ? (
          <pre>{body(r)}</pre>
        ) : path ? (
          '请下载后在本地打开。'
        ) : null}
      </div>
    </article>
  )
}
function Cards() {
  const [index, setIndex] = useState(0)
  const [reveal, flip] = useState(false)
  const q = quizzes[index]
  if (!q) return null
  const r = rows.find((r) => r.id === q.resourceId)!
  return (
    <section className="panel">
      <Section title="知识点卡片" icon={Lightbulb}>
        <small>
          {index + 1} / {quizzes.length}
        </small>
      </Section>
      <p>
        <a href={'#item/' + r.id}>
          {course(r.courseId).name} · {r.chapter} <ChevronRight />
        </a>
      </p>
      <strong>{q.question}</strong>
      {reveal && (
        <p role="status">
          {q.options[q.answer]}。{q.explanation}
        </p>
      )}
      <div className="toolbar">
        <button className="secondary" onClick={() => flip(!reveal)}>
          {reveal ? '隐藏答案' : '查看答案'}
        </button>
        <button
          onClick={() => {
            flip(false)
            setIndex((index + 1) % quizzes.length)
          }}
        >
          下一张 <ArrowRight />
        </button>
      </div>
    </section>
  )
}
const privacy =
  '收藏、待办、错题和学习进度仅保存在当前浏览器，不跨设备同步，也不会公开。'
function Plan() {
  const { state, update, query } = useSite()
  const [tab, set] = useState('我的收藏')
  const [todo, edit] = useState('')
  const editExam = query === 'edit=1'
  useEffect(() => {
    if (editExam) document.getElementById('date')?.focus()
  }, [query])
  const items = rows.filter((r) =>
    tab === '我的收藏'
      ? state.stars.includes(r.id)
      : tab === '错题关联资料'
        ? state.wrong.includes(r.id)
        : state.done.includes(r.id) === (tab === '已学'),
  )
  return (
    <>
      <h1>我的复习</h1>
      <p>{privacy}</p>
      <div className="columns plan">
        <div>
          <section className="panel">
            <Section title="知识自测" icon={GraduationCap} />
            <p>{quizzes.length} 道原创示例题，答题后查看解析。</p>
            <div className="toolbar">
              <a className="btn" href="#quiz">
                开始自测
              </a>
              {state.wrong.some((id) =>
                quizzes.some((q) => q.resourceId === id),
              ) && (
                <a className="secondary" href="#quiz/wrong">
                  错题重练
                </a>
              )}
            </div>
          </section>
          <section className="panel">
            <div className="tabs">
              {['我的收藏', '未学', '已学', '错题关联资料'].map((t) => (
                <button
                  key={t}
                  className={tab === t ? 'selected' : ''}
                  onClick={() => set(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            {items.length ? (
              <List items={items} />
            ) : (
              <div className="empty">
                当前清单为空　<a href="#library">去资料库</a>
              </div>
            )}
          </section>
          <Cards />
        </div>
        <aside>
          <Progress />
          <section className="panel">
            <label>
              考试日期
              <input
                type="date"
                id="date"
                value={state.exam}
                onChange={(e) => update({ exam: e.target.value })}
              />
            </label>
            <Section icon={ClipboardList} title="复习待办" />
            <form
              className="add"
              onSubmit={(e) => {
                e.preventDefault()
                if (todo.trim()) {
                  update({
                    todos: [
                      ...state.todos,
                      { label: todo.trim(), done: false },
                    ],
                  })
                  edit('')
                }
              }}
            >
              <input
                value={todo}
                onChange={(e) => edit(e.target.value)}
                maxLength={80}
                aria-label="新增待办"
                placeholder="添加复习任务"
              />
              <button aria-label="添加" className="btn">
                <Plus />
              </button>
            </form>
            {state.todos.map((t, i) => (
              <div className="todo" key={i}>
                <label>
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() =>
                      update({
                        todos: state.todos.map((v, j) =>
                          i === j ? { ...t, done: !t.done } : v,
                        ),
                      })
                    }
                  />
                  {t.done ? <s>{t.label}</s> : t.label}
                </label>
                <button
                  className="icon"
                  aria-label="删除"
                  onClick={() =>
                    update({ todos: state.todos.filter((_, j) => i !== j) })
                  }
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </section>
          <button
            className="muted"
            onClick={() => {
              if (confirm('清空本浏览器的收藏、进度、错题、待办和考试日期？'))
                update(restore(''), true)
            }}
          >
            重置本地记录
          </button>
        </aside>
      </div>
    </>
  )
}
function Quiz({ id }: { id: string }) {
  const { state, update } = useSite()
  const [questions] = useState(() =>
    quizzes.filter(
      (q) =>
        !id ||
        (id === 'wrong'
          ? state.wrong.includes(q.resourceId)
          : rows.find((r) => r.id === q.resourceId)?.courseId === id),
    ),
  )
  const [i, step] = useState(0),
    [pick, choose] = useState(-1),
    [score, add] = useState(0)
  const q = questions[i]
  if (!q)
    return (
      <section className="panel narrow">
        <h1>
          答对 {score} / {questions.length} 题
        </h1>
        <p>{privacy}</p>
        <div className="toolbar">
          <a className="btn" href="#plan">
            返回我的复习
          </a>
          <button
            className="secondary"
            onClick={() => {
              step(0)
              add(0)
              choose(-1)
            }}
          >
            再练一次
          </button>
        </div>
      </section>
    )
  return (
    <section className="panel narrow">
      <p>
        原创示例 · 第 {i + 1} / {questions.length} 题
      </p>
      <h2>{q.question}</h2>
      {q.options.map((o, n) => (
        <button
          key={n}
          disabled={pick >= 0}
          className={
            'option ' +
            (pick < 0 ? '' : n === q.answer ? 'good' : pick === n ? 'bad' : '')
          }
          onClick={() => {
            choose(n)
            const wrong = state.wrong.filter((id) => id !== q.resourceId)
            if (n === q.answer) add(score + 1)
            else wrong.push(q.resourceId)
            update({ wrong })
          }}
        >
          {'ABCD'[n]}　{o}
        </button>
      ))}
      {pick >= 0 && (
        <>
          <p role="status">
            {pick === q.answer ? '回答正确' : '回答有误，已记录错题'}。
            {q.explanation}
          </p>
          <button
            className="btn"
            onClick={() => {
              step(i + 1)
              choose(-1)
            }}
          >
            {i === questions.length - 1 ? '查看分数' : '下一题'}
            <ArrowRight />
          </button>
        </>
      )}
    </section>
  )
}
function Share() {
  return (
    <section className="panel narrow share">
      <h1>贡献资料</h1>
      <p>
        所有人都可以浏览和下载。登录 GitHub
        后，即可提交资料、提出需求或参与维护。
      </p>
      <div className="notice">
        <strong>提交前请先检查</strong>
        <br />
        Issue、PR
        和附件可能立即公开。请删除姓名、学号、成绩等个人信息及文件元数据。仅提交原创或已获公开许可的资料，禁止上传内部课件、未公开试卷、付费题库和盗版教材。
      </div>
      <Section icon={CloudUpload} title="提交一份资料" />
      <ol>
        <li>打开 GitHub 投稿表单，填写课程、标题、资料类型和简介。</li>
        <li>
          注明来源和授权依据。把附件拖入表单的附件栏，或粘贴合法的公开链接。
        </li>
        <li>
          在 GitHub 点击提交。维护者审核后通过 Pull Request
          收录，合并后自动更新网站。
        </li>
      </ol>
      <a
        className="btn"
        href={issues + '?template=share.yml'}
        target="_blank"
        rel="noopener noreferrer"
      >
        前往 GitHub 投稿 <ExternalLink />
      </a>
      <hr />
      <div className="toolbar">
        <a
          href={issues + '?title=' + encodeURIComponent('[资料需求] ')}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageSquareText />
          提出资料需求
        </a>
        <a
          href={repo + '/blob/main/CONTRIBUTING.md'}
          target="_blank"
          rel="noopener noreferrer"
        >
          <GitPullRequest />
          提交 Pull Request
        </a>
        <a href={repo} target="_blank" rel="noopener noreferrer">
          <BookMarked />
          查看仓库
        </a>
      </div>
    </section>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
