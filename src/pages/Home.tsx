import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { buildPlan, loadProfile, profileSummary, type Level, type PlanItem } from '../content/personal'
import { useLevel } from '../lib/level'

export default function Home() {
  const [profile] = useState(loadProfile)
  return profile ? <PlanView profile={profile} /> : <Welcome />
}

/** 初回：やることは1つだけ */
function Welcome() {
  return (
    <div className="pt-8 text-center">
      <p className="text-5xl">🧭</p>
      <h1 className="mt-4 text-2xl font-bold leading-snug text-stone-900">
        自分が払うお金と
        <br />
        やることがわかる
      </h1>
      <p className="mt-3 text-sm text-stone-500">
        5つの質問に答えるだけ。関係あるものだけ表示します。
      </p>

      <Link
        to="/start"
        className="mt-8 block rounded-2xl bg-brand-600 p-5 shadow-md active:bg-brand-700"
      >
        <span className="block text-lg font-bold text-white">はじめる</span>
        <span className="mt-1 block text-xs text-brand-100">30秒で終わります</span>
      </Link>

      <Link
        to="/flow/quit-baito"
        className="mt-3 block rounded-2xl border-2 border-red-200 bg-red-50 p-4 active:bg-red-100"
      >
        <span className="block text-base font-bold text-red-700">🆘 バイトで困ってる</span>
        <span className="mt-0.5 block text-xs text-red-500">急ぎの人はこちら ›</span>
      </Link>
    </div>
  )
}

/** 診断済み：あなた専用。読まずに「見て」わかる形 */
function PlanView({ profile }: { profile: NonNullable<ReturnType<typeof loadProfile>> }) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const { level } = useLevel()
  const plan = buildPlan(profile)

  const gridCls = level === 'easy' ? 'grid grid-cols-2 gap-2' : 'space-y-2'

  return (
    <div>
      <h1 className="text-xl font-bold leading-snug text-stone-900">あなたのリスト</h1>
      <p className="mt-1 text-sm text-stone-500">
        診断の答えをもとに、関係あるものだけ表示しています。
      </p>

      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-stone-100 px-3 py-2">
        <p className="min-w-0 truncate text-xs text-stone-600">{profileSummary(profile)}</p>
        <Link to="/start" className="shrink-0 text-xs font-bold text-brand-700">
          変更
        </Link>
      </div>

      <Link
        to="/flow/quit-baito"
        className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 active:bg-red-100"
      >
        <span className="text-lg">🆘</span>
        <span className="flex-1 text-sm font-bold text-red-700">バイトで困ってる</span>
        <span className="text-red-300">›</span>
      </Link>

      {plan.map((sec) => {
        const active = sec.items.filter((i) => i.relevance === 'now' || i.relevance === 'cond')
        const inactive = sec.items.filter((i) => i.relevance === 'later' || i.relevance === 'no')
        return (
          <section key={sec.id} className="mt-8">
            <h2 className="text-lg font-bold text-stone-900">
              {sec.emoji} {sec.title}
            </h2>
            {active.length > 0 ? (
              <div className={`mt-3 ${gridCls}`}>
                {active.map((item) => (
                  <PlanCard key={item.id} item={item} level={level} />
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-2xl border border-dashed border-stone-300 bg-white p-4 text-center text-sm text-stone-500">
                今はありません 🙆
              </p>
            )}
            {sec.id === 'money' && (
              <Link
                to="/sim/tax"
                className="mt-2 flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3 py-3 active:bg-brand-100"
              >
                <span className="text-lg">🧮</span>
                <span className="flex-1 text-sm font-bold text-brand-800">
                  いくら払うか計算してみる
                </span>
                <span className="text-brand-300">›</span>
              </Link>
            )}
            {inactive.length > 0 && (
              <details className="group mt-2">
                <summary className="flex cursor-pointer list-none items-center gap-1 rounded-xl px-2 py-2 text-sm text-stone-400 [&::-webkit-details-marker]:hidden">
                  <span className="transition-transform group-open:rotate-90">›</span>
                  今は関係ないもの（{inactive.length}）
                </summary>
                <div className={`mt-1 ${gridCls}`}>
                  {inactive.map((item) => (
                    <PlanCard key={item.id} item={item} level={level} muted />
                  ))}
                </div>
              </details>
            )}
          </section>
        )
      })}

      <section className="mt-10">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search')
          }}
        >
          <div className="flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-3 shadow-sm">
            <span className="text-stone-400">🔍</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="キーワードで探す"
              className="w-full bg-transparent text-sm placeholder:text-stone-400 focus:outline-none"
            />
          </div>
        </form>
      </section>

      <Link
        to="/feedback"
        className="mt-4 flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-3 shadow-sm active:bg-stone-100"
      >
        <span className="text-lg">📮</span>
        <span className="flex-1 text-sm font-bold text-stone-700">
          解説してほしいことをリクエスト
        </span>
        <span className="text-stone-300">›</span>
      </Link>
    </div>
  )
}

function PlanCard({
  item,
  level,
  muted = false,
}: {
  item: PlanItem
  level: Level
  muted?: boolean
}) {
  const cls = `block rounded-2xl border p-4 shadow-sm ${
    muted ? 'border-stone-200 bg-stone-50' : 'border-stone-200 bg-white'
  }`

  const inner =
    level === 'easy' ? (
      <div className="text-center">
        <span className={`block text-3xl ${muted ? 'opacity-40 grayscale' : ''}`}>
          {item.emoji}
        </span>
        <span
          className={`mt-1.5 block text-base font-bold leading-tight ${
            muted ? 'text-stone-400' : 'text-stone-900'
          }`}
        >
          {item.name}
        </span>
        <span
          className={`mt-1 block text-xs leading-snug ${muted ? 'text-stone-400' : 'text-stone-600'}`}
        >
          {item.short}
        </span>
      </div>
    ) : (
      <div className="flex gap-3 text-left">
        <span className={`shrink-0 text-2xl ${muted ? 'opacity-40 grayscale' : ''}`}>
          {item.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className={`text-base font-bold ${muted ? 'text-stone-400' : 'text-stone-900'}`}>
            {item.name}
            <span
              className={`ml-2 text-xs font-normal ${muted ? 'text-stone-400' : 'text-stone-500'}`}
            >
              {item.short}
            </span>
          </p>
          <p
            className={`mt-1 text-sm leading-snug ${muted ? 'text-stone-400' : 'text-stone-600'}`}
          >
            {item.line}
          </p>
          {level === 'deep' && item.detail && (
            <ul
              className={`mt-2 list-disc space-y-1 pl-4 text-xs leading-snug ${
                muted ? 'text-stone-400' : 'text-stone-500'
              }`}
            >
              {item.detail.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          )}
          {item.topicId && !muted && (
            <p className="mt-2 text-xs font-bold text-brand-700">もっとくわしく ›</p>
          )}
        </div>
      </div>
    )

  return item.topicId ? (
    <Link to={`/topic/${item.topicId}`} className={`${cls} active:bg-stone-100`}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  )
}
