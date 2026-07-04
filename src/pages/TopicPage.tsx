import { Link, useParams } from 'react-router-dom'
import { getCategory, getTopic } from '../content/topics'
import type { Section } from '../content/types'
import { Card, CatChip, SourceList, TermList } from '../components/ui'
import { useLevel } from '../lib/level'
import NotFound from './NotFound'

export default function TopicPage() {
  const { id } = useParams()
  const { level } = useLevel()
  const topic = id ? getTopic(id) : undefined
  if (!topic) return <NotFound />
  const cat = getCategory(topic.category)

  return (
    <article>
      {cat && <CatChip category={topic.category} name={`${cat.emoji} ${cat.name}`} />}
      <h1 className="mt-2 text-xl font-bold leading-snug">{topic.title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-stone-600">{topic.catch}</p>

      <Card className="mt-5 border-brand-200 bg-brand-50">
        <h2 className="mb-2 text-sm font-bold text-brand-800">✅ 確認すべき点</h2>
        <ul className="space-y-2">
          {topic.checkpoints.map((c) => (
            <li key={c} className="flex gap-2 text-sm leading-snug">
              <span className="shrink-0 text-brand-600">□</span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </Card>

      {level === 'easy' ? (
        // やさしい：まずチェックリストだけ。説明を読みたい人だけ開く
        <details className="group mt-5 rounded-2xl border border-stone-200 bg-white shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between p-4 text-sm font-bold text-stone-700 [&::-webkit-details-marker]:hidden">
            くわしい説明を見る
            <span className="text-stone-400 transition-transform group-open:rotate-90">›</span>
          </summary>
          <div className="space-y-6 border-t border-stone-100 p-4">
            {topic.sections.map((sec) => (
              <TopicSection key={sec.heading} sec={sec} />
            ))}
          </div>
        </details>
      ) : (
        <div className="mt-6 space-y-6">
          {topic.sections.map((sec) => (
            <TopicSection key={sec.heading} sec={sec} />
          ))}
        </div>
      )}

      {topic.related && topic.related.length > 0 && (
        <div className="mt-8">
          <p className="mb-2 text-xs font-bold tracking-widest text-stone-500">あわせて確認</p>
          <div className="flex flex-wrap gap-2">
            {topic.related.map((rid) => {
              const rt = getTopic(rid)
              if (!rt) return null
              return (
                <Link
                  key={rid}
                  to={`/topic/${rid}`}
                  className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-bold text-brand-700 active:bg-brand-50"
                >
                  {rt.title} ›
                </Link>
              )
            })}
          </div>
        </div>
      )}

      <SourceList sources={topic.sources} updated={topic.updated} />

      <p className="mt-4 text-xs leading-relaxed text-stone-400">
        ※ 一般的な説明であり、個別のケースの判断はできません。金額や条件は変わることがあるため、最新の一次情報を確認してください。
      </p>
    </article>
  )
}

function TopicSection({ sec }: { sec: Section }) {
  return (
    <section>
      <h2 className="mb-2 border-l-4 border-brand-500 pl-2 text-base font-bold text-stone-800">
        {sec.heading}
      </h2>
      <ul className="space-y-2">
        {sec.points.map((p) => (
          <li key={p} className="flex gap-2 text-sm leading-relaxed text-stone-700">
            <span className="mt-0.5 shrink-0 text-brand-500">●</span>
            <span>{p}</span>
          </li>
        ))}
      </ul>
      {sec.terms && <TermList terms={sec.terms} />}
    </section>
  )
}
