export const GOALS = {
  light:     { label: 'Light',     total: 13,  per: 1,  extra: 6,  rhythm: 'A book every 4 weeks', color: '#2bb5e8' },
  avid:      { label: 'Avid',      total: 26,  per: 3,  extra: 5,  rhythm: 'A book every 2 weeks', color: '#f26b4e' },
  committed: { label: 'Committed', total: 52,  per: 6,  extra: 10, rhythm: 'A book every week',    color: '#f2b630' },
  obsessed:  { label: 'Obsessed',  total: 104, per: 12, extra: 20, rhythm: 'Two books every week', color: '#e8467c' },
}

export const SHELVES = [
  { key: 'bible', name: 'Bible & Doctrine', blurb: 'Scripture, theology, and the doctrine of the church.',
    prompts: ['A commentary on a book of the Bible', 'A book about the Bible', 'A book about theology', 'A book with “gospel” in the title or subtitle', 'A book about apologetics or worldview'] },
  { key: 'faith', name: 'Faith & Practice', blurb: 'Prayer, holiness, the church, and ordinary Christian living.',
    prompts: ['A book about Christian living', 'A book about prayer', 'A book about spiritual disciplines', 'A book about suffering', 'A book about the local church'] },
  { key: 'people', name: 'People & Stories', blurb: 'Biography, memoir, and fiction.',
    prompts: ['A biography of a Christian', 'A book by or about a missionary', 'A memoir or autobiography', 'A classic novel', 'A Christian novel'] },
  { key: 'history', name: 'History & Ideas', blurb: 'Church history, general history, and big ideas.',
    prompts: ['A book about church history', 'A book written by a Puritan', 'A book about the Reformation', 'A book about a historic figure or event', 'A book about a current issue'] },
  { key: 'world', name: 'World & Nature', blurb: 'Creation, science, and places near and far.',
    prompts: ['A book about the natural world', 'A book about science', 'A book about animals', 'A book about a city, country, or region', 'A book about astronomy'] },
  { key: 'home', name: 'Home & Work', blurb: 'Marriage, family, friendship, vocation, and money.',
    prompts: ['A book about marriage', 'A book about parenting', 'A book about friendship', 'A book about money or generosity', 'A book about work or productivity'] },
  { key: 'beauty', name: 'Beauty & Making', blurb: 'Poetry, art, music, words, and craft.',
    prompts: ['A book of poetry', 'A book about art or music', 'A play', 'A book about writing or language', 'A graphic novel'] },
]

export const DISCOVERY = { key: 'discovery', name: 'Discovery & Delight', blurb: 'Yours to fill as you see fit.', prompts: [
  'a book from a theological viewpoint you disagree with', 'a devotional book', 'a mystery or detective novel', 'a biography of a world leader', 'a book set in a country that is not your own', 'a book about leadership', 'a book you own but have never read', 'a book of 100 pages or less', 'a book about preaching', 'a book about evangelism', 'a book by C.S. Lewis or J.R.R. Tolkien', 'a book about philosophy', 'a book about sports or an athlete', 'a book a friend recommends', 'a book you have read before', 'a book about joy or happiness', 'a book based on a true story', 'a book by someone from a different continent than you', 'a book about business', 'a book of photographs', 'a book more than 100 years old', 'a book recommended by a family member', 'a book about sin', 'a novel that won a prize', 'a book about revival', 'a book about aging or retirement', 'a humorous book', 'a book by an author you have never read before', 'a book about holiness or sanctification', 'a book by or about a martyr', 'a book published in 2027', 'a book from a “best of 2026” list', 'a book whose title comes from a Bible verse', 'a book about adoption or foster care', 'a book you started but never finished', 'a book on a bestseller list', 'a book about Christianity and Islam', 'a book by or about the church fathers', 'a book for children or teens', 'a book with at least 400 pages', 'an author’s first book', 'a book your pastor recommends', 'a book by your favorite author', 'a book you don’t want to read but think you should',
] }

export const ALL_SHELVES = [...SHELVES, DISCOVERY]

// NOTE: confirm this search path in your browser and adjust if welib.gl uses a different one.
export const welibUrl = (title, author = '') =>
  `https://welib.gl/search?q=${encodeURIComponent(`${title} ${author}`.trim())}`
