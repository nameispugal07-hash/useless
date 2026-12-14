export type Level = 'Light' | 'Balanced' | 'Maximum'
type Rule = [RegExp, string]
const light: Rule[] = [
  [/\b(?:can|could|would) you (?:please |kindly )?/gi, ''],
  [/\b(?:please|kindly) /gi, ''],
  [/\bin order to\b/gi, 'to'],
  [/\bdue to the fact that\b/gi, 'because'],
  [/\bat this point in time\b/gi, 'now'],
]
const balanced: Rule[] = [
  [/\bI (?:would like|want|need) you to /gi, ''],
  [/\bin the event that\b/gi, 'if'],
  [/\bfor the purpose of\b/gi, 'for'],
  [/\bis able to\b/gi, 'can'],
  [/\ba large number of\b/gi, 'many'],
  [/\b(?:basically|actually) /gi, ''],
]
const maximum: Rule[] = [
  [/\b(?:thank you|thanks)(?: in advance| so much)?[.!]?/gi, ''],
  [/\bas well as\b/gi, 'and'],
  [/\b(?:a|an|the) (?!(?:and|or|is)\b)(?=[a-z])/g, ''],
]
// code, quotes and URLs are never rewritten
const KEEP = /```[\s\S]*?(?:```|$)|`[^`\n]*`|"[^"\n]*"|“[^”]*”|https?:\/\/\S+/g

function dedupe(text: string) {
  const seen = new Set<string>()
  return text.split('\n').map(line => {
    const parts = line.split(/(?<=[.!?])\s+/)
    const kept = parts.filter(s => {
      const k = s.trim().toLowerCase()
      if (k.length < 15 || k.includes('\u0000')) return true
      if (seen.has(k)) return false
      seen.add(k); return true
    })
    return kept.length === parts.length ? line : kept.join(' ')
  }).join('\n')
}

export function optimize(input: string, level: Level): string {
  const saved: string[] = []
  let t = input.replace(KEEP, m => `\u0000${saved.push(m) - 1}\u0000`)
  const rules = [...light, ...(level !== 'Light' ? balanced : []), ...(level === 'Maximum' ? maximum : [])]
  for (const [re, to] of rules) t = t.replace(re, to)
  if (level !== 'Light') t = dedupe(t)
  t = t.replace(/(\S)[ \t]{2,}/g, '$1 ').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim()
  t = t.replace(/(^|[.!?]\s+)([a-z])/g, (_, a, b) => a + b.toUpperCase())
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => saved[+i])
}
