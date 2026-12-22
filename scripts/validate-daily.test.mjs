import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateIssues } from './validate-daily.mjs'

const paper = { id: '2612.12345', category: '人工智能算法', title: 'Research', summary: '研究了如何选择训练样本。' }
const issue = (changes = {}) => ({ '2026-12-21.json': [{ ...paper, ...changes }] })

test('daily issues require a real announcement date and papers', () => {
  assert.equal(validateIssues(issue()), 1)
  assert.throws(() => validateIssues({ '2026-02-29.json': [paper] }), /date/)
  assert.throws(() => validateIssues({ '2026-12-21.json': [] }), /empty/)
})

test('cross-listings and papers from previous issues cannot repeat', () => {
  assert.throws(() => validateIssues({ '2026-12-21.json': [paper, paper] }), /duplicate/)
  assert.throws(() => validateIssues({ ...issue(), '2026-12-22.json': [paper] }), /duplicate/)
})

test('only canonical arXiv ids, known topics, titles and one Chinese sentence are accepted', () => {
  for (const changes of [{ id: '../bad' }, { id: '2612.12345v2' }, { category: 'other' },
    { title: ' ' }, { summary: 'Only English.' }, { summary: '一句。两句。' }]) {
    assert.throws(() => validateIssues(issue(changes)), /invalid/)
  }
})
