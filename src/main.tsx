import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import type { Tiktoken } from 'js-tiktoken/lite'
import { Moon, Scissors, Sun, Wand2 } from 'lucide-react'
import { optimize, type Level } from './lib/optimizer'
import { saving, stats } from './lib/stats'
import './index.css'

const loaders = {
  o200k_base: () => import('js-tiktoken/ranks/o200k_base'),
  cl100k_base: () => import('js-tiktoken/ranks/cl100k_base'),
}
type Name = keyof typeof loaders
const ids = (e: Tiktoken, s: string) => e.encode(s, [], [])

function Copy({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [msg, setMsg] = useState('')
  return <button disabled={!text} onClick={() => navigator.clipboard.writeText(text)
    .then(() => setMsg('Copied'), () => setMsg('Copy failed'))
    .finally(() => setTimeout(() => setMsg(''), 1500))}>{msg || label}</button>
}
function save(name: string, body: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }))
  a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

function Tokenizer({ enc, name }: { enc: Tiktoken; name: Name }) {
  const [text, setText] = useState('Hello, how are you? 😀')
  const [sel, setSel] = useState<number | null>(null)
  const list = ids(enc, text)
  const tokens = list.map((id, i) => {
    const raw = enc.decode([id])
    return { index: i, id, text: raw, partial: raw.includes('\uFFFD') && !text.includes('\uFFFD') }
  })
  const s = stats(text, list.length)
  const show = (t: string) => t.replace(/ /g, '·').replace(/\n/g, '↵\n').replace(/\t/g, '→')
  const cur = sel === null ? undefined : tokens[sel]
  return <>
    <h2>Tokenizer</h2>
    <textarea aria-label="Text to tokenize" rows={7} value={text} onChange={e => { setText(e.target.value); setSel(null) }} />
    <div className="row"><button onClick={() => setText('')}>Clear</button><Copy text={text} label="Copy text" />
      <Copy text={JSON.stringify(tokens.map(t => t.text))} label="Copy tokens" />
      <Copy text={list.join(', ')} label="Copy IDs" />
      <button onClick={() => save('statistics.csv', 'metric,value\n' + Object.entries(s).map(r => r.join(',')).join('\n'))}>Export CSV</button>
      <button onClick={() => save('tokens.json', JSON.stringify({ encoding: name, tokens }, null, 2))}>Export JSON</button></div>
    <div className="grid3">{Object.entries(s).map(([k, v]) => <div className="card" key={k}><b className="text-2xl">{v}</b><div className="muted">{k}</div></div>)}</div>
    <h2>Tokens ({name})</h2>
    <div className="card flex flex-wrap gap-1">{tokens.length ? tokens.slice(0, 2000).map(t =>
      <button className="chip" key={t.index} onClick={() => setSel(t.index)}>{t.partial ? '◌ bytes' : show(t.text)}</button>) : 'Type or paste text to see its tokens.'}</div>
    {tokens.length > 2000 && <p className="muted">Showing the first 2000 tokens. Counts and exports include all of them.</p>}
    {cur && <div className="card row">Index {cur.index}, ID {cur.id}, {cur.partial ? 'part of a multi-byte character' : JSON.stringify(cur.text)}
      {!cur.partial && <Copy text={cur.text} label="Copy token" />}<Copy text={String(cur.id)} label="Copy ID" /></div>}
  </>
}

const levels: Level[] = ['Light', 'Balanced', 'Maximum']
function Optimizer({ enc, name }: { enc: Tiktoken; name: Name }) {
  const [text, setText] = useState('')
  const [base, setBase] = useState('')
  const [out, setOut] = useState<string[]>([])
  const [editing, setEditing] = useState(-1)
  const all = [base, ...out].map(t => stats(t, ids(enc, t).length))
  const report = [`Encoding: ${name}`, ...[base, ...out].map((t, i) =>
    `\n## ${['Original', ...levels][i]} (${all[i].Tokens} tokens)\n${t}`)].join('\n')
  const now = saving(all[0].Tokens, ids(enc, text).length)
  return <>
    <h2>Prompt Optimizer</h2>
    <p className="muted">Local rules for English prompts, not AI. Code, quoted text and links stay unchanged. Read each result before using it.</p>
    <textarea aria-label="Your prompt" rows={7} value={text} onChange={e => setText(e.target.value)} placeholder="Paste your prompt here" />
    <div className="row">
      <button disabled={!text.trim()} onClick={() => { setBase(text); setOut(levels.map(l => optimize(text, l))) }}>Optimize</button>
      <Copy text={text} label="Copy prompt" />
      {base && base !== text && <><button onClick={() => setText(base)}>Restore original</button>
        <span>Editor vs original: {now.saved} tokens saved ({now.percent}%)</span></>}
    </div>
    {out.length > 0 && <>
      <div className="grid3">{out.map((t, i) => { const s = all[i + 1], d = saving(all[0].Tokens, s.Tokens); return <div className="card" key={i}>
        <h2>{levels[i]}</h2>
        <textarea aria-label={levels[i] + ' result'} rows={7} readOnly={editing !== i} value={t} onChange={e => setOut(out.map((o, j) => j === i ? e.target.value : o))} />
        <p>{s.Tokens} tokens, {s.Words} words, {s.Characters} characters<br />{d.saved} tokens saved ({d.percent}%)</p>
        {t === base && <p className="muted">No safe change found, so this is your original.</p>}
        <div className="row"><Copy text={t} /><button onClick={() => setEditing(editing === i ? -1 : i)}>{editing === i ? 'Done' : 'Edit'}</button><button onClick={() => setText(t)}>Use this prompt</button></div>
      </div> })}</div>
      <div className="card overflow-x-auto mt-4"><table className="w-full"><thead><tr><th>Metric</th><th>Original</th>{levels.map(l => <th key={l}>{l}</th>)}</tr></thead><tbody>
        {(['Tokens', 'Words', 'Characters'] as const).map(k => <tr key={k}><th>{k}</th>{all.map((s, i) => <td key={i}>{s[k]}</td>)}</tr>)}
        <tr><th>Tokens saved</th>{all.map((s, i) => <td key={i}>{i ? saving(all[0].Tokens, s.Tokens).saved : '—'}</td>)}</tr>
        <tr><th>Reduction %</th>{all.map((s, i) => <td key={i}>{i ? saving(all[0].Tokens, s.Tokens).percent : '—'}</td>)}</tr>
      </tbody></table></div>
      <div className="row"><button onClick={() => save('comparison.txt', report)}>Download report</button></div>
    </>}
  </>
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const flip = () => {
    const theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* storage blocked */ }
    setDark(!dark)
  }
  return <button onClick={flip} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
}

const pages = [['', 'Home'], ['tokenizer', 'Tokenizer'], ['optimizer', 'Prompt Optimizer'], ['about', 'About']]
function App() {
  const [page, setPage] = useState(location.hash.slice(1))
  const [name, setName] = useState<Name>('o200k_base')
  const [loaded, setLoaded] = useState<{ name: Name; enc: Tiktoken }>()
  const [error, setError] = useState('')
  useEffect(() => { const f = () => setPage(location.hash.slice(1)); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  useEffect(() => {
    let live = true; setError('')
    Promise.all([import('js-tiktoken/lite'), loaders[name]()])
      .then(([lib, r]) => live && setLoaded({ name, enc: new lib.Tiktoken(r.default) }))
      .catch(() => live && setError('The tokenizer did not load. Reload the page.'))
    return () => { live = false }
  }, [name])
  const tool = page === 'tokenizer' || page === 'optimizer'
  return <>
    <header className="top"><nav className="row max-w-5xl mx-auto px-4">
      <a href="#" className="mr-auto flex items-center gap-2"><img src="/logo.png" alt="" width="56" height="56" /><b className="text-xl">USELESS</b></a>
      {pages.map(([h, l]) => <a key={h} href={'#' + h} aria-current={page === h ? 'page' : undefined} className={page === h ? 'btn' : 'px-2'}>{l}</a>)}
      <ThemeToggle />
    </nav></header>
    <main>
      {tool && <label className="row">Tokenizer encoding
        <select className="!w-auto" value={name} onChange={e => setName(e.target.value as Name)}>{Object.keys(loaders).map(n => <option key={n}>{n}</option>)}</select>
        <span className="muted">Other models may count differently.</span></label>}
      {tool && (error ? <p role="alert">{error}</p> : !loaded ? <p>Loading tokenizer…</p> : null)}
      {loaded && <>
        <div hidden={page !== 'tokenizer'}><Tokenizer {...loaded} /></div>
        <div hidden={page !== 'optimizer'}><Optimizer {...loaded} /></div></>}
      {page === 'about' && <>
        <h2>What USELESS does</h2><p>It shows how text splits into tokens and offers three shorter versions of a prompt.</p>
        <h2>Tokens and why they matter</h2><p>A token is a chunk of text a model reads: a word, part of a word, a space or punctuation. Context limits and API prices are counted in tokens.</p>
        <h2>How optimizing works</h2><p>Fixed rules remove filler and repeated sentences. Fewer tokens does not guarantee a better answer.</p>
        <h2>Privacy</h2><p>Your text is processed in your browser. It is not sent anywhere or stored, and there are no analytics.</p></>}
      {!page && <><h1>Make Every Token Count.</h1>
        <p>Understand how AI reads your text, visualize token usage, and optimize your prompts with fewer unnecessary tokens.</p>
        {loaded && <p aria-label="The headline split into tokens">{ids(loaded.enc, 'Make Every Token Count.').map((id, i) => <span className="chip mr-1" key={i}>{loaded.enc.decode([id])}</span>)}</p>}
        <div className="grid3 mt-6">
          <a className="card" href="#tokenizer"><Scissors /><h2>Tokenizer</h2><p>See each token and its ID.</p></a>
          <a className="card" href="#optimizer"><Wand2 /><h2>Prompt Optimizer</h2><p>Compare three shorter versions.</p></a></div></>}
    </main>
  </>
}
createRoot(document.getElementById('root')!).render(<App />)
