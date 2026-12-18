import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { Box, ButtonBase, Dialog } from '@mui/material'
import ZoomInRounded from '@mui/icons-material/ZoomInRounded'

// Scroll-linked motion: each prop is a [start, end] pair mapped across the element's trip through the viewport.
// Tied 1:1 to scroll position (lightly smoothed), so it moves and reverses with the reader; nothing fades in.
const ZERO = [0, 0]
export function Drift({ y, x, rotate, scale, scaleX, offset = ['start end', 'end start'], style, children, ...rest }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset })
  const p = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.001 })
  const mv = {
    y: useTransform(p, [0, 1], y ?? ZERO), x: useTransform(p, [0, 1], x ?? ZERO),
    rotate: useTransform(p, [0, 1], rotate ?? ZERO), scale: useTransform(p, [0, 1], scale ?? [1, 1]),
    scaleX: useTransform(p, [0, 1], scaleX ?? [1, 1]),
  }
  const used = reduce ? {} : Object.fromEntries(Object.entries(mv).filter(([k]) => ({ y, x, rotate, scale, scaleX })[k]))
  return <motion.div ref={ref} style={{ ...used, ...style }} {...rest}>{children}</motion.div>
}
import md from './lessons.md?raw'
import enTalking from './lessons.en.talking.md?raw'
import enSafety from './lessons.en.safety.md?raw'
import { parse } from './content.js'
import { ease, tokens } from './theme'

// Lesson content per language. The English files keep the Thai structural markers so one parser reads both.
const BY_LANG = { th: parse(md), en: parse(enTalking + '\n' + enSafety) }
const curLang = () => (localStorage.getItem('kk:lang') === '"en"' ? 'en' : 'th')
// ponytail: getters read the language on each access; every component that reads DATA also calls useT, so it re-renders on a switch.
export const DATA = {
  get lessons() { return BY_LANG[curLang()].lessons },
  get posttests() { return BY_LANG[curLang()].posttests },
}

// localStorage-backed state shared by every component that reads the same key.
const listeners = new Set()
const read = (key, init) => {
  try { return JSON.parse(localStorage.getItem('kk:' + key)) ?? init } catch { return init }
}
export function useStored(key, init) {
  const [v, setV] = useState(() => read(key, init))
  useEffect(() => {
    const f = () => setV(read(key, init))
    listeners.add(f)
    return () => listeners.delete(f)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (nv) => {
    const val = typeof nv === 'function' ? nv(read(key, init)) : nv
    localStorage.setItem('kk:' + key, JSON.stringify(val))
    listeners.forEach((f) => f())
  }
  return [v, set]
}
export const useAge = () => useStored('age', 'ประถม')

export const shuffle = (a) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

// Answer key for the "camera or AI?" practice media, from the doc's asset table.
export const MEDIA_ANSWER = {
  'IMG-01': 'จริง', 'IMG-02': 'AI', 'IMG-03': 'AI', 'IMG-04': 'จริง', 'IMG-05': 'ดูไม่ออก',
  'IMG-06': 'จริง', 'IMG-07': 'AI', 'IMG-08': 'จริง', 'IMG-09': 'AI', 'IMG-10': 'ดูไม่ออก',
  'IMG-24': 'AI', 'IMG-25': 'ดูไม่ออก', 'IMG-26': 'AI', 'IMG-27': 'ดูไม่ออก',
  'AUD-01': 'จริง', 'AUD-02': 'AI',
}
export const MEDIA_NOTE = {
  th: {
    'IMG-02': 'มือมี 6 นิ้ว', 'IMG-03': 'ตัวหนังสือบนป้ายอ่านไม่ออก', 'IMG-04': 'ดูแปลกแต่เป็นภาพถ่ายจากกล้อง',
    'IMG-05': 'ไม่มีจุดผิดให้เห็น ต้องดูว่ารูปมาจากไหน', 'IMG-07': 'ต่างหูสองข้างไม่เหมือนกัน ผมกลืนกับพื้นหลัง',
    'IMG-08': 'ดูเหมือนตัดต่อ แต่เป็นภาพถ่ายจากกล้อง', 'IMG-09': 'ไม่มีจุดผิดในรูป ต้องดูว่าใครโพสต์',
    'IMG-10': 'ไม่มีจุดผิดให้เห็น', 'IMG-24': 'มือมี 6 นิ้ว', 'IMG-25': 'ไม่มีจุดผิดให้เห็น ต้องดูว่ารูปมาจากไหน',
    'IMG-26': 'ตัวหนังสือที่ปักบนเสื้ออ่านไม่ออก', 'IMG-27': 'ไม่มีจุดผิดในรูป ต้องดูว่าใครโพสต์และมีข่าวไหม', 'AUD-02': 'เสียงโคลนที่ AI สร้างจากเสียงเดียวกับคลิปแรก',
  },
  en: {
    'IMG-02': 'The hand has six fingers', 'IMG-03': 'The shop sign cannot be read', 'IMG-04': 'Odd-looking, yet taken with a camera',
    'IMG-05': 'No visible flaw, so check where it came from', 'IMG-07': 'The earrings do not match and the hair melts into the background',
    'IMG-08': 'Looks edited, yet taken with a camera', 'IMG-09': 'Nothing wrong in the image, so check who posted it',
    'IMG-10': 'No visible flaw', 'IMG-24': 'The hand has six fingers', 'IMG-25': 'No visible flaw, so check where it came from',
    'IMG-26': 'The name embroidered on the shirt cannot be read', 'IMG-27': 'Nothing wrong in the image, so check who posted it and whether the news reported it', 'AUD-02': 'A voice clone made by AI from the first clip',
  },
}

const A = `${import.meta.env.BASE_URL}assets/`
export const assetSrc = (id) => (id.startsWith('AUD') ? `${A}${id}.m4a` : `${A}${id}.${id === 'IMG-11' || id === 'IMG-13' ? 'png' : 'jpg'}`)

export function Media({ id, height = 280, radius = 3 }) {
  if (id.startsWith('AUD'))
    return <Box component="audio" controls preload="none" src={assetSrc(id)} sx={{ width: '100%', display: 'block' }} aria-label={id} />
  return <ZoomImage id={id} height={height} radius={radius} />
}

// Photos are cropped to fit the card; one click opens the whole photo, a click or Esc closes it.
function ZoomImage({ id, height, radius }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <ButtonBase onClick={() => setOpen(true)} aria-label={id} sx={{ display: 'block', width: '100%', position: 'relative', borderRadius: radius, overflow: 'hidden', cursor: 'zoom-in', '&:hover img': { transform: 'scale(1.02)' } }}>
        <Box component="img" src={assetSrc(id)} alt={id} loading="lazy" decoding="async"
          sx={{ width: '100%', height, objectFit: 'cover', display: 'block', bgcolor: tokens.lavender, transition: 'transform 300ms cubic-bezier(.22,1,.36,1)' }} />
        <Box aria-hidden sx={{ position: 'absolute', right: 10, bottom: 10, width: 36, height: 36, borderRadius: 999, bgcolor: 'rgba(255,255,255,.88)', color: tokens.ink, display: 'grid', placeItems: 'center', boxShadow: '0 4px 14px -6px rgba(26,22,38,.4)' }}>
          <ZoomInRounded fontSize="small" />
        </Box>
      </ButtonBase>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth={false}
        PaperProps={{ onClick: () => setOpen(false), sx: { borderRadius: '28px', overflow: 'hidden', m: 2, bgcolor: tokens.lavender, cursor: 'zoom-out' } }}>
        <Box component="img" src={assetSrc(id)} alt={id} sx={{ display: 'block', maxWidth: 'calc(100vw - 32px)', maxHeight: 'calc(100vh - 32px)', objectFit: 'contain' }} />
      </Dialog>
    </>
  )
}

// Headline lines rise into place once on load.
export function RevealLine({ children, i = 0, sx }) {
  return (
    <Box component="span" sx={{ display: 'block', overflow: 'hidden', pb: '0.06em', ...sx }}>
      <motion.span style={{ display: 'block' }} initial={{ y: '105%' }} animate={{ y: 0 }}
        transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease }}>
        {children}
      </motion.span>
    </Box>
  )
}

// Counts up once when it first becomes visible.
export function CountUp({ to }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration: 1.4, ease, onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v) } })
    return () => c.stop()
  }, [inView, to])
  return <span ref={ref}>{to}</span>
}

// Segmented control with a sliding thumb (spring, critically damped).
export function Segmented({ value, onChange, options, id, dark, size = 'md' }) {
  const h = size === 'sm' ? 36 : 44
  return (
    <Box role="radiogroup" sx={{
      display: 'inline-flex', p: '4px', borderRadius: 999, bgcolor: dark ? 'rgba(255,255,255,.12)' : 'rgba(26,22,38,.06)', maxWidth: '100%', flexShrink: 0,
      overflowX: 'auto', overflowY: 'hidden', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' },
    }}>
      {options.map((o) => {
        const on = o.value === value
        return (
          <ButtonBase key={o.value} role="radio" aria-checked={on} onClick={() => onChange(o.value)}
            sx={{
              position: 'relative', height: h, px: size === 'sm' ? 1.75 : 2.25, borderRadius: 999, fontWeight: 600, whiteSpace: 'nowrap',
              fontSize: size === 'sm' ? '0.85rem' : '0.95rem', color: on ? (dark ? tokens.ink : '#fff') : dark ? '#fff' : tokens.inkSoft,
              transition: 'color 200ms',
            }}>
            {on && (
              <motion.span layoutId={`seg-${id}`} transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
                style={{ position: 'absolute', inset: 0, borderRadius: 999, background: dark ? '#fff' : tokens.ink }} />
            )}
            <span style={{ position: 'relative' }}>{o.label}</span>
          </ButtonBase>
        )
      })}
    </Box>
  )
}

// Hand-drawn swoosh from the reference board; purely decorative.
export function Swoosh({ sx, color = tokens.lavenderDeep, width = 34 }) {
  return (
    <Box component="svg" viewBox="0 0 1200 400" fill="none" aria-hidden sx={{ position: 'absolute', pointerEvents: 'none', ...sx }}>
      <path d="M-20 380 C 200 330, 430 250, 520 120 C 560 60, 600 70, 585 150 C 560 290, 620 330, 720 280 C 820 230, 900 190, 1010 210 C 1080 222, 1060 300, 990 300 C 930 300, 960 230, 1220 190"
        stroke={color} strokeWidth={width} strokeLinecap="round" />
    </Box>
  )
}
