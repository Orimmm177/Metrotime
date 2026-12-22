import { useEffect, useState, type RefObject } from 'react'
import { ArrowUpRight, Bot, CalendarDays, ChevronDown, Network, BrainCircuit, Search, X } from 'lucide-react'
import categories from './daily-categories.json'
import './daily.css'

type Entry = { id: string, title: string, category: string, summary: string }
type Props = {
  category: string
  setCategory: (value: string) => void
  searchRef: RefObject<HTMLInputElement | null>
}

// The filename is the arXiv listing date. Load just the requested issue.
const issues = import.meta.glob<Entry[]>('./daily/*.json', { import: 'default' })
const dates = Object.keys(issues).map(path => path.slice('./daily/'.length, -5)).sort().reverse()
const icons = [Bot, Network, BrainCircuit]

export default function Daily({ category, setCategory, searchRef }: Props) {
  const [date, setDate] = useState(dates[0])
  const [papers, setPapers] = useState<Entry[]>([])
  const [query, setQuery] = useState('')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    setFailed(false)
    setPapers([])
    issues[`./daily/${date}.json`]()
      .then(data => { if (active) setPapers(data) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [date])

  const keyword = query.trim().toLowerCase()
  const matches = papers.filter(p => [p.title, p.summary, p.id, p.category].join(' ').toLowerCase().includes(keyword))
  const visible = matches.filter(p => category === '全部' || p.category === category)

  return <div className="daily">
    <header className="daily-heading">
      <div>
        <div className="eyebrow"><span />ARXIV DAILY</div>
        <h1>每日论文速递</h1>
      </div>
      <label className="daily-date">
        <CalendarDays size={17} />公告日期
        <select aria-label="选择 arXiv 公告日期" value={date} onChange={e => {
          setDate(e.target.value)
          setQuery('')
          setCategory('全部')
        }}>
          {dates.map(day => <option key={day} value={day}>{day}</option>)}
        </select>
        <ChevronDown size={14} />
      </label>
    </header>
    <div className="daily-tools">
      <div className="filter-tabs" aria-label="速递分类">
        {['全部', ...categories].map(item => <button key={item} aria-pressed={category === item}
          className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>
          {item}<span>{item === '全部' ? matches.length : matches.filter(p => p.category === item).length}</span>
        </button>)}
      </div>
      <div className="search-box">
        <Search size={16} />
        <input type="search" ref={searchRef} aria-label="搜索本期论文" placeholder="搜索本期标题、概括或编号" value={query} onChange={e => setQuery(e.target.value)} />
        {query && <button className="clear-search" aria-label="清除搜索" onClick={() => setQuery('')}><X size={16} /></button>}
      </div>
    </div>
    <div id="papers" aria-live="polite">
      {failed ? <div className="empty-state" role="alert">本期速递加载失败
        <button className="primary-link" onClick={() => window.location.reload()}>重新加载</button>
      </div> : !papers.length ? <div className="empty-state" role="status">正在加载速递…</div> :
        !visible.length ? <div className="empty-state">本期没有匹配的论文
          <button className="primary-link" onClick={() => { setQuery(''); setCategory('全部') }}>查看本期全部</button>
        </div> : categories.map((topic, index) => {
          const group = visible.filter(p => p.category === topic)
          if (!group.length) return null
          const Icon = icons[index]
          return <section key={topic} className={`daily-group topic-${index}`}>
            <h2><Icon size={20} />{topic}<span>{group.length} 篇</span></h2>
            {group.map(paper => {
              const url = `https://arxiv.org/abs/${paper.id}`
              return <article key={paper.id}>
                <div>
                  <h3 lang="en"><a href={url} target="_blank" rel="noreferrer">{paper.title}</a></h3>
                  <p>{paper.summary}</p>
                </div>
                <a href={url} className="daily-link" aria-label={`在 arXiv 打开 ${paper.title}`} target="_blank" rel="noreferrer">
                  arXiv <ArrowUpRight size={15} />
                </a>
              </article>
            })}
          </section>
        })}
    </div>
  </div>
}
