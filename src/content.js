// Parses the team's lesson doc (src/lessons.md) so the writers keep editing markdown, not code.
// ponytail: line-based parser tied to this doc's layout; swap for a CMS/JSON export when the doc format changes.

export const AGES = [
  { key: 'ประถม', label: 'ประถม (ป.1–6)' },
  { key: 'วัยรุ่น', label: 'วัยรุ่น (ม.1–6)' },
  { key: 'วัยทำงาน', label: 'วัยทำงาน / นักศึกษา' },
]
export const UNITS = {
  T: { id: 'T', title: 'คุยกับ AI', en: 'Talking to AI', color: 'primary' },
  S: { id: 'S', title: 'ปลอดภัยและเชื่อถือได้', en: 'Safety & trust', color: 'secondary' },
}

const clean = (s) => s.replace(/\\(.)/g, '$1').replace(/\*\*/g, '').trim()
const ageOf = (s) => AGES.find((a) => s.includes(a.key))?.key

// "ก) a ข) b ค) c" | "ถูก / ผิด" | "เขียนเอง" → [{key,text}]
export function splitChoices(raw) {
  const tf = raw.match(/^(ถูก|True)\s*\/\s*(ผิด|False)$/)
  if (tf) return [{ key: tf[1], text: tf[1] }, { key: tf[2], text: tf[2] }]
  const parts = raw.split(/(?:^|\s+)([กขคง])\)\s*/).slice(1)
  const out = []
  for (let i = 0; i < parts.length; i += 2) out.push({ key: parts[i], text: parts[i + 1].trim() })
  return out // empty → free-writing question
}

function row(line, header) {
  const cells = line.split('|').slice(1, -1).map(clean)
  const get = (name) => cells[header.findIndex((h) => h.startsWith(name))] ?? ''
  const tags = get('บทที่ใช้')
  return {
    n: Number(cells[0]),
    q: get('คำถาม'),
    choices: splitChoices(get('ตัวเลือก')),
    answer: get('คำตอบ'),
    tags: tags ? tags.split(/\s+/) : [],
    critical: get('ระดับ') === 'Critical',
    why: get('เพราะ'),
    model: get('ตัวอย่างคำตอบ'), // Prompt Gym: the model answer shown next to the learner's
    rubric: get('เกณฑ์').split(/\s+\/\s+/).filter(Boolean), // Prompt Gym: its own 4 checks; empty → the default 4
  }
}

export function parse(md) {
  const lessons = {}
  const posttests = { T: {}, S: {} }
  let mode = 'lessons' // lessons | post-T | post-S | stop
  let lesson, age, step, header, postAge

  for (const raw of md.split(/\r?\n/)) {
    const line = raw.trim()
    if (line.startsWith('# ')) {
      if (/^# Post test/.test(line)) mode = 'post-T'
      else if (/^# Safety post test/.test(line)) mode = 'post-S'
      else if (/^# (กติการะบบ|รายการรูป)/.test(line)) mode = 'stop'
      else if (/^# Safety & trust/.test(line)) mode = 'lessons'
      lesson = age = step = null // a top-level heading ends the previous lesson's last step
      continue
    }
    if (mode === 'stop') continue

    if (mode.startsWith('post')) {
      if (line.startsWith('## ')) postAge = ageOf(line)
      else if (line.startsWith('| ข้อ')) header = line.split('|').slice(1, -1).map(clean)
      else if (/^\| \d+ \|/.test(line) && postAge) (posttests[mode.at(-1)][postAge] ??= []).push(row(line, header))
      continue
    }

    let m
    if ((m = line.match(/^## ([TS]\d) (.+?) \((.+)\)$/))) {
      lesson = lessons[m[1]] = { id: m[1], unit: m[1][0], title: clean(m[2]), en: m[3], goal: '', idea: '', ages: {} }
      age = step = null
    } else if (!lesson) continue
    else if ((m = line.match(/^\*\*เป้าหมาย:\*\*\s*(.*)/))) lesson.goal = clean(m[1])
    else if ((m = line.match(/^\*\*แนวคิดหลัก:\*\*\s*(.*)/))) lesson.idea = clean(m[1])
    else if (line.startsWith('### ')) {
      age = ageOf(line)
      lesson.ages[age] = { steps: [], quiz: [] }
      step = null
    } else if (age && (m = line.match(/^\*\*(\d) (.+?):\*\*\s*(.*)$/))) {
      step = { n: Number(m[1]), label: clean(m[2]), lines: m[3] ? [clean(m[3])] : [] }
      lesson.ages[age].steps.push(step)
    } else if (age && line.startsWith('| ข้อ')) header = line.split('|').slice(1, -1).map(clean)
    else if (age && /^\| \d+ \|/.test(line)) lesson.ages[age].quiz.push(row(line, header))
    // A Prompt Gym's model answer (" || " separates follow-up messages) and optional own 4-check rubric
    else if (step && (m = line.match(/^\*\*ตัวอย่างคำตอบ:\*\*\s*(.*)/))) step.model = clean(m[1]).split(/\s*\|\|\s*/).join('\n')
    else if (step && (m = line.match(/^\*\*เกณฑ์:\*\*\s*(.*)/))) step.rubric = clean(m[1]).split(/\s+\/\s+/).filter(Boolean)
    // "> " lines under a step are exercise material shown in a box; "> **…**" is a heading inside it
    else if (step && line.startsWith('>')) (step.material ??= []).push({ head: /^>\s*\*\*.+\*\*$/.test(line), text: clean(line.slice(1)) })
    else if (step && line && !line.startsWith('|')) step.lines.push(clean(line.replace(/^\*\s+/, '• ')))
  }
  return { lessons, posttests }
}

// "[รูป IMG-01 ถึง IMG-05]" / "[เสียง AUD-03]" → asset file names
export function mediaIn(text) {
  const out = []
  for (const [, body] of text.matchAll(/\[(?:รูป|เสียง) ([^\]]+)\]/g)) {
    const r = body.match(/(IMG|AUD)-(\d+) ถึง (?:IMG|AUD)-(\d+)/)
    if (r) for (let i = +r[2]; i <= +r[3]; i++) out.push(`${r[1]}-${String(i).padStart(2, '0')}`)
    else out.push(...(body.match(/(IMG|AUD)-\d+/g) ?? []))
  }
  return out
}
export const stripMedia = (t) => t.replace(/\[(?:รูป|เสียง) [^\]]+\]\s*/g, '').trim()

// "label: rest" → ['label', 'rest'] when a line opens with a short label; the label is shown in bold.
export function splitLabel(text, max = 40) {
  const m = text.match(new RegExp(`^((?:\\(\\d\\)\\s*)?[^:"“”→]{2,${max}}):\\s+(.*)$`))
  return m ? [m[1], m[2]] : null
}
