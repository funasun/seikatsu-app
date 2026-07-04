import { useParams } from 'react-router-dom'
import { getEvent } from '../content/events'
import { getTopic } from '../content/topics'
import { TopicRow } from '../components/ui'
import NotFound from './NotFound'

export default function EventPage() {
  const { id } = useParams()
  const event = id ? getEvent(id) : undefined
  if (!event) return <NotFound />

  return (
    <div>
      <p className="text-3xl">{event.emoji}</p>
      <h1 className="mt-2 text-xl font-bold leading-snug">{event.title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-stone-600">{event.catch}</p>

      <section className="mt-6">
        <p className="mb-3 text-xs font-bold tracking-widest text-stone-500">
          この状況で確認したいこと（上から順に）
        </p>
        <ol className="space-y-2">
          {event.topicIds.map((tid, i) => {
            const t = getTopic(tid)
            if (!t) return null
            return (
              <li key={tid} className="flex items-start gap-2">
                <span className="mt-3 flex size-6 shrink-0 items-center justify-center rounded-full bg-stone-200 text-xs font-bold text-stone-600">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <TopicRow to={`/topic/${tid}`} title={t.title} sub={t.catch} category={t.category} />
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
