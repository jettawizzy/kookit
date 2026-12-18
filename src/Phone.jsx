import { useId, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { Box, ButtonBase } from '@mui/material'
import { tokens, spring } from './theme'
import { DATA, MEDIA_ANSWER, MEDIA_NOTE, assetSrc, useAge, useStored } from './ui'
import { useT } from './i18n'

/* iPhone 15-style frame. Everything inside the screen is sized in em,
   so `w` scales the whole device and its UI together (13px text at w=300). */
export function Phone({ w = 300, children, sx, label }) {
  const r = w * 0.165
  const rim = w * 0.012
  const bezel = w * 0.032
  const btn = (side, top, h) => (
    <Box aria-hidden sx={{ position: 'absolute', [side]: -w * 0.008, top: `${top}%`, width: w * 0.012, height: `${h}%`, borderRadius: 2, background: 'linear-gradient(90deg,#8d8c94,#c9c8ce)' }} />
  )
  return (
    <Box role="img" aria-label={label} sx={{
      position: 'relative', width: w, aspectRatio: '9 / 19.5', borderRadius: `${r}px`, p: `${rim}px`, flexShrink: 0,
      background: 'linear-gradient(150deg,#e4e3e8 0%,#9d9ca4 35%,#d2d1d6 55%,#7e7d85 100%)',
      boxShadow: '0 50px 90px -40px rgba(26,22,38,.55), 0 18px 36px -18px rgba(26,22,38,.35)', ...sx,
    }}>
      {btn('left', 19, 4)}{btn('left', 27, 8)}{btn('left', 37, 8)}{btn('right', 30, 12)}
      <Box sx={{ width: '100%', height: '100%', borderRadius: `${r - rim}px`, bgcolor: '#09090c', p: `${bezel}px` }}>
        <Box sx={{
          position: 'relative', width: '100%', height: '100%', borderRadius: `${r - rim - bezel}px`, overflow: 'hidden', bgcolor: '#fff',
          fontSize: `${(w / 300) * 13}px`, lineHeight: 1.4, color: tokens.ink, fontFamily: '"Satoshi","Anuphan",sans-serif',
        }}>
          {children}
          <StatusBar />
          <Box aria-hidden sx={{ position: 'absolute', top: '0.85em', left: '50%', transform: 'translateX(-50%)', width: '7.6em', height: '2.2em', borderRadius: 999, bgcolor: '#000', zIndex: 5 }} />
          <Box aria-hidden sx={{ position: 'absolute', bottom: '0.55em', left: '50%', transform: 'translateX(-50%)', width: '35%', height: '0.36em', borderRadius: 999, bgcolor: tokens.ink, zIndex: 5 }} />
        </Box>
      </Box>
    </Box>
  )
}

function StatusBar() {
  return (
    <Box aria-hidden sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3.6em', display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: '2.2em', fontWeight: 700, fontSize: '1.02em', zIndex: 4, pointerEvents: 'none' }}>
      <span>9:41</span>
      <Box component="svg" viewBox="0 0 68 14" sx={{ width: '4.4em', height: '1em' }} fill={tokens.ink}>
        <rect x="0" y="9" width="3" height="5" rx="1" /><rect x="5" y="6" width="3" height="8" rx="1" /><rect x="10" y="3" width="3" height="11" rx="1" /><rect x="15" y="0" width="3" height="14" rx="1" />
        <path d="M30 4.5a10 10 0 0 1 13 0l-1.6 1.7a7.6 7.6 0 0 0-9.8 0zM32.6 7.3a6 6 0 0 1 7.8 0l-1.6 1.7a3.6 3.6 0 0 0-4.6 0zM36.5 12.5l-1.9-2a2.7 2.7 0 0 1 3.8 0z" />
        <rect x="47" y="1.5" width="18" height="11" rx="3" fill="none" stroke={tokens.ink} strokeOpacity=".45" /><rect x="49" y="3.5" width="12" height="7" rx="1.5" /><rect x="66" y="5" width="1.6" height="4" rx=".8" fillOpacity=".45" />
      </Box>
    </Box>
  )
}

const Pill = ({ children, onClick, dark, sx }) => (
  <ButtonBase onClick={onClick} sx={{
    borderRadius: 999, px: '1.1em', height: '2.4em', fontSize: '0.85em', fontWeight: 600, border: `1px solid ${tokens.ink}`,
    bgcolor: dark ? tokens.ink : 'transparent', color: dark ? '#fff' : tokens.ink, transition: 'transform 120ms', '&:active': { transform: 'scale(0.95)' }, ...sx,
  }}>{children}</ButtonBase>
)

function TabBar({ active = 0 }) {
  const { t } = useT()
  const items = [t('phone.home'), t('phone.learn'), t('phone.test'), t('phone.me')]
  return (
    <Box sx={{
      position: 'absolute', left: 0, right: 0, bottom: 0, height: '5.6em', pt: '0.9em', display: 'flex', justifyContent: 'space-around', zIndex: 3,
      bgcolor: 'rgba(255,255,255,.78)', backdropFilter: 'blur(18px) saturate(180%)', borderTop: '1px solid rgba(26,22,38,.06)',
    }}>
      {items.map((label, i) => (
        <Box key={label} sx={{ fontSize: '0.88em', fontWeight: i === active ? 700 : 500, color: i === active ? tokens.ink : tokens.inkSoft, textAlign: 'center' }}>
          {label}
          <Box sx={{ width: 4, height: 4, borderRadius: 9, mx: 'auto', mt: '0.3em', bgcolor: i === active ? tokens.ink : 'transparent' }} />
        </Box>
      ))}
    </Box>
  )
}

function Scribble({ color = '#8FB8DE' }) {
  return (
    <Box component="svg" viewBox="0 0 300 120" aria-hidden sx={{ position: 'absolute', right: '-1em', top: '2.4em', width: '70%' }} fill="none">
      <path d="M10 60 C 60 20, 110 90, 150 50 C 175 25, 200 30, 195 60 C 190 95, 230 95, 250 60 C 262 38, 300 40, 310 70" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Box>
  )
}

/* Home screen: tabs filter the list, lesson rows open the lesson page. */
export function HomeScreen({ onOpen }) {
  const { t, lessonTitle } = useT()
  const [age] = useAge()
  const [done] = useStored('done', {})
  const [tab, setTab] = useState(0)
  // Each phone gets its own group: the home page shows this screen twice, and a shared dot name across
  // both phones stalled the page fade-out, so links clicked after scrolling the home page went nowhere.
  const group = useId()
  const all = Object.values(DATA.lessons)
  const finished = all.filter((l) => done[`${age}:${l.id}`])
  const current = all.find((l) => !done[`${age}:${l.id}`]) ?? all[0]
  const tabs = [t('phone.tab1'), t('phone.tab2'), t('phone.tab3')]
  const steps = DATA.lessons[current.id].ages[age].steps

  return (
    <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ position: 'relative', bgcolor: tokens.sky, pt: '4.2em', px: '1.3em', overflow: 'hidden', flexShrink: 0 }}>
        <Scribble />
        <Box sx={{ fontSize: '2em', fontWeight: 500, letterSpacing: '-0.02em', position: 'relative' }}>{t('phone.title')}</Box>
        <LayoutGroup id={group}>
          <Box sx={{ display: 'flex', gap: '1.5em', mt: '0.9em', position: 'relative' }}>
            {tabs.map((label, i) => (
              <ButtonBase key={label} onClick={() => setTab(i)} sx={{ fontSize: '0.82em', fontWeight: i === tab ? 700 : 500, color: i === tab ? tokens.ink : tokens.inkSoft, pb: '1em', position: 'relative' }}>
                {label}
                {i === tab && <motion.span layoutId="dot" transition={spring} style={{ position: 'absolute', bottom: '0.45em', left: '50%', width: 4, height: 4, marginLeft: -2, borderRadius: 9, background: tokens.ink }} />}
              </ButtonBase>
            ))}
          </Box>
        </LayoutGroup>
      </Box>

      <Box sx={{ flex: 1, overflow: 'hidden', px: '0.9em', pt: '0.9em', position: 'relative' }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.22 }}>
            {tab === 0 && (
              <>
                <Box sx={{ border: `1px solid ${tokens.line}`, borderRadius: '0.9em', p: '1em', mb: '0.8em' }}>
                  <Box sx={{ fontSize: '0.78em', color: tokens.inkSoft }}>{t('phone.tipLabel')}</Box>
                  <Box sx={{ fontWeight: 600, mt: '0.3em', fontSize: '0.95em' }}>{t('phone.tip')}</Box>
                </Box>
                <Box sx={{ bgcolor: tokens.sage, borderRadius: '1em', p: '1.1em' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '0.5em' }}>
                    <Box sx={{ fontSize: '1.5em', fontWeight: 500, lineHeight: 1.15, letterSpacing: '-0.01em' }}>{lessonTitle(current)}</Box>
                    <Box sx={{ fontSize: '0.75em', fontWeight: 700, bgcolor: '#fff', borderRadius: 999, px: '0.7em', py: '0.25em' }}>{current.id}</Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: '0.3em', mt: '0.9em' }}>
                    {steps.map((s, i) => <Box key={s.n} sx={{ flex: 1, height: '0.35em', borderRadius: 9, bgcolor: i < 1 ? tokens.ink : 'rgba(26,22,38,.15)' }} />)}
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: '1em' }}>
                    <Box sx={{ fontSize: '0.82em', color: tokens.inkSoft }}>{t('l.step', { n: 1 })}</Box>
                    <Pill onClick={() => onOpen?.(current.id)}>{t('phone.open')}</Pill>
                  </Box>
                </Box>
                <Box sx={{ fontWeight: 700, fontSize: '0.95em', mt: '1.1em', mb: '0.6em', px: '0.2em' }}>{t('phone.next')}</Box>
                <Box sx={{ display: 'flex', gap: '0.8em', px: '0.2em' }}>
                  <Box aria-hidden sx={{ width: '6.5em', height: '5em', borderRadius: '0.6em', bgcolor: tokens.blush, flexShrink: 0 }} />
                  <Box>
                    <Box sx={{ fontWeight: 600, fontSize: '0.92em' }}>{lessonTitle(DATA.lessons.S4)}</Box>
                    <Box sx={{ fontSize: '0.78em', color: tokens.inkSoft, mt: '0.2em' }}>S4</Box>
                  </Box>
                </Box>
              </>
            )}
            {tab > 0 && (
              <Box>
                {(tab === 1 ? all : finished).map((l) => (
                  <ButtonBase key={l.id} onClick={() => onOpen?.(l.id)} sx={{ width: '100%', justifyContent: 'space-between', py: '0.75em', px: '0.3em', borderBottom: `1px solid ${tokens.line}`, textAlign: 'left' }}>
                    <Box sx={{ fontSize: '0.92em', fontWeight: 500 }}>{lessonTitle(l)}</Box>
                    <Box sx={{ fontSize: '0.75em', color: tokens.inkSoft, fontWeight: 600 }}>{l.id}</Box>
                  </ButtonBase>
                ))}
                {tab === 2 && !finished.length && <Box sx={{ fontSize: '0.9em', color: tokens.inkSoft, p: '0.6em' }}>{t('phone.empty')}</Box>}
              </Box>
            )}
          </motion.div>
        </AnimatePresence>
      </Box>
      <TabBar active={1} />
    </Box>
  )
}

/* "Camera or AI?" practice screen. */
export function QuizScreen({ id = 'IMG-02' }) {
  const { t, lang } = useT()
  const [pick, setPick] = useState(null)
  const ans = MEDIA_ANSWER[id]
  const opts = [['จริง', t('roa.cam')], ['AI', t('roa.ai')], ['ดูไม่ออก', t('roa.unsure')]]
  return (
    <Box sx={{ position: 'absolute', inset: 0 }}>
      <Box component="img" src={assetSrc(id)} alt="" sx={{ width: '100%', height: '48%', objectFit: 'cover', display: 'block' }} />
      <Box sx={{ position: 'absolute', top: '4em', left: '1em', width: '2.4em', height: '2.4em', borderRadius: 999, bgcolor: 'rgba(255,255,255,.85)', backdropFilter: 'blur(10px)', display: 'grid', placeItems: 'center' }}>
        <Box component="svg" viewBox="0 0 24 24" sx={{ width: '1.1em' }}><path d="M15 5l-7 7 7 7" stroke={tokens.ink} strokeWidth="2" fill="none" strokeLinecap="round" /></Box>
      </Box>
      <Box sx={{ p: '1.2em' }}>
        <Box sx={{ fontSize: '0.8em', color: tokens.inkSoft }}>S4 {DATA.lessons.S4[lang === 'en' ? 'en' : 'title']}</Box>
        <Box sx={{ fontSize: '1.3em', fontWeight: 600, mt: '0.3em', lineHeight: 1.25 }}>{t('phone.quizQ')}</Box>
        <Box sx={{ display: 'grid', gap: '0.55em', mt: '1em' }}>
          {opts.map(([k, label]) => {
            const chosen = pick === k
            const state = pick && (k === ans ? 'ok' : chosen ? 'bad' : null)
            return (
              <ButtonBase key={k} onClick={() => setPick(k)} sx={{
                justifyContent: 'space-between', px: '1em', height: '2.9em', borderRadius: '0.8em', fontSize: '0.95em', fontWeight: 600,
                bgcolor: state === 'ok' ? tokens.okBg : state === 'bad' ? tokens.badBg : tokens.mist,
                color: state === 'ok' ? tokens.ok : state === 'bad' ? tokens.bad : tokens.ink, transition: 'background-color 200ms, transform 120ms', '&:active': { transform: 'scale(0.98)' },
              }}>
                {label}
                <Box sx={{ width: '1.1em', height: '1.1em', borderRadius: 9, border: `2px solid currentColor`, opacity: chosen || state === 'ok' ? 1 : 0.3, bgcolor: chosen ? 'currentColor' : 'transparent' }} />
              </ButtonBase>
            )
          })}
        </Box>
        <AnimatePresence>
          {pick && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
              <Box sx={{ fontSize: '0.85em', color: tokens.inkSoft, mt: '0.9em' }}>{MEDIA_NOTE[lang][id]}</Box>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
    </Box>
  )
}

/* Lesson screen used in the age comparison: shows the opening story for the chosen age. */
export function StoryScreen({ id = 'T1', age }) {
  const { t, lessonTitle, ageName } = useT()
  const lesson = DATA.lessons[id]
  const a = lesson.ages[age]
  const q = a.quiz[0]
  return (
    <Box sx={{ position: 'absolute', inset: 0 }}>
      <Box sx={{ position: 'relative', bgcolor: tokens.lavender, pt: '4.2em', px: '1.3em', pb: '1.2em', overflow: 'hidden' }}>
        <Scribble color="#A9A6DE" />
        <Box sx={{ fontSize: '0.8em', color: tokens.inkSoft, position: 'relative' }}>{ageName(age)}</Box>
        <Box sx={{ fontSize: '1.9em', fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.1, position: 'relative', mt: '0.2em' }}>{lessonTitle(lesson)}</Box>
      </Box>
      <AnimatePresence mode="wait">
        <motion.div key={age} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
          <Box sx={{ p: '1.2em' }}>
            <Box sx={{ fontSize: '0.78em', fontWeight: 700, color: tokens.inkSoft }}>{t('phone.story')}</Box>
            <Box sx={{ fontSize: '0.98em', mt: '0.4em', display: '-webkit-box', WebkitLineClamp: 6, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{a.steps[0].lines.join(' ')}</Box>
            <Box sx={{ mt: '1.1em', bgcolor: tokens.mist, borderRadius: '0.9em', p: '1em' }}>
              <Box sx={{ fontWeight: 600, fontSize: '0.92em' }}>{q.q}</Box>
              {q.choices.slice(0, 2).map((c) => (
                <Box key={c.key} sx={{ mt: '0.5em', fontSize: '0.82em', bgcolor: '#fff', borderRadius: '0.6em', px: '0.8em', py: '0.55em', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{c.text}</Box>
              ))}
            </Box>
          </Box>
        </motion.div>
      </AnimatePresence>
      <TabBar active={1} />
    </Box>
  )
}

/* Unit test overview, shown behind the others in the fan. */
export function TestScreen() {
  const { t } = useT()
  const [age] = useAge()
  const [done] = useStored('done', {})
  const rows = [['T', tokens.sky], ['S', tokens.blush]]
  return (
    <Box sx={{ position: 'absolute', inset: 0, bgcolor: '#fff' }}>
      <Box sx={{ bgcolor: tokens.sage, pt: '4.2em', px: '1.3em', pb: '1.3em' }}>
        <Box sx={{ fontSize: '1.7em', fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.15 }}>{t('t.title')}</Box>
      </Box>
      <Box sx={{ p: '1em', display: 'grid', gap: '0.6em' }}>
        {rows.map(([u, bg]) => {
          const n = Object.keys(DATA.lessons).filter((id) => id[0] === u && done[`${age}:${id}`]).length
          return (
            <Box key={u} sx={{ bgcolor: bg, borderRadius: '0.9em', p: '1em' }}>
              <Box sx={{ fontWeight: 600 }}>{t(`unit.${u}`)}</Box>
              <Box sx={{ display: 'flex', gap: '0.3em', mt: '0.7em' }}>
                {[0, 1, 2, 3, 4].map((i) => <Box key={i} sx={{ flex: 1, height: '0.35em', borderRadius: 9, bgcolor: i < n ? tokens.ink : 'rgba(26,22,38,.15)' }} />)}
              </Box>
              <Box sx={{ fontSize: '0.8em', color: tokens.inkSoft, mt: '0.5em' }}>{n} / 5</Box>
            </Box>
          )
        })}
        <Pill dark sx={{ mt: '0.6em', height: '3em', fontSize: '0.95em' }}>{t('tile.testOpen')}</Pill>
      </Box>
      <TabBar active={2} />
    </Box>
  )
}
