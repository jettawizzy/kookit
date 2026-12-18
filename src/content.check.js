// Run: npm run check — fails loudly if the lesson doc stops parsing.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { parse, mediaIn, splitChoices } from './content.js'

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8')
const { lessons, posttests } = parse(read('./lessons.md'))
const en = parse(read('./lessons.en.talking.md') + '\n' + read('./lessons.en.safety.md'))
assert.deepEqual(Object.keys(lessons), ['T1', 'T2', 'T3', 'T4', 'T5', 'S1', 'S2', 'S3', 'S4', 'S5'])
for (const l of Object.values(lessons)) {
  assert.equal(Object.keys(l.ages).length, 3, l.id)
  for (const [age, a] of Object.entries(l.ages)) {
    assert.equal(a.steps.length, 6, `${l.id} ${age} steps`)
    assert.equal(a.quiz.length, 5, `${l.id} ${age} quiz`)
    for (const q of a.quiz) assert.ok(q.choices.some((c) => c.key === q.answer), `${l.id} ${age} q${q.n} answer`)
  }
}
// Each unit test pool: 20 four-choice questions and 6 Prompt Gym tasks per age; a test draws 7 + 3.
// At most 2 Gym tasks are Critical, so no drawn test can have 3 Critical Gym tasks.
const gym = (q) => !q.choices.length
for (const u of ['T', 'S']) for (const age of ['ประถม', 'วัยรุ่น', 'วัยทำงาน']) {
  const pool = posttests[u][age] ?? []
  assert.equal(pool.filter((q) => !gym(q)).length, 20, `${u} ${age} MC`)
  assert.equal(pool.filter(gym).length, 6, `${u} ${age} gym`)
  for (const q of pool) {
    assert.ok(q.tags.length && q.tags.every((t) => lessons[t] && t[0] === u), `${u} ${age} q${q.n} tags`)
    if (gym(q)) assert.ok(q.model && (u === 'T' || q.rubric.length === 4), `${u} ${age} q${q.n} model/rubric`)
    else assert.ok(q.choices.length === 4 && q.choices.some((ch) => ch.key === q.answer), `${u} ${age} q${q.n} choices`)
  }
  assert.ok(pool.filter((q) => gym(q) && q.critical).length <= 2, `${u} ${age} critical gyms`)
  assert.ok(pool.some((q) => q.critical), `${u} ${age} has critical`)
  for (const l of Object.values(lessons)) if (l.unit === u) assert.ok(pool.some((q) => !gym(q) && q.tags.includes(l.id)), `${u} ${age} covers ${l.id}`)
}

// The English edition must mirror the Thai one: same lessons, steps, answer letters, media and Critical flags.
const tf = { ถูก: 'True', ผิด: 'False' }
const same = (a, b, at) => {
  assert.ok(b, `${at} missing`)
  assert.equal(b.choices.length, a.choices.length, `${at} choices`)
  if (a.choices.length) assert.equal(b.answer, tf[a.answer] ?? a.answer, `${at} answer`)
  assert.ok(!b.choices.length || b.choices.some((c) => c.key === b.answer), `${at} answer key`)
  assert.equal(b.critical, a.critical, `${at} critical`)
  assert.deepEqual(mediaIn(b.q), mediaIn(a.q), `${at} media`)
}
for (const [id, l] of Object.entries(lessons)) for (const [age, a] of Object.entries(l.ages)) {
  const b = en.lessons[id]?.ages[age]
  assert.ok(b, `en ${id} ${age}`)
  assert.deepEqual(b.steps.map((s) => s.label), a.steps.map((s) => s.label), `en ${id} ${age} steps`)
  assert.deepEqual(b.steps.map((s) => mediaIn(s.lines.join(' '))), a.steps.map((s) => mediaIn(s.lines.join(' '))), `en ${id} ${age} step media`)
  for (const s of a.steps) if (s.label.includes('Prompt Gym')) assert.ok(s.model, `${id} ${age} Prompt Gym has a model answer`)
  assert.equal(b.steps[0].lines.length, a.steps[0].lines.length, `en ${id} ${age} story paragraphs`)
  assert.deepEqual(b.steps.map((s) => !!s.model), a.steps.map((s) => !!s.model), `en ${id} ${age} model answer`)
  assert.deepEqual(b.steps.map((s) => s.rubric?.length ?? 0), a.steps.map((s) => s.rubric?.length ?? 0), `en ${id} ${age} gym rubric`)
  assert.deepEqual(b.steps.map((s) => s.material?.length ?? 0), a.steps.map((s) => s.material?.length ?? 0), `en ${id} ${age} material`)
  assert.equal(b.quiz.length, a.quiz.length, `en ${id} ${age} quiz`)
  a.quiz.forEach((q, i) => same(q, b.quiz[i], `en ${id} ${age} q${q.n}`))
}
for (const u of ['T', 'S']) for (const age of ['ประถม', 'วัยรุ่น', 'วัยทำงาน']) {
  assert.equal(en.posttests[u][age]?.length, posttests[u][age].length, `en post ${u} ${age}`)
  posttests[u][age].forEach((q, i) => {
    const b = en.posttests[u][age][i]
    same(q, b, `en post ${u} ${age} q${q.n}`)
    assert.deepEqual(b.tags, q.tags, `en post ${u} ${age} q${q.n} tags`)
    assert.equal(!!b.model, !!q.model, `en post ${u} ${age} q${q.n} model`)
    assert.equal(b.rubric.length, q.rubric.length, `en post ${u} ${age} q${q.n} rubric`)
  })
}
assert.ok(!/\breal(ly)?\b/i.test(JSON.stringify(en.lessons).replace(/\([^)]*\)/g, '')), 'en copy avoids the word "real"')
assert.deepEqual(mediaIn('ดู [รูป IMG-01 ถึง IMG-03] และ [เสียง AUD-02]'), ['IMG-01', 'IMG-02', 'IMG-03', 'AUD-02'])
assert.equal(splitChoices('ก) a ข) b').length, 2)
console.log('content ok')
