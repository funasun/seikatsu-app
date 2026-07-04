import { Link } from 'react-router-dom'
import { EVENTS } from '../content/events'

export default function EventsPage() {
  const deep = EVENTS.filter((e) => e.depth === 'deep')
  const rest = EVENTS.filter((e) => e.depth !== 'deep')

  return (
    <div>
      <h1 className="text-lg font-bold">困りごと・これからのこと</h1>
      <p className="mb-5 mt-1 text-sm text-stone-500">
        いまの状況に近いものを選ぶと、関係する制度をまとめて確認できます。
      </p>

      {deep.map((ev) => (
        <Link
          key={ev.id}
          to={`/flow/${ev.flowId}`}
          className="mb-5 block rounded-2xl bg-gradient-to-r from-red-500 to-orange-500 p-4 text-white shadow-md active:opacity-90"
        >
          <p className="text-xs font-bold text-red-100">いま困っている人へ</p>
          <p className="mt-1 text-base font-bold leading-snug">
            {ev.emoji} {ev.title}
          </p>
          <p className="mt-1 text-xs leading-snug text-red-100">{ev.catch} ›</p>
        </Link>
      ))}

      <div className="space-y-2">
        {rest.map((ev) => (
          <Link
            key={ev.id}
            to={`/event/${ev.id}`}
            className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm active:bg-stone-100"
          >
            <span className="text-2xl">{ev.emoji}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold leading-snug text-stone-800">
                {ev.title}
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-stone-500">{ev.catch}</span>
            </span>
            <span className="text-stone-300">›</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
