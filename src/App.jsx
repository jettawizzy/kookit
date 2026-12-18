import { useEffect, useRef, useState } from 'react'
import { Link as RouterLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useMotionValueEvent, useTransform } from 'motion/react'
import { Box, Button, ButtonBase, Container, Drawer, IconButton, Stack, Typography } from '@mui/material'
import MenuRounded from '@mui/icons-material/MenuRounded'
import CloseRounded from '@mui/icons-material/CloseRounded'
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded'
import LockRounded from '@mui/icons-material/LockOutlined'
import CheckRounded from '@mui/icons-material/CheckRounded'
import ChevronLeftRounded from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded'
import { AGES } from './content'
import { TILE_BG, ease, spring, tokens } from './theme'
import { CountUp, DATA, Drift, RevealLine, Segmented, Swoosh, assetSrc, useAge, useStored } from './ui'
import { useT } from './i18n'
import { HomeScreen, Phone, QuizScreen, StoryScreen, TestScreen } from './Phone'
import { LessonPage, PostTestPage } from './Lesson'
import { PathBar, PathPage, RequireWho, WhoPage } from './Path'
import { useProgress } from './progress'

export default function App() {
  const loc = useLocation()
  return (
    <>
      <Header />
      <AnimatePresence mode="wait" onExitComplete={() => !loc.hash && window.scrollTo(0, 0)}>
        <motion.main key={loc.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }}>
          <Routes location={loc}>
            <Route path="/" element={<Home />} />
            <Route path="/learn" element={<RequireWho><Learn /></RequireWho>} />
            <Route path="/who" element={<WhoPage />} />
            <Route path="/path" element={<RequireWho><PathPage /></RequireWho>} />
            <Route path="/lesson/:id" element={<RequireWho><LessonPage /></RequireWho>} />
            <Route path="/test/:unit" element={<RequireWho><PostTestPage /></RequireWho>} />
            <Route path="/pretest" element={<RequireWho><PostTestPage pretest /></RequireWho>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
      <Footer />
    </>
  )
}

/* ---------- chrome ---------- */

export function Logo({ size = 36, withText = true, light }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.25} component={RouterLink} to="/" aria-label="KooKit" sx={{ textDecoration: 'none', color: light ? '#fff' : tokens.ink }}>
      <Box sx={{ width: size, height: size, borderRadius: `${size * 0.26}px`, overflow: 'hidden', flexShrink: 0 }}>
        <Box component="img" src={`${import.meta.env.BASE_URL}logo.png`} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.6)' }} />
      </Box>
      {withText && <Typography sx={{ fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>KooKit</Typography>}
    </Stack>
  )
}

// Changing age from the header brings back "Who's learning?", then returns to the same page.
function AgeMenu() {
  const { ageName, t } = useT()
  const [age] = useAge()
  const { pathname } = useLocation()
  const to = pathname === '/who' ? '/who' : `/who?next=${encodeURIComponent(pathname)}`
  return (
    <Button variant="text" component={RouterLink} to={to} endIcon={<ExpandMoreRounded />} aria-label={t('age.label')} sx={{ minHeight: 44 }}>
      {ageName(age)}
    </Button>
  )
}

function LangSwitch({ dark }) {
  const { lang, setLang } = useT()
  return <Segmented id={dark ? 'lang-dark' : 'lang'} dark={dark} size="sm" value={lang} onChange={setLang} options={[{ value: 'th', label: 'ไทย' }, { value: 'en', label: 'EN' }]} />
}

function Header() {
  const { t } = useT()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 40))
  useEffect(() => setOpen(false), [pathname])
  const [who] = useStored('who', false)
  // Lessons and Tests appear only once the learner has picked who is learning.
  const nav = who ? [['/learn', t('nav.lessons')], ['/test/T', t('nav.tests')]] : []

  return (
    <>
      <Box aria-hidden sx={{ height: 76 }} />
      <Box component="header" sx={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 20, pointerEvents: 'none',
        px: scrolled ? { xs: 1.5, md: 3 } : 0, pt: scrolled ? 1.5 : 0,
      }}>
        {/* Full-width bar at the top; a floating pill once the page scrolls (layout spring, no overshoot). */}
        <motion.div layout transition={spring} style={{
          pointerEvents: 'auto', margin: '0 auto', maxWidth: scrolled ? 1100 : 'none', borderRadius: scrolled ? 999 : 0,
          background: scrolled ? 'rgba(255,255,255,.82)' : 'rgba(244,244,244,.78)',
          backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          boxShadow: scrolled ? '0 16px 40px -20px rgba(26,22,38,.35), 0 0 0 1px rgba(26,22,38,.06)' : 'none',
        }}>
          <Container maxWidth="lg" sx={{ height: scrolled ? 64 : 76, display: 'flex', alignItems: 'center', gap: { md: 2, lg: 3 }, px: scrolled ? { xs: 1.5, md: 2.5 } : undefined, transition: 'height 300ms cubic-bezier(.22,1,.36,1)' }}>
            <motion.div layout="position" transition={spring}><Logo size={scrolled ? 32 : 36} /></motion.div>
            <Stack direction="row" spacing={0.5} component="nav" aria-label="main" sx={{ display: { xs: 'none', md: 'flex' }, mx: 'auto' }}>
              {nav.map(([to, label]) => (
                <Button key={to} variant="text" component={RouterLink} to={to} sx={{ fontWeight: pathname === to ? 700 : 500, minHeight: 44 }}>{label}</Button>
              ))}
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ display: { xs: 'none', md: 'flex' } }}>
              <LangSwitch />
              {who && <AgeMenu />}
              <Button variant={scrolled ? 'contained' : 'outlined'} component={RouterLink} to="/path" sx={{ minHeight: scrolled ? 44 : 50 }}>{t('nav.start')}</Button>
            </Stack>
            <IconButton onClick={() => setOpen(true)} aria-label={t('nav.menu')} sx={{ display: { md: 'none' }, ml: 'auto', width: 48, height: 48 }}><MenuRounded /></IconButton>
          </Container>
        </motion.div>
      </Box>
      <Drawer anchor="top" open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { borderRadius: '0 0 28px 28px', bgcolor: tokens.mist } }}>
        <Container sx={{ py: 2.5 }}>
          <Stack direction="row" alignItems="center" sx={{ mb: 2 }}>
            <Logo />
            <IconButton onClick={() => setOpen(false)} aria-label={t('nav.close')} sx={{ ml: 'auto', width: 48, height: 48 }}><CloseRounded /></IconButton>
          </Stack>
          {nav.map(([to, label]) => (
            <ButtonBase key={to} component={RouterLink} to={to} sx={{ display: 'block', width: '100%', textAlign: 'left', py: 1.75, fontSize: '1.5rem', fontWeight: 600, borderBottom: `1px solid ${tokens.line}` }}>{label}</ButtonBase>
          ))}
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 2.5 }}>
            <LangSwitch />
            {who && <AgeMenu />}
          </Stack>
          <Button fullWidth variant="contained" component={RouterLink} to="/path" sx={{ mt: 2.5 }}>{t('nav.start')}</Button>
        </Container>
      </Drawer>
    </>
  )
}

function Footer() {
  const { t, ageName } = useT()
  const [, setAge] = useAge()
  const go = useNavigate()
  const mark = useRef(null)
  const { scrollYProgress } = useScroll({ target: mark, offset: ['start end', 'end end'] })
  const markX = useTransform(scrollYProgress, [0, 1], ['-12%', '0%'])
  const [who] = useStored('who', false)
  // Like the header, the lessons and tests links wait until the learner has picked who is learning.
  const cols = [
    ...(who ? [[t('nav.lessons'), [[t('unit.T'), '/learn'], [t('unit.S'), '/learn'], [t('l.back'), '/learn']]],
      [t('nav.tests'), [[t('unit.T'), '/test/T'], [t('unit.S'), '/test/S']]]] : []),
    [t('nav.ages'), AGES.map((a) => [ageName(a.key), '/#ages', () => setAge(a.key)])],
  ]
  const soft = 'rgba(255,255,255,.55)'
  return (
    <Box component="footer" sx={{ mt: { xs: 10, md: 16 }, bgcolor: tokens.ink, color: '#fff', overflow: 'hidden' }}>
      <Container maxWidth="lg" sx={{ pt: { xs: 7, md: 10 }, display: 'grid', gap: { xs: 6, md: 4 }, gridTemplateColumns: { md: '1.4fr 1fr 1fr 1fr' } }}>
        <Box>
          <Logo light />
          <Typography sx={{ mt: 4, fontWeight: 700, fontSize: '1.35rem', lineHeight: 1.3, letterSpacing: '-0.02em' }}>
            {t('hero.l1')}<br />{t('hero.l2')}
          </Typography>
          <Typography variant="body2" sx={{ mt: 2, color: soft, maxWidth: 320, lineHeight: 1.7 }}>{t('foot.note')}</Typography>
          <Stack direction="row" spacing={1.5} sx={{ mt: 3.5 }} flexWrap="wrap" useFlexGap>
            {[['hero.cta', '/path'], ...(who ? [['hero.browse', '/learn']] : [])].map(([k, to]) => (
              <Button key={k} component={RouterLink} to={to} sx={{ minHeight: 44, px: 2.5, color: '#fff', border: '1px solid rgba(255,255,255,.35)', '&:hover': { bgcolor: '#fff', color: tokens.ink } }}>{t(k)}</Button>
            ))}
          </Stack>
        </Box>
        {cols.map(([head, links]) => (
          <Box key={head} component="nav" aria-label={head}>
            <Typography variant="body2" sx={{ color: soft, fontWeight: 500 }}>{head}</Typography>
            <Stack spacing={1.75} sx={{ mt: 3 }} alignItems="flex-start">
              {links.map(([label, to, before]) => (
                <ButtonBase key={label} onClick={() => { before?.(); go(to) }} sx={{ fontSize: '0.95rem', color: 'rgba(255,255,255,.88)', textAlign: 'left', minHeight: 28, transition: 'color 150ms', '&:hover': { color: '#fff', textDecoration: 'underline', textUnderlineOffset: 4 } }}>{label}</ButtonBase>
              ))}
            </Stack>
          </Box>
        ))}
      </Container>

      {/* Oversized wordmark that slides into place as the page bottoms out */}
      <Container maxWidth="lg" ref={mark} aria-hidden>
        <motion.div style={{ x: markX }}>
          <Typography sx={{ mt: { xs: 8, md: 12 }, fontWeight: 900, fontSize: 'clamp(5rem, 21vw, 19rem)', lineHeight: 0.8, letterSpacing: '-0.06em', color: 'rgba(255,255,255,.06)', whiteSpace: 'nowrap', userSelect: 'none' }}>KooKit</Typography>
        </motion.div>
      </Container>

      <Container maxWidth="lg" sx={{ mt: { xs: 5, md: 7 }, display: 'flex', justifyContent: 'flex-end' }}>
        <LangSwitch dark />
      </Container>
      <Container maxWidth="lg" sx={{ mt: 3, py: 3.5, borderTop: '1px solid rgba(255,255,255,.12)', display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'space-between' }}>
        <Typography variant="body2" sx={{ color: soft }}>{t('foot.rights')}</Typography>
        <ButtonBase onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} sx={{ fontSize: '0.875rem', color: soft, '&:hover': { color: '#fff' } }}>{t('foot.top')}</ButtonBase>
      </Container>
    </Box>
  )
}

function NotFound() {
  const { t } = useT()
  return (
    <Container maxWidth="lg" sx={{ py: 14 }}>
      <Typography variant="h2" component="h1">{t('nf.h')}</Typography>
      <Button variant="contained" component={RouterLink} to="/" sx={{ mt: 4 }}>{t('nf.btn')}</Button>
    </Container>
  )
}

/* ---------- lesson tiles ---------- */

const TILE_IMG = { S1: 'IMG-13', S2: 'IMG-09', S3: 'IMG-12', S4: 'IMG-02' }

// bare (home rail and lessons page): shows no picture area and no lesson code, so the cards stay short.
function Tile({ lesson, i, width, bare }) {
  const { t, lessonTitle, lang } = useT()
  const { lessonDone, required } = useProgress()
  const isDone = lessonDone(lesson.id)
  const [who] = useStored('who', false)
  const bg = TILE_BG[i % TILE_BG.length]
  const img = TILE_IMG[lesson.id]
  return (
    <Box component={RouterLink} to={`/lesson/${lesson.id}`} draggable={false} sx={{
      display: 'flex', flexDirection: 'column', width, flexShrink: 0, scrollSnapAlign: 'start', borderRadius: '24px', overflow: 'hidden',
      bgcolor: bg, color: tokens.ink, textDecoration: 'none', transition: 'transform 300ms cubic-bezier(.22,1,.36,1)',
      '&:hover': { transform: 'translateY(-4px)' }, '&:hover .tile-btn': { bgcolor: '#000' }, '&:active': { transform: 'scale(0.985)' },
    }}>
      {!bare && <Box sx={{ height: 210, position: 'relative', bgcolor: 'rgba(255,255,255,.55)' }}>
        {img ? (
          <Box component="img" src={assetSrc(img)} alt="" loading="lazy" draggable={false} sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <Typography sx={{ p: 3, fontSize: lang === 'th' ? '1.35rem' : '1.6rem', fontWeight: 500, lineHeight: 1.35, letterSpacing: '-0.01em', display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {lesson.idea}
          </Typography>
        )}
      </Box>}
      <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flex: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={1}>
          <Typography sx={{ fontSize: '1.5rem', fontWeight: 500, letterSpacing: '-0.015em', lineHeight: 1.2 }}>{lessonTitle(lesson)}</Typography>
          {!bare && <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: tokens.inkSoft }}>{lesson.id}</Typography>}
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {lesson.goal}
        </Typography>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 'auto', pt: 2.5 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {isDone ? <><CheckRounded fontSize="small" />{t('tile.done')}</> : required(lesson.id) ? t('pre.required') : lesson.id.endsWith('1') ? t('tile.start') : ''}
          </Typography>
          <Box className="tile-btn" sx={{ bgcolor: tokens.ink, color: '#fff', borderRadius: 999, px: 2, py: 0.9, fontSize: '0.875rem', fontWeight: 600, transition: 'background-color 160ms' }}>
            {/* First-time visitors see "Start learning": the card leads through Who's learning to this lesson. */}
            {t(who ? 'tile.open' : 'hero.cta')}
          </Box>
        </Stack>
      </Box>
    </Box>
  )
}

function TestTile({ unit, width, minHeight = 400 }) {
  const { t } = useT()
  const { lessonDone, unitPassed } = useProgress()
  const left = Object.keys(DATA.lessons).filter((id) => id[0] === unit && !lessonDone(id)).length
  const passed = unitPassed(unit)
  return (
    <Box component={RouterLink} to={`/test/${unit}`} draggable={false} sx={{
      display: 'flex', flexDirection: 'column', width, minHeight, flexShrink: 0, scrollSnapAlign: 'start', borderRadius: '24px', p: 3,
      bgcolor: tokens.ink, color: '#fff', textDecoration: 'none', position: 'relative', overflow: 'hidden', transition: 'transform 300ms cubic-bezier(.22,1,.36,1)',
      '&:hover': { transform: 'translateY(-4px)' },
    }}>
      <Swoosh color="rgba(255,255,255,.08)" width={40} sx={{ width: '220%', left: '-60%', bottom: -40 }} />
      {left > 0 && <LockRounded sx={{ opacity: 0.7 }} />}
      <Typography sx={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.1, mt: left > 0 ? 2 : 0, position: 'relative' }}>{t('tile.test')}</Typography>
      <Typography sx={{ mt: 1.5, opacity: 0.75, position: 'relative' }}>{t(`unit.${unit}`)}</Typography>
      <Typography sx={{ mt: 'auto', position: 'relative' }}>
        {passed ? t('tile.passed') : left ? t('tile.testLocked', { n: left }) : t('tile.testOpen')}
      </Typography>
    </Box>
  )
}

/* Horizontal rail with pointer drag + momentum projection (decel 0.998), snapping to tiles. */
function Rail({ children }) {
  const ref = useRef(null)
  const drag = useRef(null)
  const down = (e) => {
    if (e.pointerType !== 'mouse') return // touch already scrolls natively with momentum
    // The mouse is captured only once it actually drags (see move): capturing on press sends the click to the
    // rail instead of the card, so a plain click on a card never opened its lesson.
    drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: 0, id: e.pointerId, hist: [{ x: e.clientX, t: e.timeStamp }] }
  }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    d.moved = Math.max(d.moved, Math.abs(e.clientX - d.x))
    if (d.moved <= 6) return
    if (!d.captured) {
      d.captured = true
      ref.current.setPointerCapture(d.id)
      ref.current.style.scrollSnapType = 'none'
    }
    ref.current.scrollLeft = d.left - (e.clientX - d.x)
    d.hist.push({ x: e.clientX, t: e.timeStamp })
    if (d.hist.length > 5) d.hist.shift()
  }
  const up = () => {
    const d = drag.current
    if (!d) return
    if (!d.captured) { drag.current = null; return } // a plain click: let it reach the card
    const a = d.hist[0], b = d.hist[d.hist.length - 1]
    const v = b.t > a.t ? ((a.x - b.x) / (b.t - a.t)) * 1000 : 0 // px/s in scroll direction
    const projected = ref.current.scrollLeft + ((v / 1000) * 0.998) / (1 - 0.998)
    const tiles = [...ref.current.children]
    const pad = tiles[0]?.offsetLeft ?? 0
    const target = tiles.map((c) => c.offsetLeft - pad).reduce((best, x) => (Math.abs(x - projected) < Math.abs(best - projected) ? x : best), 0)
    ref.current.scrollTo({ left: target, behavior: 'smooth' })
    setTimeout(() => { if (ref.current) ref.current.style.scrollSnapType = '' }, 500)
    drag.current = d.moved > 6 ? { suppress: true } : null
    setTimeout(() => { drag.current = null }, 0)
  }
  // Slider buttons: step one tile at a time; progress bar and disabled ends follow the scroll position.
  const { t } = useT()
  const [pos, setPos] = useState({ p: 0, start: true, end: false })
  const sync = () => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setPos({ p: max > 0 ? el.scrollLeft / max : 0, start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 })
  }
  useEffect(sync, [children])
  const step = (dir) => {
    const el = ref.current
    const tile = el.children[0]
    el.scrollBy({ left: dir * ((tile?.offsetWidth ?? 300) + 16), behavior: 'smooth' })
  }
  const arrowBtn = (dir, Icon, label, off) => (
    <IconButton onClick={() => step(dir)} disabled={off} aria-label={label} sx={{
      width: 52, height: 52, border: `1px solid ${off ? tokens.line : tokens.ink}`, color: tokens.ink, transition: 'background-color 150ms, color 150ms, transform 120ms',
      '&:hover': { bgcolor: tokens.ink, color: '#fff' }, '&:active': { transform: 'scale(0.94)' }, '&.Mui-disabled': { color: tokens.line },
    }}><Icon /></IconButton>
  )
  return (
    <>
      <Drift x={[160, -60]}>
        <Box ref={ref} onScroll={sync} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          onClickCapture={(e) => { if (drag.current?.suppress) { e.preventDefault(); e.stopPropagation() } }}
          sx={{
            display: 'flex', gap: 2, overflowX: 'auto', scrollSnapType: 'x mandatory', cursor: 'grab', '&:active': { cursor: 'grabbing' },
            px: 'max(24px, calc((100vw - 1200px) / 2 + 24px))', scrollPaddingInline: 'max(24px, calc((100vw - 1200px) / 2 + 24px))',
            pb: 2, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' }, userSelect: 'none',
          }}>
          {children}
        </Box>
      </Drift>
      <Container maxWidth="lg" sx={{ mt: 3, display: 'flex', alignItems: 'center', gap: 3 }}>
        <Box sx={{ flex: 1, height: 2, bgcolor: tokens.line, borderRadius: 1, overflow: 'hidden' }}>
          <Box sx={{ height: '100%', width: '100%', bgcolor: tokens.ink, transformOrigin: 'left', transform: `scaleX(${0.12 + pos.p * 0.88})`, transition: 'transform 200ms' }} />
        </Box>
        <Stack direction="row" spacing={1.5}>
          {arrowBtn(-1, ChevronLeftRounded, t('rail.prev'), pos.start)}
          {arrowBtn(1, ChevronRightRounded, t('rail.next'), pos.end)}
        </Stack>
      </Container>
    </>
  )
}

/* ---------- home ---------- */

function Home() {
  const { t, lang, ageName } = useT()
  const [who] = useStored('who', false)
  const [age, setAge] = useAge()
  const nav = useNavigate()
  const { hash } = useLocation()
  const [unit, setUnit] = useState('T')
  const [compareAge, setCompareAge] = useState(age)
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 350)
  }, [hash])
  useEffect(() => setCompareAge(age), [age])
  const upper = lang === 'en' ? { textTransform: 'uppercase' } : {}
  const lessons = Object.values(DATA.lessons)
  const practice = lessons.reduce((n, l) => n + Object.values(l.ages).reduce((m, a) => m + a.quiz.length, 0), 0)

  return (
    <>
      {/* Hero */}
      <Box component="section" sx={{ pt: { xs: 4, md: 7 } }}>
        <Container maxWidth="lg" sx={{ position: 'relative' }}>
          <Typography variant="h1" sx={{ ...upper, maxWidth: { md: '62%' }, fontSize: lang === 'th' ? 'clamp(2.6rem, 6.4vw, 5.6rem)' : undefined, lineHeight: lang === 'th' ? 1.15 : 1.02 }}>
            <RevealLine i={0}>{t('hero.l1')}</RevealLine>
            <RevealLine i={1} sx={{ fontWeight: 500 }}>{t('hero.l2')}</RevealLine>
          </Typography>

          <Box sx={{ position: 'relative', mt: { xs: 4, md: 6 }, bgcolor: tokens.lavender, borderRadius: { xs: '24px', md: '36px' }, p: { xs: 3, sm: 5, md: 6 }, pr: { md: '44%' }, overflow: 'hidden', minHeight: { md: 470 } }}>
            <Swoosh sx={{ width: { xs: '180%', md: '120%' }, left: { xs: '-40%', md: '-6%' }, bottom: { xs: -30, md: -60 } }} />
            <Box sx={{ position: 'relative' }}>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35, ease }}>
                <Typography sx={{ fontSize: { xs: '1.1rem', md: '1.3rem' }, lineHeight: 1.6, maxWidth: 560 }}>{t('hero.body')}</Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
                  <Button variant="contained" size="large" component={RouterLink} to="/path" sx={{ minHeight: 56, px: 4 }}>{t('hero.cta')}</Button>
                  {who && <Button variant="outlined" size="large" component={RouterLink} to="/learn" sx={{ minHeight: 56, px: 4 }}>{t('hero.browse')}</Button>}
                </Stack>
              </motion.div>
            </Box>
          </Box>

          <Box sx={{ position: { md: 'absolute' }, right: { md: 64 }, top: { md: -8 }, display: 'flex', justifyContent: 'center', mt: { xs: 5, md: 0 } }}>
            <Drift y={[0, -160]} rotate={[0, -6]} offset={['start start', 'end start']}>
              <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', bounce: 0, duration: 1, delay: 0.25 }}>
                <Phone w={318} label={t('phone.label')}>
                  <HomeScreen onOpen={(id) => nav(`/lesson/${id}`)} />
                </Phone>
              </motion.div>
            </Drift>
          </Box>
        </Container>
      </Box>

      {/* Stats, all counted from the lesson doc */}
      <Container maxWidth="lg" component="section" sx={{ mt: { xs: 10, md: 16 }, display: 'grid', gap: { xs: 5, md: 4 }, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } }}>
        {[[lessons.length, 'stat.lessons'], [practice, 'stat.practice'], [AGES.length, 'stat.ages']].map(([n, k], i) => (
          <Drift key={k} y={[50 + i * 50, -20 - i * 20]}>
          <Box sx={{ pl: { md: 4 } }}>
            <Typography sx={{ fontWeight: 900, fontSize: 'clamp(4rem, 9vw, 7.5rem)', lineHeight: 0.9, letterSpacing: '-0.05em' }}><CountUp to={n} /></Typography>
            <Typography sx={{ mt: 1.5, fontSize: { xs: '1.2rem', md: '1.45rem' }, fontWeight: 500, lineHeight: 1.25, whiteSpace: 'pre-line', letterSpacing: '-0.01em' }}>{t(k)}</Typography>
          </Box>
          </Drift>
        ))}
      </Container>

      {/* Units + fanned phones */}
      <Container maxWidth="lg" component="section" sx={{ mt: { xs: 10, md: 18 } }}>
        <Box sx={{ position: 'relative', bgcolor: '#fff', borderRadius: { xs: '24px', md: '36px' }, p: { xs: 3, sm: 5, md: 7 }, display: 'grid', gridTemplateColumns: { md: '1fr 1fr' }, gap: { xs: 6, md: 4 } }}>
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Drift x={[-40, 0]} offset={['start end', 'start 0.5']}>
              <Typography variant="h2" sx={{ ...upper, maxWidth: 520 }}>{t('units.h')}</Typography>
            </Drift>
            <Typography sx={{ mt: 3, maxWidth: 480, color: 'text.secondary' }}>{t('units.body')}</Typography>
            <Box sx={{ mt: 5 }}>
              {['T', 'S'].map((u) => (
                <Box key={u} sx={{ py: 2.5, borderTop: `1px solid ${tokens.line}` }}>
                  <Typography variant="h4">{t(`unit.${u}`)}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: 460 }}>{t(`unit.${u}.desc`)}</Typography>
                </Box>
              ))}
            </Box>
            {who && <Button variant="outlined" component={RouterLink} to="/learn" sx={{ mt: 3 }}>{t('hero.browse')}</Button>}
          </Box>
          <Fan />
        </Box>
      </Container>

      {/* Lesson rail */}
      <Box component="section" sx={{ mt: { xs: 10, md: 16 }, overflowX: 'clip' }}>
        <Container maxWidth="lg" sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, alignItems: 'end', justifyContent: 'space-between', mb: 4 }}>
          <Typography variant="h2" sx={upper}>{t('nav.lessons')}</Typography>
          <Segmented id="rail-unit" value={unit} onChange={setUnit} options={[{ value: 'T', label: t('unit.T') }, { value: 'S', label: t('unit.S') }]} />
        </Container>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={unit} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease }}>
            <Rail>
              {lessons.filter((l) => l.unit === unit).map((l, i) => <Tile key={l.id} lesson={l} i={i} bare width={{ xs: 280, md: 330 }} />)}
              <TestTile unit={unit} minHeight={230} width={{ xs: 280, md: 330 }} />
            </Rail>
          </motion.div>
        </AnimatePresence>
      </Box>

      {/* Ages */}
      <Container id="ages" maxWidth="lg" component="section" sx={{ mt: { xs: 10, md: 18 }, scrollMarginTop: 96, display: 'grid', gap: { xs: 6, md: 5 }, gridTemplateColumns: { md: '1fr auto 1fr' }, alignItems: 'center' }}>
        <Box>
          <Typography variant="h2" sx={upper}>{t('ages.h')}</Typography>
          <Typography sx={{ mt: 3, color: 'text.secondary' }}>{t('ages.body')}</Typography>
          <Button variant="contained" component={RouterLink} to="/path" sx={{ mt: 4, minHeight: 56, px: 4 }}>{t('nav.start')}</Button>
        </Box>
        <Drift y={[90, -90]} rotate={[5, -5]} style={{ display: 'flex', justifyContent: 'center' }}>
          <Phone w={300} label={t('phone.label')}>
            <StoryScreen age={compareAge} />
          </Phone>
        </Drift>
        <Box role="radiogroup" aria-label={t('age.label')}>
          {AGES.map((a) => {
            const on = a.key === compareAge
            return (
              <ButtonBase key={a.key} role="radio" aria-checked={on} onClick={() => setCompareAge(a.key)} sx={{
                display: 'block', width: '100%', textAlign: 'left', py: 2.5, borderTop: `1px solid ${tokens.line}`, position: 'relative',
              }}>
                <Typography sx={{ fontSize: '1.6rem', fontWeight: on ? 700 : 500, letterSpacing: '-0.02em', color: on ? tokens.ink : tokens.inkSoft, transition: 'color 200ms', ...upper }}>{ageName(a.key)}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{t(`age.${a.key}.d`)}</Typography>
                {on && <motion.span layoutId="age-bar" transition={spring} style={{ position: 'absolute', top: -1, left: 0, right: 0, height: 2, background: tokens.ink }} />}
              </ButtonBase>
            )
          })}
        </Box>
      </Container>

      {/* Practice vs test */}
      <Container maxWidth="lg" component="section" sx={{ mt: { xs: 10, md: 18 } }}>
        <Typography variant="h2" sx={{ ...upper, maxWidth: 760 }}>{t('pt.h')}</Typography>
        <Box sx={{ mt: 6, display: 'grid', gap: { xs: 5, md: 6 }, gridTemplateColumns: { md: '1fr 1fr' } }}>
          {['practice', 'test'].map((k, i) => (
            <Box key={k}>
              {/* the rule draws itself left to right as the section scrolls up */}
              <Drift scaleX={[0, 1]} offset={[`start ${0.98 - i * 0.06}`, `start ${0.6 - i * 0.06}`]} style={{ height: 2, background: tokens.ink, transformOrigin: 'left' }} />
              <Box sx={{ pt: 3 }}>
              <Typography variant="h3">{t(`pt.${k}`)}</Typography>
              <Typography sx={{ mt: 1.5, color: 'text.secondary' }}>{t(`pt.${k}.d`)}</Typography>
              {k === 'test' && <Typography sx={{ mt: 2, color: 'text.secondary' }}>{t('pt.safety')}</Typography>}
              </Box>
            </Box>
          ))}
        </Box>
      </Container>

      {/* Closing CTA */}
      <Container maxWidth="lg" component="section" sx={{ mt: { xs: 10, md: 16 } }}>
        <Drift scale={[0.88, 1]} y={[60, 0]} offset={['start end', 'start 0.55']}>
        <Box sx={{ position: 'relative', overflow: 'hidden', bgcolor: tokens.ink, color: '#fff', borderRadius: { xs: '24px', md: '36px' }, p: { xs: 4, md: 8 }, display: 'grid', gap: 4, gridTemplateColumns: { md: '1fr auto' }, alignItems: 'center' }}>
          <Swoosh color="rgba(255,255,255,.07)" width={44} sx={{ width: '110%', right: '-20%', bottom: -80 }} />
          <Box sx={{ position: 'relative' }}>
            <Logo size={64} withText={false} />
            <Typography variant="h2" sx={{ mt: 3, ...upper }}>{t('cta.h')}</Typography>
            <Typography sx={{ mt: 1.5, opacity: 0.75 }}>{t('cta.body')}</Typography>
          </Box>
          <Button component={RouterLink} to="/path" sx={{ position: 'relative', bgcolor: '#fff', color: tokens.ink, minHeight: 56, px: 4, '&:hover': { bgcolor: tokens.lavender } }}>{t('cta.btn')}</Button>
        </Box>
        </Drift>
      </Container>
    </>
  )
}

function Fan() {
  const { t } = useT()
  // Phones start stacked and fan out to their spots as the panel scrolls into view.
  const phones = [
    { w: 236, left: '54%', top: 96, z: 1, from: -230, rot: 7, hover: 36, screen: <TestScreen /> },
    { w: 262, left: '27%', top: 48, z: 2, from: -115, rot: 3.5, hover: 18, screen: <HomeScreen /> },
    { w: 290, left: '0%', top: 0, z: 3, from: 0, rot: 0, hover: 0, screen: <QuizScreen /> },
  ]
  return (
    <>
      <Box sx={{ display: { xs: 'flex', md: 'none' }, justifyContent: 'center' }}>
        <Phone w={290} label={t('phone.label')}><QuizScreen /></Phone>
      </Box>
      <Box sx={{ display: { xs: 'none', md: 'block' }, mt: '-150px' }}>
        <motion.div initial="rest" whileHover="hover" animate="rest" style={{ position: 'relative', minHeight: 660 }}>
          {phones.map((p) => (
            <Drift key={p.z} x={[p.from, 0]} rotate={[0, p.rot]} offset={['start end', 'start 0.35']}
              style={{ position: 'absolute', left: p.left, top: p.top, zIndex: p.z }}>
              <motion.div variants={{ rest: { x: 0 }, hover: { x: p.hover } }} transition={spring}>
                <Phone w={p.w} label={t('phone.label')}>{p.screen}</Phone>
              </motion.div>
            </Drift>
          ))}
        </motion.div>
      </Box>
    </>
  )
}

/* ---------- lessons page ---------- */

function Learn() {
  const { t, lang, ageName } = useT()
  const [age, setAge] = useAge()
  const { canPretest } = useProgress()
  const upper = lang === 'en' ? { textTransform: 'uppercase' } : {}
  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 4, md: 7 } }}>
      <Typography variant="h1" component="h1" sx={{ ...upper, fontSize: 'clamp(2.6rem, 6vw, 5rem)' }}>{t('nav.lessons')}</Typography>
      <Typography sx={{ mt: 2.5, maxWidth: 620, color: 'text.secondary' }}>{t('units.body')}</Typography>
      <PathBar />
      <Box sx={{ mt: 4 }}>
        <Segmented id="learn-age" value={age} onChange={setAge} options={AGES.map((a) => ({ value: a.key, label: ageName(a.key) }))} />
      </Box>
      {['T', 'S'].map((u) => (
        <Box key={u} component="section" sx={{ mt: { xs: 8, md: 10 } }}>
          <Box sx={{ borderTop: `2px solid ${tokens.ink}`, pt: 3, mb: 4, display: 'grid', gap: 2, gridTemplateColumns: { md: '1fr 1fr' } }}>
            <Typography variant="h2" sx={{ ...upper, fontSize: 'clamp(1.8rem, 3.4vw, 2.8rem)' }}>{t(`unit.${u}`)}</Typography>
            <Box>
              <Typography color="text.secondary">{t(`unit.${u}.desc`)}</Typography>
              {u === 'S' && canPretest && <Button variant="outlined" component={RouterLink} to="/pretest" sx={{ mt: 2 }}>{t('pre.btn')}</Button>}
            </Box>
          </Box>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' } }}>
            {Object.values(DATA.lessons).filter((l) => l.unit === u).map((l, i) => <Tile key={l.id} lesson={l} i={i} bare width="auto" />)}
            <TestTile unit={u} minHeight={230} width="auto" />
          </Box>
        </Box>
      ))}
    </Container>
  )
}
