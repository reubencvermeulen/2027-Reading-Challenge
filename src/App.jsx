import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { GOALS, SHELVES, DISCOVERY, ALL_SHELVES, welibUrl } from './shelves'

export default function App() {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  if (!ready) return null
  return session ? <Home session={session} /> : <Login />
}

function Login() {
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState('')
  async function send(e) {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } })
    setMsg(error ? error.message : 'Check your email for a sign-in link.')
  }
  return (
    <main className="login">
      <h1>The 2027 Christian<br />Reading Challenge</h1>
      <p className="lede">Sign in with your email to keep your shelves.</p>
      <form onSubmit={send}>
        <input type="email" required placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <button>Email me a link</button>
      </form>
      {msg && <p className="msg">{msg}</p>}
    </main>
  )
}

function Home({ session }) {
  const uid = session.user.id
  const [goal, setGoal] = useState('avid')
  const [books, setBooks] = useState([])
  const [sugg, setSugg] = useState([])
  const [open, setOpen] = useState(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    (async () => {
      const [p, b, s] = await Promise.all([
        supabase.from('profiles').select('goal').maybeSingle(),
        supabase.from('books').select('*').order('created_at'),
        supabase.from('suggestions').select('*'),
      ])
      if (p.data) setGoal(p.data.goal)
      if (b.error) setErr(b.error.message)
      setBooks(b.data || []); setSugg(s.data || [])
    })()
  }, [])

  async function chooseGoal(g) {
    setGoal(g)
    const { error } = await supabase.from('profiles').upsert({ user_id: uid, goal: g })
    if (error) setErr(error.message)
  }
  async function save(book) {
    const q = book.id
      ? supabase.from('books').update(book).eq('id', book.id).select().single()
      : supabase.from('books').insert(book).select().single()
    const { data, error } = await q
    if (error) return setErr(error.message)
    setBooks(bs => book.id ? bs.map(x => x.id === data.id ? data : x) : [...bs, data])
  }
  async function remove(id) {
    const { error } = await supabase.from('books').delete().eq('id', id)
    if (error) return setErr(error.message)
    setBooks(bs => bs.filter(b => b.id !== id))
  }

  const g = GOALS[goal]
  const targetFor = key => (key === 'discovery' ? g.extra : g.per)
  const current = ALL_SHELVES.find(s => s.key === open)

  return (
    <div className="page">
      <header className="top">
        <div>
          <h1>The 2027 Christian<br />Reading Challenge</h1>
          <p className="lede">Choose your goal, then fill the shelves. Write the title of each book on a spine when you finish it.</p>
        </div>
        <div className="goals">
          {Object.entries(GOALS).map(([k, v]) => (
            <button key={k} className={'goal' + (k === goal ? ' on' : '')} style={{ '--c': v.color }} onClick={() => chooseGoal(k)}>
              <span className="gl">{v.label}</span>
              <span className="gn">{v.total}</span>
              <span className="gr">{v.rhythm}</span>
              {k === goal && <span className="gp">{books.length} of {v.total} read</span>}
            </button>
          ))}
        </div>
      </header>

      {err && <p className="err" onClick={() => setErr('')}>{err}</p>}

      {[...SHELVES, DISCOVERY].map(s => {
        const mine = books.filter(b => b.shelf === s.key)
        const slots = Math.max(targetFor(s.key), mine.length)
        return (
          <section key={s.key} className={'shelf' + (s.key === 'discovery' ? ' wide' : '')}>
            <button className="shelfhead" onClick={() => setOpen(s.key)}>
              <h2>{s.name}</h2>
              <p className="blurb">{s.blurb}</p>
              <span className="count">{Math.min(mine.length, targetFor(s.key))} of {targetFor(s.key)}</span>
            </button>
            <div className="books" onClick={() => setOpen(s.key)}>
              {Array.from({ length: slots }, (_, i) => {
                const b = mine[i]
                return (
                  <div key={i} className={'spine' + (b ? ' full' : '')} style={{ '--c': g.color, '--h': 150 + ((i * 37) % 5) * 9 + 'px' }}>
                    {b && <span>{b.title}</span>}
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}

      <footer><button className="link" onClick={() => supabase.auth.signOut()}>Sign out</button></footer>

      {current && (
        <Panel shelf={current} books={books.filter(b => b.shelf === current.key)}
          suggestions={sugg.filter(x => x.shelf === current.key)}
          onClose={() => setOpen(null)} onSave={save} onRemove={remove} />
      )}
    </div>
  )
}

function Panel({ shelf, books, suggestions, onClose, onSave, onRemove }) {
  const blank = { title: '', author: '', prompt: '', rating: 0, notes: '', finished_on: '' }
  const [form, setForm] = useState(blank)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function submit(e) {
    e.preventDefault()
    const row = { ...form, shelf: shelf.key, finished_on: form.finished_on || null, rating: form.rating || null, prompt: form.prompt || null }
    await onSave(row)
    setForm(blank)
  }

  return (
    <aside className="panel">
      <button className="close" onClick={onClose} aria-label="Close">×</button>
      <h2>{shelf.name}</h2>
      <p className="blurb">{shelf.blurb}</p>

      <h3>{form.id ? 'Edit book' : 'Add a book you finished'}</h3>
      <form onSubmit={submit}>
        <input required placeholder="Title" value={form.title} onChange={e => set('title', e.target.value)} />
        <input placeholder="Author" value={form.author || ''} onChange={e => set('author', e.target.value)} />
        <select value={form.prompt || ''} onChange={e => set('prompt', e.target.value)}>
          <option value="">Prompt (optional)</option>
          {shelf.prompts.map(p => <option key={p}>{p}</option>)}
        </select>
        <input type="date" value={form.finished_on || ''} onChange={e => set('finished_on', e.target.value)} />
        <div className="stars" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map(n => (
            <button type="button" key={n} className={n <= form.rating ? 'on' : ''} onClick={() => set('rating', n === form.rating ? 0 : n)} aria-label={`${n} stars`}>★</button>
          ))}
        </div>
        <textarea rows="4" placeholder="Notes" value={form.notes || ''} onChange={e => set('notes', e.target.value)} />
        <div className="row">
          <button>{form.id ? 'Save changes' : 'Add to shelf'}</button>
          {form.id && <button type="button" className="link" onClick={() => setForm(blank)}>Cancel</button>}
        </div>
      </form>

      <h3>On this shelf</h3>
      {books.length === 0 && <p className="empty">Nothing here yet. Add your first book above.</p>}
      {books.map(b => (
        <article key={b.id} className="entry">
          <strong>{b.title}</strong>{b.author && <span> by {b.author}</span>}
          <div className="rate">{'★'.repeat(b.rating || 0)}{'☆'.repeat(5 - (b.rating || 0))}{b.finished_on && <em> · {b.finished_on}</em>}</div>
          {b.prompt && <div className="tag">{b.prompt}</div>}
          {b.notes && <p>{b.notes}</p>}
          <div className="row">
            <button className="link" onClick={() => setForm({ ...b })}>Edit</button>
            <button className="link" onClick={() => confirm('Delete this book?') && onRemove(b.id)}>Delete</button>
          </div>
        </article>
      ))}

      <h3>Suggestions</h3>
      {suggestions.length === 0 && <p className="empty">No suggestions loaded for this shelf yet.</p>}
      {suggestions.map(x => (
        <article key={x.id} className="entry">
          <strong>{x.title}</strong>{x.author && <span> by {x.author}</span>}
          {x.note && <p>{x.note}</p>}
          <div className="row">
            <a href={welibUrl(x.title, x.author)} target="_blank" rel="noreferrer">Find on welib</a>
            {x.source_url && <a href={x.source_url} target="_blank" rel="noreferrer">Source</a>}
            <button className="link" onClick={() => setForm({ ...blank, title: x.title, author: x.author || '' })}>Mark as read</button>
          </div>
        </article>
      ))}
    </aside>
  )
}
