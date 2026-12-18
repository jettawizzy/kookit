// "Who's learning?" (first visit, or an age change from the header) and "Your path", from the team's flowchart.
import { useState } from 'react'
import { Navigate, Link as RouterLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Box, Button, ButtonBase, Container, Stack, Typography } from '@mui/material'
import LockRounded from '@mui/icons-material/LockOutlined'
import CheckRounded from '@mui/icons-material/CheckRounded'
import { AGES } from './content'
import { ease, spring, tokens } from './theme'
import { Segmented, Swoosh, useAge, useStored } from './ui'
import { useT } from './i18n'
import { useProgress } from './progress'

// Lessons, tests and the path open only after the learner has said who they are.
export function RequireWho({ children }) {
  const [who] = useStored('who', false)
  const { pathname } = useLocation()
  return who ? children : <Navigate to={`/who?next=${encodeURIComponent(pathname)}`} replace />
}

const Soon = ({ sx }) => {
  const { t } = useT()
  return (
    <Typography component="span" variant="body2" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, fontWeight: 700, color: tokens.inkSoft, ...sx }}>
      <LockRounded sx={{ fontSize: 16 }} />{t('path.soon')}
    </Typography>
  )
}

/* ---------- who's learning ---------- */

export function WhoPage() {
  const { t, lang, setLang, ageName } = useT()
  const [age, setAge] = useAge()
  const [who, setWho] = useStored('who', false)
  const [over13, setOver13] = useStored('over13', null)
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [pick, setPick] = useState(who ? age : null) // returning from the header starts on the current age
  const [teen13, setTeen13] = useState(over13)
  const upper = lang === 'en' ? { textTransform: 'uppercase' } : {}
  const next = params.get('next')
  const ready = pick && pick !== 'grand' && (pick !== 'วัยรุ่น' || teen13 !== null)

  const go = () => {
    setAge(pick)
    if (pick === 'วัยรุ่น') setOver13(teen13)
    setWho(true)
    navigate(next && next.startsWith('/') && next !== '/who' ? next : '/path', { replace: true })
  }

  const rows = [...AGES.map((a) => ({ key: a.key, label: ageName(a.key), d: t(`age.${a.key}.d`) })), { key: 'grand', label: t('who.grand'), soon: true }]
  return (
    <Container maxWidth="md" sx={{ pt: { xs: 4, md: 7 } }}>
      <Typography variant="h1" component="h1" sx={{ ...upper, fontSize: 'clamp(2.6rem, 6vw, 5rem)' }}>{t('who.h')}</Typography>
      <Typography sx={{ mt: 2.5, maxWidth: 620, color: 'text.secondary' }}>{t('who.sub')}</Typography>

      <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 4 }}>
        <Typography variant="body2" fontWeight={700}>{t('who.lang')}</Typography>
        <Segmented id="who-lang" size="sm" value={lang} onChange={setLang} options={[{ value: 'th', label: 'ไทย' }, { value: 'en', label: 'EN' }]} />
      </Stack>

      <Box role="radiogroup" aria-label={t('age.label')} sx={{ mt: 5 }}>
        {rows.map((a) => {
          const on = a.key === pick
          return (
            <Box key={a.key} sx={{ borderTop: `1px solid ${tokens.line}`, position: 'relative' }}>
              <ButtonBase role="radio" aria-checked={on} onClick={() => setPick(a.key)} sx={{ display: 'flex', width: '100%', textAlign: 'left', py: 2.5, gap: 2, justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography sx={{ fontSize: '1.6rem', fontWeight: on ? 700 : 500, letterSpacing: '-0.02em', color: on ? tokens.ink : tokens.inkSoft, transition: 'color 200ms', ...upper }}>{a.label}</Typography>
                  {a.d && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{a.d}</Typography>}
                </Box>
                {a.soon && <Soon sx={{ flexShrink: 0 }} />}
              </ButtonBase>
              {on && <motion.span layoutId="who-bar" transition={spring} style={{ position: 'absolute', top: -1, left: 0, right: 0, height: 2, background: tokens.ink }} />}
              <AnimatePresence initial={false}>
                {on && a.key === 'วัยรุ่น' && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={spring} style={{ overflow: 'hidden' }}>
                    <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap sx={{ pb: 3 }}>
                      <Typography fontWeight={600}>{t('who.13')}</Typography>
                      <Segmented id="who-13" size="sm" value={teen13 === null ? undefined : String(teen13)} onChange={(v) => setTeen13(v === 'true')}
                        options={[{ value: 'true', label: t('who.yes') }, { value: 'false', label: t('who.no') }]} />
                    </Stack>
                  </motion.div>
                )}
                {on && a.key === 'grand' && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={spring} style={{ overflow: 'hidden' }}>
                    <Box sx={{ mb: 3, bgcolor: tokens.sage, borderRadius: '24px', p: { xs: 3, md: 4 } }}>
                      <Typography variant="h4" component="p">{t('who.grandH')}</Typography>
                      <Typography sx={{ mt: 1, color: 'text.secondary' }}>{t('who.grandB')}</Typography>
                      <Button variant="contained" onClick={() => setPick(null)} sx={{ mt: 2.5 }}>{t('who.again')}</Button>
                    </Box>
                  </motion.div>
                )}
              </AnimatePresence>
            </Box>
          )
        })}
      </Box>

      <Button variant="contained" size="large" disabled={!ready} onClick={go} sx={{ mt: 4, minHeight: 56, px: 5 }}>{t('who.go')}</Button>
    </Container>
  )
}

/* ---------- your path ---------- */

function UnitBox({ u, bg }) {
  const { t } = useT()
  const { lessonDone, unitPassed, unitLessons } = useProgress()
  const lessons = unitLessons(u)
  const left = lessons.filter((l) => !lessonDone(l.id))
  const passed = unitPassed(u)
  return (
    <Box component={RouterLink} to={left.length ? `/lesson/${left[0].id}` : `/test/${u}`} sx={{
      borderRadius: '16px', p: 1.75, minHeight: 104, bgcolor: bg, color: tokens.ink, textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 1.25,
      transition: 'transform 300ms cubic-bezier(.22,1,.36,1)', '&:hover': { transform: 'translateY(-3px)' }, '&:hover .unit-btn': { bgcolor: '#000' },
    }}>
      <Typography sx={{ fontWeight: 700, lineHeight: 1.3 }}>{t(`unit.${u}`)}</Typography>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 'auto' }}>
        <Box className="unit-btn" sx={{ bgcolor: tokens.ink, color: '#fff', borderRadius: 999, px: 1.75, py: 0.6, fontSize: '0.8rem', fontWeight: 600, transition: 'background-color 160ms' }}>{t('path.open')}</Box>
        <Typography variant="body2" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {passed ? <><CheckRounded fontSize="small" />{t('path.done')}</> : `${lessons.length - left.length}/${lessons.length}`}
        </Typography>
      </Stack>
    </Box>
  )
}

export function PathPage() {
  const { t, lang } = useT()
  const upper = lang === 'en' ? { textTransform: 'uppercase' } : {}
  const card = (on) => ({
    mt: 2, flex: 1, borderRadius: '24px', p: 2.75, bgcolor: on ? tokens.lavender : '#fff', display: 'flex', flexDirection: 'column',
    transition: 'transform 300ms cubic-bezier(.22,1,.36,1)', '&:hover': { transform: 'translateY(-4px)' },
  })
  const steps = [
    { n: 1, on: true, body: (
      <>
        <Box component="span" sx={{ alignSelf: 'flex-start', bgcolor: '#fff', borderRadius: 999, px: 1.4, py: 0.5, fontSize: '0.75rem', fontWeight: 700, mb: 1.25 }}>{t('path.here')}</Box>
        <Typography variant="h4" component="h3">{t('path.s1')}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>{t('path.s1d')}</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mt: 2 }}>
          <UnitBox u="T" bg={tokens.sky} />
          <UnitBox u="S" bg={tokens.blush} />
          {['path.u3', 'path.u4'].map((k) => (
            <Box key={k} sx={{ borderRadius: '16px', p: 1.75, minHeight: 104, bgcolor: 'rgba(255,255,255,.65)', color: tokens.inkSoft, display: 'flex', flexDirection: 'column' }}>
              <Typography sx={{ fontWeight: 700, lineHeight: 1.3 }}>{t(k)}</Typography>
              <Soon sx={{ mt: 'auto', fontSize: '0.75rem' }} />
            </Box>
          ))}
        </Box>
      </>
    ) },
    ...[2, 3, 4, 5].map((n) => ({ n, body: (
      <>
        <Typography variant="h4" component="h3">{t(`path.s${n}`)}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>{t(`path.s${n}d`)}</Typography>
        {n === 4 && (
          <Stack direction="row" flexWrap="wrap" useFlexGap spacing={0.75} sx={{ mt: 1.75 }}>
            {t('path.tracks').split('|').map((c) => (
              <Box key={c} component="span" sx={{ fontSize: '0.75rem', fontWeight: 600, bgcolor: tokens.mist, color: tokens.inkSoft, borderRadius: 999, px: 1.25, py: 0.6 }}>{c}</Box>
            ))}
          </Stack>
        )}
        <Soon sx={{ mt: 'auto', pt: 2.25 }} />
      </>
    ) })),
  ]
  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 4, md: 7 } }}>
      <Box sx={{ borderTop: `2px solid ${tokens.ink}`, pt: 3, display: 'grid', gap: 3, gridTemplateColumns: { md: '1fr 1fr' }, alignItems: 'start' }}>
        <Typography variant="h1" component="h1" sx={{ ...upper, fontSize: 'clamp(2.6rem, 6vw, 5rem)' }}>{t('path.h')}</Typography>
        <Typography sx={{ color: 'text.secondary', maxWidth: 480 }}>{t('path.sub')}</Typography>
      </Box>

      {/* Horizontal on desktop (a rail behind the step numbers), stacked on phones. */}
      <Box sx={{ mt: { xs: 5, md: 7 }, position: 'relative', display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '2.1fr 1fr 1fr 1.45fr 1fr' } }}>
        <Box aria-hidden sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <Box sx={{ position: 'absolute', left: 22, right: 22, top: 21, height: 2, bgcolor: tokens.line }} />
          <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease, delay: 0.2 }}
            style={{ position: 'absolute', left: 22, width: 'calc(29% - 22px)', top: 21, height: 2, background: tokens.ink, transformOrigin: 'left' }} />
        </Box>
        {steps.map((s, i) => (
          <motion.div key={s.n} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease, delay: 0.06 * i }}
            style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{
              width: 44, height: 44, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.1rem', position: 'relative', zIndex: 1,
              bgcolor: s.on ? tokens.ink : '#fff', color: s.on ? '#fff' : tokens.inkSoft, border: `2px solid ${s.on ? tokens.ink : tokens.line}`,
            }}>{s.n}</Box>
            <Box sx={card(s.on)}>{s.body}</Box>
          </motion.div>
        ))}
      </Box>

      <Box sx={{ mt: 2, bgcolor: tokens.sage, borderRadius: '24px', px: 3, py: 2.5, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Typography><b style={{ fontSize: '1.1rem' }}>{t('path.grand')}</b> <Box component="span" sx={{ color: tokens.inkSoft, ml: 1 }}>{t('path.grandD')}</Box></Typography>
        <Soon />
      </Box>
    </Container>
  )
}

// One line on the lessons page that points back to the path.
export function PathBar() {
  const { t } = useT()
  return (
    <Box sx={{ mt: 3, bgcolor: tokens.lavender, borderRadius: { xs: '20px', sm: 999 }, pl: 2.75, pr: 1.25, py: 1.25, display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'space-between', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
      <Swoosh sx={{ width: '60%', right: '-10%', bottom: -60, opacity: 0.6 }} />
      <Typography sx={{ position: 'relative' }}><Box component="span" sx={{ color: tokens.inkSoft }}>{t('path.bar')}</Box> <b>{t('path.barStep')}</b></Typography>
      <Button variant="contained" component={RouterLink} to="/path" sx={{ position: 'relative' }}>{t('path.see')} →</Button>
    </Box>
  )
}
