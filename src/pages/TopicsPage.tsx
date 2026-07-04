import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { CATEGORIES, TOPICS } from '../content/topics'
import { TopicRow } from '../components/ui'

export default function TopicsPage() {
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return (
    <div>
      <h1 className="text-lg font-bold">まなぶ</h1>
      <p className="mb-6 mt-1 text-sm text-stone-500">
        3つの領域から、知りたい制度を選んでください。
      </p>
      {CATEGORIES.map((cat) => (
        <section key={cat.id} id={cat.id} className="mb-8 scroll-mt-16">
          <div className="mb-3">
            <h2 className="text-base font-bold text-stone-800">
              {cat.emoji} {cat.name}
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">{cat.description}</p>
          </div>
          <div className="space-y-2">
            {TOPICS.filter((t) => t.category === cat.id).map((t) => (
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
      ))}
    </div>
  )
}
