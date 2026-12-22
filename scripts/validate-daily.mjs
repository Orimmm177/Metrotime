import { readFileSync, readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import categories from '../src/daily-categories.json' with { type: 'json' }

export function validateIssues(issues) {
  const seen = new Set()
  for (const [file, papers] of Object.entries(issues)) {
    const date = file.slice(0, 10)
    const time = Date.parse(date)
    if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(file) || !Number.isFinite(time) ||
        new Date(time).toISOString().slice(0, 10) !== date) throw Error(`invalid date: ${file}`)
    if (!Array.isArray(papers) || !papers.length) throw Error(`empty issue: ${file}`)
    for (const [i, paper] of papers.entries()) {
      const { id, title, category, summary } = paper ?? {}
      if (typeof id !== 'string' || !/^\d{2}(0[1-9]|1[0-2])\.\d{5}$/.test(id) ||
          !categories.includes(category) || typeof title !== 'string' || !title.trim() ||
          typeof summary !== 'string' || !/\p{Script=Han}/u.test(summary) || !/^[^。！？\n]+。$/u.test(summary)) {
        throw Error(`invalid paper in ${file} at row ${i + 1}`)
      }
      if (seen.has(id)) throw Error(`duplicate arXiv id ${id} in ${file}`)
      seen.add(id)
    }
  }
  if (!seen.size) throw Error('empty daily archive')
  return seen.size
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const directory = new URL('../src/daily/', import.meta.url)
  const issues = readdirSync(directory).filter(file => file.endsWith('.json')).map(file =>
    [file, JSON.parse(readFileSync(new URL(file, directory), 'utf8'))])
  console.log(`Validated ${validateIssues(Object.fromEntries(issues))} papers in ${issues.length} daily issues.`)
}
