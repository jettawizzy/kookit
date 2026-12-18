// Learner progress rules shared by the lesson, test, path and who's-learning pages.
import { DATA, shuffle, useAge, useStored } from './ui'

export const isGym = (q) => q.choices.length === 0
export const isCorrect = (q, v) => (isGym(q) ? v?.checks >= 3 : v === q.answer)
export const PASS = 8 // of 10, plus every Critical question right

// The Safety pretest is for 13+ only: working age, or teens who said they are 13 or older.
export const eligibleForPretest = (age, over13) => age === 'วัยทำงาน' || (age === 'วัยรุ่น' && over13 === true)

export function useProgress() {
  const [age] = useAge()
  const [done] = useStored('done', {})
  const [tests] = useStored('tests', {})
  const [pre] = useStored('pretest', null) // one attempt in total: { age, passed, required, seen, score, at }
  const [over13] = useStored('over13', null)
  const myPre = pre?.age === age ? pre : null
  // A pretest pass completes Safety; a fail leaves only the lessons it tagged as required.
  const lessonDone = (id) => !!done[`${age}:${id}`] || (id[0] === 'S' && !!myPre && (myPre.passed || !myPre.required.includes(id)))
  const required = (id) => id[0] === 'S' && !!myPre && !myPre.passed && myPre.required.includes(id) && !done[`${age}:${id}`]
  const unitPassed = (u) => !!tests[`${age}:${u}`]?.some((r) => r.passed) || (u === 'S' && !!myPre?.passed)
  const unitLessons = (u) => Object.values(DATA.lessons).filter((l) => l.unit === u)
  return {
    age, pre, myPre, lessonDone, required, unitPassed, unitLessons,
    canPretest: eligibleForPretest(age, over13) && !pre,
  }
}

// One test: 7 multiple-choice questions that cover as many lessons as possible, then 3 Prompt Gym tasks
// with no more than 2 Critical. Questions in `exclude` (seen in the pretest) are used only if the pool runs short.
export function drawTest(bank, unit, exclude = []) {
  const fresh = (list, n) => {
    const a = shuffle(list.filter((q) => !exclude.includes(q.n)))
    return a.length >= n ? a : [...a, ...shuffle(list.filter((q) => exclude.includes(q.n)))]
  }
  const mcPool = fresh(bank.filter((q) => !isGym(q)), 7)
  const mc = []
  for (const id of shuffle(Object.keys(DATA.lessons).filter((k) => k[0] === unit))) {
    const q = mcPool.find((x) => !mc.includes(x) && x.tags.includes(id))
    if (q && mc.length < 7) mc.push(q)
  }
  for (const q of mcPool) if (mc.length < 7 && !mc.includes(q)) mc.push(q)

  const gyms = []
  for (const q of fresh(bank.filter(isGym), 3)) {
    if (gyms.length === 3) break
    if (q.critical && gyms.filter((g) => g.critical).length === 2) continue
    gyms.push(q)
  }
  return [...shuffle(mc), ...gyms]
}
