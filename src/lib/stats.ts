export function stats(text: string, tokens: number) {
  const chars = [...text].length
  return {
    Tokens: tokens,
    Words: text.trim() ? text.trim().split(/\s+/).length : 0,
    Characters: chars,
    'Without spaces': [...text.replace(/\s/g, '')].length,
    Lines: text ? text.split('\n').length : 0,
    'UTF-8 bytes': new TextEncoder().encode(text).length,
    'Chars per token': tokens ? +(chars / tokens).toFixed(2) : 0,
  }
}
export const saving = (before: number, after: number) => ({
  saved: before - after,
  percent: before ? +(((before - after) / before) * 100).toFixed(1) : 0,
})
