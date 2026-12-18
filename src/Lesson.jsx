import { useMemo, useState } from 'react'
import { Navigate, Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { Box, Button, ButtonBase, Checkbox, Container, Dialog, FormControlLabel, Stack, TextField, Typography } from '@mui/material'
import LockRounded from '@mui/icons-material/LockOutlined'
import { mediaIn, splitLabel, stripMedia } from './content'
import { ease, spring, tokens } from './theme'
import { DATA, MEDIA_ANSWER, MEDIA_NOTE, Media, Swoosh, shuffle, useAge, useStored } from './ui'
import { useT } from './i18n'
import { PASS, drawTest, isCorrect, isGym, useProgress } from './progress'

/* ---------- step content ---------- */

// Lines starting with "•" are points: a dot (or their "(1)" number) hangs to the left, and a short "label:" is bold.
function Paragraphs({ lines }) {
  return lines.map((line, i) => {
    const media = mediaIn(line)
    const text = stripMedia(line)
    const point = text.startsWith('•')
    const body = text.replace(/^•\s*/, '')
    const num = point && body.match(/^\((\d)\)\s*/)
    const rest = num ? body.slice(num[0].length) : body
    const m = point && splitLabel(rest)
    return (
      <Box key={i} sx={{ mb: point ? 1.5 : 2.5 }}>
        {text && (
          <Typography sx={{ fontSize: '1.125rem', overflowWrap: 'anywhere', ...(point && { position: 'relative', pl: 4 }) }}>
            {point && (
              <Box component="span" aria-hidden={!num} sx={{ position: 'absolute', left: 0, fontWeight: 700, color: tokens.inkSoft }}>
                {num ? `(${num[1]})` : <Box component="span" sx={{ display: 'inline-block', width: 7, height: 7, borderRadius: 9, bgcolor: tokens.ink, mb: '0.15em', ml: 0.5 }} />}
              </Box>
            )}
            {m ? <><b>{m[0]}:</b> {m[1]}</> : rest}
          </Typography>
        )}
        {media.length > 0 && (
          <Box sx={{ display: 'grid', gap: 2, mt: 2, gridTemplateColumns: { xs: '1fr', sm: media.length > 1 ? '1fr 1fr' : '1fr' } }}>
            {media.map((id) => <Media key={id} id={id} />)}
          </Box>
        )}
      </Box>
    )
  })
}

// Every example is a two-column "request | result" table. A line that is not a bullet is a note above the table;
// a bullet with no "→" has no separate result, so its result cell shows a dash.
function Examples({ lines }) {
  const { t } = useT()
  const notes = lines.filter((l) => !l.startsWith('•'))
  const rows = lines.filter((l) => l.startsWith('•')).map((line) => {
    const [before, ...after] = stripMedia(line).replace(/^•\s*/, '').split(/\s*→\s*/)
    return { before, after: after.join(' → '), media: mediaIn(line) }
  })
  return (
    <Box>
      {notes.map((n, i) => <Typography key={i} variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>{n}</Typography>)}
      <Box sx={{ display: { xs: 'none', sm: 'grid' }, gridTemplateColumns: '1fr 1fr', gap: 4, pb: 1.5 }}>
        <Typography variant="body2" fontWeight={700}>{t('l.request')}</Typography>
        <Typography variant="body2" fontWeight={700}>{t('l.result')}</Typography>
      </Box>
      {rows.map((r, i) => {
        const m = splitLabel(r.before, 50)
        return (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.08 + i * 0.1, ease }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { sm: 'minmax(0,1fr) minmax(0,1fr)' }, gap: { xs: 1.5, sm: 4 }, py: 3, borderTop: `1px solid ${tokens.line}`, overflowWrap: 'anywhere' }}>
              <Box>
                {r.media.map((id) => <Box key={id} sx={{ mb: 2 }}><Media id={id} height={220} /></Box>)}
                {m && <Typography variant="body2" color="text.secondary" fontWeight={600}>{m[0]}</Typography>}
                <Typography sx={{ fontSize: '1.125rem', mt: 0.5 }}>{m ? m[1] : r.before}</Typography>
              </Box>
              <Box sx={{ alignSelf: 'end' }}>
                <Typography variant="body2" color="text.secondary" fontWeight={600} sx={{ display: { sm: 'none' } }}>{t('l.result')}</Typography>
                <Typography sx={{ fontSize: '1.125rem', color: tokens.inkSoft, mt: { xs: 0.5, sm: 0 } }}>{r.after || '—'}</Typography>
              </Box>
            </Box>
          </motion.div>
        )
      })}
    </Box>
  )
}

function CameraOrAI({ ids }) {
  const { t, lang } = useT()
  const [picks, setPicks] = useState({})
  const label = { จริง: t('roa.cam'), AI: t('roa.ai'), ดูไม่ออก: t('roa.unsure') }
  return (
    <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mt: 3 }}>
      {ids.map((id) => {
        const p = picks[id]
        const ans = MEDIA_ANSWER[id]
        return (
          <Box key={id}>
            <Media id={id} height={id.startsWith('AUD') ? undefined : 240} />
            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
              {Object.keys(label).map((k) => {
                const state = p && (k === ans ? 'ok' : k === p ? 'bad' : null)
                return (
                  <ButtonBase key={k} onClick={() => setPicks({ ...picks, [id]: k })} sx={{
                    flex: 1, height: 44, borderRadius: 999, fontWeight: 600, fontSize: '0.9rem', transition: 'background-color 200ms, transform 120ms', '&:active': { transform: 'scale(0.96)' },
                    bgcolor: state === 'ok' ? tokens.okBg : state === 'bad' ? tokens.badBg : tokens.mist,
                    color: state === 'ok' ? tokens.ok : state === 'bad' ? tokens.bad : tokens.ink,
                  }}>{label[k]}</ButtonBase>
                )
              })}
            </Stack>
            <AnimatePresence>
              {p && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={spring}>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25 }}>
                    {t('roa.ans')}: <b>{ans === 'ดูไม่ออก' ? t('roa.aiUnsure') : label[ans]}</b>{MEDIA_NOTE[lang][id] ? `. ${MEDIA_NOTE[lang][id]}` : ''}
                  </Typography>
                </motion.div>
              )}
            </AnimatePresence>
          </Box>
        )
      })}
    </Box>
  )
}

// Material the learner needs for an exercise (sample AI answers, a document, an email). The answer key stays folded.
function Material({ items }) {
  const { t } = useT()
  const [open, setOpen] = useState(false)
  const keyRe = /^(เฉลย|Answer key):\s*/
  const key = items.find((x) => keyRe.test(x.text))
  return (
    <Box sx={{ mt: 1, mb: 1, borderRadius: '20px', border: `1px solid ${tokens.line}`, p: { xs: 2.5, md: 3.5 }, overflowWrap: 'anywhere' }}>
      <Typography variant="body2" sx={{ color: tokens.inkSoft, fontWeight: 700 }}>{t('mat.label')}</Typography>
      {items.filter((x) => x !== key).map((x, i) => {
        if (x.head) return <Typography key={i} sx={{ fontWeight: 700, fontSize: '1.1rem', mt: i ? 3 : 1 }}>{x.text.replace(/^(สิ่งที่ใช้ในแบบฝึก|Exercise material):\s*(.)/, (_, _l, c) => c.toUpperCase())}</Typography>
        const m = splitLabel(x.text, 30)
        return <Typography key={i} sx={{ mt: 1.25, fontSize: '1.05rem', lineHeight: 1.65 }}>{m ? <><b>{m[0]}:</b> {m[1]}</> : x.text}</Typography>
      })}
      {key && (
        <>
          <Button variant="text" onClick={() => setOpen(!open)} sx={{ mt: 2, ml: -1.5 }}>{t(open ? 'mat.hide' : 'mat.show')}</Button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={spring}>
                <Typography sx={{ mt: 1, bgcolor: tokens.okBg, color: tokens.ok, borderRadius: '14px', p: 2, lineHeight: 1.65 }}>{key.text.replace(keyRe, '')}</Typography>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </Box>
  )
}

// Prompt Gym. In a test (`model` given) the learner first writes, then sees the model answer beside theirs and
// scores themselves on the task's own 4 checks. MVP: self-scored; the full version will be graded by AI.
function Gym({ withRubric, model, rubric, value, onChange }) {
  const { t } = useT()
  const v = value ?? { text: '', checks: 0, boxes: [], shown: false }
  const test = !!model
  const checks = rubric?.length ? rubric : [1, 2, 3, 4].map((n) => t(`gym.c${n}`))
  const toggle = (i) => {
    const boxes = v.boxes.includes(i) ? v.boxes.filter((b) => b !== i) : [...v.boxes, i]
    onChange({ ...v, boxes, checks: boxes.length })
  }
  const field = { '& .MuiOutlinedInput-root': { borderRadius: '18px', bgcolor: tokens.mist, fontSize: '1.05rem' }, '& fieldset': { borderColor: 'transparent' } }
  return (
    <Box sx={{ mt: 2 }}>
      {!(test && v.shown) && (
        <TextField multiline minRows={4} fullWidth placeholder={t('gym.ph')} value={v.text} onChange={(e) => onChange({ ...v, text: e.target.value })} sx={field} />
      )}
      {test && !v.shown && (
        <Button variant="outlined" disabled={!v.text.trim()} onClick={() => onChange({ ...v, shown: true })} sx={{ mt: 2 }}>{t('gym.compare')}</Button>
      )}
      {test && v.shown && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { sm: 'minmax(0,1fr) minmax(0,1fr)' }, overflowWrap: 'anywhere' }}>
            {[[t('gym.yours'), v.text, tokens.mist], [t('gym.model'), model, tokens.lavender]].map(([label, text, bg]) => (
              <Box key={label} sx={{ bgcolor: bg, borderRadius: '18px', p: 2.5 }}>
                <Typography variant="body2" fontWeight={700} color="text.secondary">{label}</Typography>
                <Typography sx={{ mt: 0.75, fontSize: '1.05rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{text}</Typography>
              </Box>
            ))}
          </Box>
        </motion.div>
      )}
      {withRubric && (!test || v.shown) && (
        <Box sx={{ mt: 2.5 }}>
          <Typography variant="body2" fontWeight={700}>{t(test ? 'gym.self' : 'gym.rubric')}</Typography>
          <Box sx={{ mt: 1 }}>
            {checks.map((label, i) => (
              <FormControlLabel key={i} sx={{ display: 'flex', mr: 0, alignItems: 'flex-start', '& .MuiCheckbox-root': { mt: -0.75 } }} label={label}
                control={<Checkbox checked={v.boxes.includes(i)} onChange={() => toggle(i)} disabled={!v.text.trim()} />} />
            ))}
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 700, color: v.checks >= 3 ? tokens.ok : tokens.inkSoft }}>{t('gym.score', { n: v.checks })}</Typography>
          {test && <Typography variant="body2" sx={{ mt: 1.5, color: tokens.inkSoft }}>{t('gym.mvp')}</Typography>}
        </Box>
      )}
    </Box>
  )
}

function Question({ q, index, value, onChange, reveal, showCritical }) {
  const { t } = useT()
  const choices = useMemo(() => shuffle(q.choices), [q]) // reshuffled on every showing, per the doc's rule 7
  const media = mediaIn(q.q)
  const locked = reveal && value
  return (
    <Box sx={{ py: 4, borderTop: `1px solid ${tokens.line}` }}>
      <Typography variant="body2" sx={{ color: tokens.inkSoft, fontWeight: 600 }}>
        {t('t.q', { n: index + 1 })}{showCritical && q.critical && <Box component="span" sx={{ color: tokens.bad, ml: 1.5 }}>{t('t.crit')}</Box>}
      </Typography>
      <Typography sx={{ fontSize: '1.25rem', fontWeight: 600, mt: 0.75, lineHeight: 1.45 }}>{stripMedia(q.q)}</Typography>
      {media.length > 0 && <Box sx={{ mt: 2, maxWidth: 440 }}>{media.map((m) => <Media key={m} id={m} height={260} />)}</Box>}
      {q.choices.length === 0 ? (
        <Gym withRubric model={q.model} rubric={q.rubric} value={value} onChange={onChange} />
      ) : (
        <Stack spacing={1} sx={{ mt: 2.5 }}>
          {choices.map((c) => {
            const picked = value === c.key
            const state = locked ? (c.key === q.answer ? 'ok' : picked ? 'bad' : null) : picked ? 'picked' : null
            return (
              <ButtonBase key={c.key} onClick={() => !locked && onChange(c.key)} aria-pressed={picked} sx={{
                justifyContent: 'flex-start', textAlign: 'left', gap: 2, px: 2.5, py: 2, borderRadius: '16px', fontSize: '1.05rem', lineHeight: 1.5,
                transition: 'background-color 180ms, color 180ms, transform 120ms', '&:active': { transform: locked ? 'none' : 'scale(0.99)' },
                bgcolor: { ok: tokens.okBg, bad: tokens.badBg, picked: tokens.ink }[state] ?? tokens.mist,
                color: { ok: tokens.ok, bad: tokens.bad, picked: '#fff' }[state] ?? tokens.ink,
                '&:hover': { bgcolor: state ? undefined : tokens.lavender },
              }}>
                <Box sx={{ width: 20, height: 20, borderRadius: 9, flexShrink: 0, border: '2px solid currentColor', opacity: state ? 1 : 0.35, boxShadow: picked ? 'inset 0 0 0 3px currentColor' : 'none', bgcolor: picked ? 'transparent' : undefined }} />
                {c.text}
              </ButtonBase>
            )
          })}
        </Stack>
      )}
      <AnimatePresence>
        {locked && q.choices.length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={spring}>
            <Typography sx={{ mt: 2, color: value === q.answer ? tokens.ok : tokens.inkSoft }}>
              <b>{value === q.answer ? t('l.correct') : `${t('l.answerIs')} "${q.choices.find((c) => c.key === q.answer)?.text}"`}</b>. {q.why}
            </Typography>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  )
}

function NotFoundBlock({ text }) {
  const { t } = useT()
  return (
    <Container maxWidth="lg" sx={{ py: 14 }}>
      <Typography variant="h2" component="h1">{text}</Typography>
      <Button variant="contained" component={RouterLink} to="/learn" sx={{ mt: 4 }}>{t('l.back')}</Button>
    </Container>
  )
}

/* ---------- lesson page ---------- */

export function LessonPage() {
  const { id } = useParams()
  const { t, lang, stepName, lessonTitle, ageName } = useT()
  const [age] = useAge()
  const [, setDone] = useStored('done', {})
  const [, setScores] = useStored('scores', {})
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [answers, setAnswers] = useState({})
  const [gym, setGym] = useState()
  const { canPretest, required } = useProgress()
  const [offered, setOffered] = useStored('preOffer', false)
  const navigate = useNavigate()
  const lesson = DATA.lessons[id]
  if (!lesson) return <NotFoundBlock text={t('l.notFound')} />
  const pretestHere = lesson.unit === 'S' && canPretest

  const { steps, quiz } = lesson.ages[age]
  const answered = quiz.filter((q) => answers[q.n]).length
  const allAnswered = answered === quiz.length
  const correct = quiz.filter((q) => answers[q.n] === q.answer).length
  const ids = Object.keys(DATA.lessons).filter((k) => k[0] === lesson.unit)
  const next = ids[ids.indexOf(id) + 1]
  const s = steps[step]
  const tryMedia = mediaIn(s.lines.join(' ')).filter((m) => MEDIA_ANSWER[m])
  const canGo = (n) => n <= 4 || allAnswered

  const go = (n) => {
    if (!canGo(n)) return
    if (n === 5) {
      setDone((d) => ({ ...d, [`${age}:${id}`]: true }))
      setScores((sc) => ({ ...sc, [`${age}:${id}`]: correct }))
    }
    setDir(n > step ? 1 : -1)
    setStep(n)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  let body
  // Each line of the story is its own short paragraph, so long stories read in steps.
  if (step === 0) body = s.lines.map((line, i) => <Typography key={i} sx={{ fontSize: { xs: '1.35rem', md: '1.6rem' }, lineHeight: 1.55, letterSpacing: '-0.01em', mt: i ? 2.5 : 0 }}>{line}</Typography>)
  else if (step === 2) body = <Examples lines={s.lines} />
  else if (step === 3) body = (
    <>
      <Paragraphs lines={tryMedia.length ? s.lines.map(stripMedia) : s.lines} />
      {s.material && <Material items={s.material} />}
      {tryMedia.length ? <CameraOrAI ids={tryMedia} /> : <Gym withRubric={lesson.unit === 'T' || !!s.model} model={s.model} rubric={s.rubric} value={gym} onChange={setGym} />}
    </>
  )
  else if (step === 4) body = quiz.map((q, i) => <Question key={`${age}-${q.n}`} q={q} index={i} reveal value={answers[q.n]} onChange={(v) => setAnswers({ ...answers, [q.n]: v })} />)
  else if (step === 5) body = (
    <Box sx={{ position: 'relative', overflow: 'hidden', bgcolor: tokens.lavender, borderRadius: '28px', p: { xs: 4, md: 6 } }}>
      <Swoosh sx={{ width: '160%', left: '-30%', bottom: -60 }} />
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }} style={{ position: 'relative' }}>
        <Typography variant="body2" fontWeight={700}>{t('l.finished')}</Typography>
        <Typography sx={{ fontSize: { xs: '1.8rem', md: '2.4rem' }, fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.2, mt: 1.5 }}>{s.lines.join(' ')}</Typography>
        <Typography sx={{ mt: 2, color: tokens.inkSoft }}>{t('l.score', { n: correct })}</Typography>
      </motion.div>
    </Box>
  )
  else body = <Paragraphs lines={s.lines} />

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 6 }, display: 'grid', gap: { xs: 4, md: 6 }, gridTemplateColumns: { md: '320px 1fr' }, alignItems: 'start' }}>
      {/* Sidebar: wayfinding */}
      <Box sx={{ position: { md: 'sticky' }, top: { md: 100 } }}>
        <Button variant="text" component={RouterLink} to="/learn" sx={{ ml: -1.5, color: tokens.inkSoft }}>{t('l.back')}</Button>
        <Typography variant="body2" sx={{ mt: 2, color: tokens.inkSoft, fontWeight: 600 }}>{lesson.id} {t(`unit.${lesson.unit}`)}</Typography>
        <Typography variant="h2" component="h1" sx={{ mt: 1, fontSize: 'clamp(2rem, 3.6vw, 2.75rem)' }}>{lessonTitle(lesson)}</Typography>
        <Typography variant="body2" sx={{ mt: 1, color: tokens.inkSoft }}>
          {ageName(age)}{required(id) && <Box component="span" sx={{ color: tokens.bad, fontWeight: 700, ml: 1.5 }}>{t('pre.required')}</Box>}
        </Typography>
        {pretestHere && <Button variant="outlined" component={RouterLink} to="/pretest" sx={{ mt: 2.5 }}>{t('pre.btn')}</Button>}
        <Box sx={{ mt: 3 }}>
          <Typography variant="body2" fontWeight={700}>{t('l.goal')}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{lesson.goal}</Typography>
          <Typography variant="body2" fontWeight={700} sx={{ mt: 2 }}>{t('l.idea')}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{lesson.idea}</Typography>
        </Box>

        <LayoutGroup id="steps">
          <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0, mt: 4, display: { xs: 'none', md: 'block' } }}>
            {steps.map((st, i) => (
              <Box component="li" key={st.n}>
                <ButtonBase onClick={() => go(i)} disabled={!canGo(i)} aria-current={i === step ? 'step' : undefined} sx={{
                  width: '100%', justifyContent: 'flex-start', position: 'relative', py: 1.25, pl: 2.5, fontSize: '1rem',
                  fontWeight: i === step ? 700 : 500, color: i === step ? tokens.ink : i < step ? tokens.inkSoft : 'rgba(26,22,38,.4)',
                }}>
                  <Box sx={{ position: 'absolute', left: 0, top: 8, bottom: 8, width: 2, bgcolor: tokens.line }} />
                  {i === step && <motion.span layoutId="step-bar" transition={spring} style={{ position: 'absolute', left: 0, top: 8, bottom: 8, width: 2, background: tokens.ink }} />}
                  {stepName(st.label)}
                </ButtonBase>
              </Box>
            ))}
          </Box>
        </LayoutGroup>
      </Box>

      <Dialog open={pretestHere && !offered} onClose={() => setOffered(true)} PaperProps={{ sx: { borderRadius: '28px', p: { xs: 3.5, md: 5 }, maxWidth: 520, position: 'relative', overflow: 'hidden' } }}>
        <Swoosh sx={{ width: '160%', left: '-30%', bottom: -130 }} />
        <Box sx={{ position: 'relative' }}>
          <Typography variant="body2" sx={{ color: tokens.inkSoft, fontWeight: 600 }}>{t('pre.title')}</Typography>
          <Typography variant="h3" component="h2" sx={{ mt: 1 }}>{t('pre.offerH')}</Typography>
          <Typography sx={{ mt: 1.5, color: 'text.secondary' }}>{t('pre.offerB')}</Typography>
          <Stack direction="row" spacing={1.5} sx={{ mt: 4 }} flexWrap="wrap" useFlexGap>
            <Button variant="contained" onClick={() => { setOffered(true); navigate('/pretest') }}>{t('pre.take')}</Button>
            <Button variant="text" onClick={() => setOffered(true)}>{t('pre.later')}</Button>
          </Stack>
        </Box>
      </Dialog>

      {/* Main panel */}
      <Box sx={{ bgcolor: '#fff', borderRadius: { xs: '24px', md: '32px' }, p: { xs: 3, sm: 5, md: 6 }, minHeight: 520 }}>
        <Stack direction="row" spacing={0.75} sx={{ mb: 4 }} aria-hidden>
          {steps.map((st, i) => (
            <ButtonBase key={st.n} onClick={() => go(i)} disabled={!canGo(i)} sx={{ flex: 1, height: 20, display: 'flex', alignItems: 'center' }}>
              <Box sx={{ width: '100%', height: 4, borderRadius: 9, bgcolor: tokens.line, overflow: 'hidden' }}>
                <motion.div initial={false} animate={{ width: i <= step ? '100%' : '0%' }} transition={spring} style={{ height: '100%', background: tokens.ink }} />
              </Box>
            </ButtonBase>
          ))}
        </Stack>

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div key={`${age}-${step}`} custom={dir}
            initial={{ opacity: 0, x: 32 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -32 * dir }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}>
            <Typography variant="body2" sx={{ color: tokens.inkSoft, fontWeight: 600 }}>{t('l.step', { n: step + 1 })}</Typography>
            <Typography variant="h3" component="h2" sx={{ mt: 0.5, mb: 4 }}>{stepName(s.label)}</Typography>
            {body}
          </motion.div>
        </AnimatePresence>

        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 6, pt: 3, borderTop: `1px solid ${tokens.line}`, gap: 2, flexWrap: 'wrap' }}>
          <Button variant="text" disabled={step === 0} onClick={() => go(step - 1)}>{t('l.prev')}</Button>
          {step < 5 ? (
            <Button variant="contained" onClick={() => go(step + 1)} disabled={step === 4 && !allAnswered} sx={{ minWidth: 160 }}>
              {step === 4 && !allAnswered ? t('l.answerAll', { n: answered }) : t('l.next')}
            </Button>
          ) : (
            <Button variant="contained" component={RouterLink} to={next ? `/lesson/${next}` : `/test/${lesson.unit}`}>
              {next ? t('l.nextLesson') : t('l.goTest')}
            </Button>
          )}
        </Stack>
      </Box>
    </Container>
  )
}

/* ---------- unit test ---------- */

// The unit test, or (pretest) the one-time Safety pretest for 13+. Both draw 7 + 3 from the age's pool, pass at 8 of 10,
// and fail outright on any wrong Critical question.
export function PostTestPage({ pretest }) {
  const params = useParams()
  const uid = pretest ? 'S' : params.unit
  const { t, lessonTitle, ageName } = useT()
  const [age] = useAge()
  const { pre, myPre, lessonDone, canPretest } = useProgress()
  const [, setPre] = useStored('pretest', null)
  const [, setTests] = useStored('tests', {})
  const [attempt, setAttempt] = useState(0)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const bank = DATA.posttests[uid]?.[age]
  const seen = uid === 'S' && !pretest ? myPre?.seen ?? [] : [] // after a pretest, the unit test uses questions not seen there
  const questions = useMemo(() => (bank ? drawTest(bank, uid, seen) : []), [bank, attempt]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!bank) return <NotFoundBlock text={t('t.notFound')} />
  if (pretest && !pre && !canPretest) return <Navigate to="/learn" replace />

  const missing = pretest ? [] : Object.values(DATA.lessons).filter((l) => l.unit === uid && !lessonDone(l.id))
  const answered = questions.filter((q) => (isGym(q) ? answers[q.n]?.shown : answers[q.n])).length
  const total = questions.length

  const submit = () => {
    const wrong = questions.filter((q) => !isCorrect(q, answers[q.n]))
    const score = total - wrong.length
    const criticalMiss = wrong.some((q) => q.critical)
    const passed = score >= PASS && !criticalMiss
    const review = [...new Set(wrong.flatMap((q) => q.tags))].filter((tag) => DATA.lessons[tag]).sort()
    const r = { score, total, passed, review, criticalMiss, at: new Date().toISOString() }
    if (pretest) setPre({ age, passed, required: passed ? [] : review, seen: questions.map((q) => q.n), score, total, criticalMiss, at: r.at })
    else setTests((all) => ({ ...all, [`${age}:${uid}`]: [...(all[`${age}:${uid}`] ?? []), r] }))
    setResult(r)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  // a pretest already taken shows its stored result instead of a new attempt
  const shown = result ?? (pretest && pre ? { score: pre.score, total: pre.total ?? 10, passed: pre.passed, review: pre.required, criticalMiss: pre.criticalMiss } : null)
  const retake = () => { setAnswers({}); setResult(null); setAttempt((a) => a + 1) }

  return (
    <Container maxWidth="md" sx={{ pt: { xs: 3, md: 6 } }}>
      <Button variant="text" component={RouterLink} to="/learn" sx={{ ml: -1.5, color: tokens.inkSoft }}>{t('l.back')}</Button>
      <Typography variant="body2" sx={{ mt: 2, color: tokens.inkSoft, fontWeight: 600 }}>{t(`unit.${uid}`)}, {ageName(age)}</Typography>
      <Typography variant="h1" component="h1" sx={{ mt: 1, fontSize: 'clamp(2.4rem, 5.5vw, 4rem)' }}>{t(pretest ? 'pre.title' : 't.title')}</Typography>
      {pretest && <Typography sx={{ mt: 2, color: 'text.secondary', maxWidth: 620 }}>{t('pre.rules')}</Typography>}
      <Typography sx={{ mt: 2, color: 'text.secondary', maxWidth: 620 }}>{t('t.rules')}</Typography>
      <Typography sx={{ mt: 1.5, color: tokens.bad, fontWeight: 600, maxWidth: 620 }}>{t('t.critRule')}</Typography>

      {missing.length > 0 ? (
        <Box sx={{ mt: 6, bgcolor: '#fff', borderRadius: '32px', p: { xs: 4, md: 6 } }}>
          <LockRounded sx={{ fontSize: 36 }} />
          <Typography variant="h3" sx={{ mt: 2 }}>{t('t.locked')}</Typography>
          <Typography sx={{ mt: 1, color: 'text.secondary' }}>{t('t.lockedBody', { n: missing.length })}</Typography>
          <Box sx={{ mt: 3 }}>
            {missing.map((l) => (
              <ButtonBase key={l.id} component={RouterLink} to={`/lesson/${l.id}`} sx={{ width: '100%', justifyContent: 'space-between', py: 2, borderTop: `1px solid ${tokens.line}`, fontSize: '1.1rem', fontWeight: 500, '&:hover': { color: tokens.blue } }}>
                {lessonTitle(l)}
                <Typography component="span" variant="body2" fontWeight={700} color="text.secondary">{l.id}</Typography>
              </ButtonBase>
            ))}
          </Box>
        </Box>
      ) : (
        <AnimatePresence mode="wait">
          {shown ? (
            <motion.div key="result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring}>
              <Box sx={{ mt: 6, position: 'relative', overflow: 'hidden', borderRadius: '32px', p: { xs: 4, md: 6 }, bgcolor: shown.passed ? tokens.ink : tokens.lavender, color: shown.passed ? '#fff' : tokens.ink }}>
                <Swoosh color={shown.passed ? 'rgba(255,255,255,.08)' : tokens.lavenderDeep} sx={{ width: '160%', left: '-30%', bottom: -70 }} />
                <Typography sx={{ position: 'relative', fontWeight: 900, fontSize: 'clamp(4rem, 12vw, 7rem)', lineHeight: 0.9, letterSpacing: '-0.05em' }}>{shown.score}/{shown.total ?? 10}</Typography>
                <Typography variant="h3" sx={{ position: 'relative', mt: 2 }}>{pretest ? t(shown.passed ? 'pre.pass' : 'pre.fail') : shown.passed ? t('t.pass') : t('t.fail')}</Typography>
                {!shown.passed && shown.criticalMiss && <Typography sx={{ position: 'relative', mt: 1 }}>{t('t.critical')}</Typography>}
              </Box>
              {shown.review.length > 0 && (
                <Box sx={{ mt: 4 }}>
                  <Typography variant="h4">{t(pretest ? 'pre.required' : 't.review')}</Typography>
                  <Box sx={{ mt: 1.5 }}>
                    {shown.review.filter((tag) => DATA.lessons[tag]).map((tag) => (
                      <ButtonBase key={tag} component={RouterLink} to={`/lesson/${tag}`} sx={{ width: '100%', justifyContent: 'space-between', py: 2, borderTop: `1px solid ${tokens.line}`, fontSize: '1.1rem', fontWeight: 500, '&:hover': { color: tokens.blue } }}>
                        {lessonTitle(DATA.lessons[tag])}
                        <Typography component="span" variant="body2" fontWeight={700} color="text.secondary">{tag}</Typography>
                      </ButtonBase>
                    ))}
                  </Box>
                </Box>
              )}
              <Stack direction="row" spacing={1.5} sx={{ mt: 4 }} flexWrap="wrap" useFlexGap>
                {!shown.passed && !pretest && <Button variant="contained" onClick={retake}>{t('t.retake')}</Button>}
                <Button variant="outlined" component={RouterLink} to="/learn">{t('t.toLessons')}</Button>
              </Stack>
            </motion.div>
          ) : (
            <motion.div key={`q${attempt}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Box sx={{ position: 'sticky', top: 76, zIndex: 5, py: 2, mt: 4, bgcolor: 'rgba(244,244,244,.85)', backdropFilter: 'blur(16px)' }}>
                <Box sx={{ height: 4, borderRadius: 9, bgcolor: tokens.line, overflow: 'hidden' }}>
                  <motion.div animate={{ width: `${(answered / total) * 100}%` }} transition={spring} style={{ height: '100%', background: tokens.ink }} />
                </Box>
                <Typography variant="body2" sx={{ mt: 1, fontWeight: 600 }}>{t('t.total', { n: answered, total })}</Typography>
              </Box>
              <Box sx={{ bgcolor: '#fff', borderRadius: '32px', px: { xs: 3, md: 6 }, pb: 2, mt: 2 }}>
                {questions.map((q, i) => (
                  <Question key={`${attempt}-${q.n}`} q={q} index={i} reveal={false} showCritical value={answers[q.n]} onChange={(v) => setAnswers({ ...answers, [q.n]: v })} />
                ))}
              </Box>
              <Button variant="contained" size="large" sx={{ mt: 4, minHeight: 56, px: 5 }} disabled={answered < total} onClick={submit}>{t('t.submit')}</Button>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </Container>
  )
}
