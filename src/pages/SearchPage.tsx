import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { TOPICS } from '../content/topics'
import { EVENTS } from '../content/events'
import { TopicRow } from '../components/ui'

const SUGGESTIONS = [
  'シフト減らされた',
  '辞めたい',
  '103万',
  '有給',
  '一人暮らし',
  '年金 20歳',
  'サブスク 解約',
  '怪しい勧誘',
]

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (m) => String.fromCharCode(m.charCodeAt(0) - 0x60))
    .replace(/\s+/g, ' ')
    .trim()
}

function matches(query: string, texts: string[]): boolean {
  const nq = normalize(query)
  const haystack = normalize(texts.join(' '))
  const words = nq.split(' ')
  if (words.every((w) => haystack.includes(w))) return true
  // ゆるい一致：「シフト勝手に減らされた」→「シフト減らされた」のような揺らぎを拾う
  const compact = nq.replace(/ /g, '')
  if (compact.length < 4) return false
  const grams: string[] = []
  for (let i = 0; i < compact.length - 1; i++) grams.push(compact.slice(i, i + 2))
  const hit = grams.filter((g) => haystack.includes(g)).length
  return hit / grams.length >= 0.6
}

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const query = q.trim()

  const { topicHits, eventHits } = useMemo(() => {
    if (!query) return { topicHits: [], eventHits: [] }
    return {
      topicHits: TOPICS.filter((t) => matches(query, [t.title, t.catch, ...t.tags])),
      eventHits: EVENTS.filter((e) => matches(query, [e.title, e.catch, ...e.tags])),
    }
  }, [query])

  const noHit = query && topicHits.length === 0 && eventHits.length === 0

  return (
    <div>
      <h1 className="mb-1 text-lg font-bold">さがす</h1>
      <p className="mb-4 text-sm text-stone-500">
        ふだんの言葉で大丈夫。法律用語を知らなくても探せます。
      </p>

      <input
        value={q}
        onChange={(e) => {
          setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })
        }}
        placeholder="例：シフト勝手に減らされた"
        autoFocus
        className="w-full rounded-full border border-stone-300 bg-white px-4 py-3 text-sm focus:border-brand-500 focus:outline-none"
      />

      {!query && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-bold text-stone-500">よくある検索</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setParams({ q: s }, { replace: true })}
                className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-600"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {eventHits.length > 0 && (
        <section className="mt-6">
          <p className="mb-2 text-xs font-bold tracking-widest text-stone-500">状況・困りごと</p>
          <div className="space-y-2">
            {eventHits.map((ev) => (
              <Link
                key={ev.id}
                to={ev.depth === 'deep' ? `/flow/${ev.flowId}` : `/event/${ev.id}`}
                className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm active:bg-stone-100"
              >
                <span className="text-2xl">{ev.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold leading-snug text-stone-800">
                    {ev.title}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-stone-500">
                    {ev.catch}
                  </span>
                </span>
                <span className="text-stone-300">›</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {topicHits.length > 0 && (
        <section className="mt-6">
          <p className="mb-2 text-xs font-bold tracking-widest text-stone-500">制度をまなぶ</p>
          <div className="space-y-2">
            {topicHits.map((t) => (
              <TopicRow
                key={t.id}
                to={`/topic/${t.id}`}
                title={t.title}
                sub={t.catch}
                category={t.category}
              />
            ))}
          </div>
        </section>
      )}

      {noHit && (
        <div className="mt-10 text-center text-sm text-stone-500">
          <p className="text-3xl">🔍</p>
          <p className="mt-3">見つかりませんでした。</p>
          <p className="mt-1 text-xs">
            別の言葉で試すか、消費者ホットライン「188」・労働条件相談ほっとライン「0120-811-610」などの窓口もあります。
          </p>
        </div>
      )}
    </div>
  )
}
