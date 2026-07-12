import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  buildPlan,
  loadDone,
  loadProfile,
  profileSummary,
  saveDone,
  type Level,
  type PlanItem,
  type Profile,
} from '../content/personal'
import { useLevel } from '../lib/level'
import { calcIncomeTax, calcJuminzei, loadIncomeMan, yen } from '../lib/tax'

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

  // やることのチェック（B）
  const [done, setDone] = useState<string[]>(loadDone)
  const toggleDone = (id: string) => {
    const next = done.includes(id) ? done.filter((d) => d !== id) : [...done, id]
    setDone(next)
    saveDone(next)
  }

  // かんたん計算に入れた収入（A・Dで使う）
  const incomeMan = loadIncomeMan()
  const showFuyouStatus =
    profile.hasIncome && profile.status !== 'worker' && incomeMan != null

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

      <AnswerHero profile={profile} incomeMan={incomeMan} />

      <Link
        to="/flow/quit-baito"
        className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 active:bg-red-100"
      >
        <span className="text-lg">🆘</span>
        <span className="flex-1 text-sm font-bold text-red-700">バイトで困ってる</span>
        <span className="text-red-300">›</span>
      </Link>

      {plan.map((sec) => {
        const active = sec.items.filter(
          (i) =>
            (i.relevance === 'now' || i.relevance === 'cond') &&
            !(sec.id === 'care' && showFuyouStatus && i.id === 'kabe'),
        )
        const inactive = sec.items.filter((i) => i.relevance === 'later' || i.relevance === 'no')
        const doneCount =
          sec.id === 'todo' ? active.filter((i) => done.includes(i.id)).length : 0
        return (
          <section key={sec.id} className="mt-8">
            <h2 className="text-lg font-bold text-stone-900">
              {sec.emoji} {sec.title}
            </h2>

            {sec.id === 'todo' && active.length > 0 && (
              <div className="mt-2 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-200">
                  <div
                    className="h-full rounded-full bg-brand-500 transition-all"
                    style={{ width: `${(doneCount / active.length) * 100}%` }}
                  />
                </div>
                <span className="shrink-0 text-xs font-bold text-stone-500">
                  {doneCount === active.length
                    ? 'ぜんぶ済み 🎉'
                    : `${doneCount} / ${active.length} 済み`}
                </span>
              </div>
            )}

            {sec.id === 'care' && showFuyouStatus && incomeMan != null && (
              <FuyouStatusCard incomeMan={incomeMan} />
            )}

            {active.length > 0 ? (
              <div className={`mt-3 ${gridCls}`}>
                {active.map((item) =>
                  sec.id === 'todo' ? (
                    <div key={item.id} className="relative">
                      <PlanCard
                        item={item}
                        level={level}
                        done={done.includes(item.id)}
                        checkable
                      />
                      <button
                        type="button"
                        onClick={() => toggleDone(item.id)}
                        aria-label={
                          done.includes(item.id) ? '「済み」を取り消す' : '済みにする'
                        }
                        className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border-2 text-base font-bold ${
                          done.includes(item.id)
                            ? 'border-brand-500 bg-brand-500 text-white'
                            : 'border-stone-300 bg-white text-stone-300'
                        }`}
                      >
                        ✓
                      </button>
                    </div>
                  ) : (
                    <PlanCard key={item.id} item={item} level={level} />
                  ),
                )}
              </div>
            ) : (
              <p className="mt-3 rounded-2xl border border-dashed border-stone-300 bg-white p-4 text-center text-sm text-stone-500">
                今はありません 🙆
              </p>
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

/** 答えの数字を最初に出すカード（税金の1年目安） */
function AnswerHero({ profile, incomeMan }: { profile: Profile; incomeMan: number | null }) {
  const isWorker = profile.status === 'worker'
  const isStudent = profile.status === 'student' || profile.status === 'hs'
  const baseCls =
    'mt-3 block rounded-2xl bg-brand-600 p-5 text-white shadow-md active:bg-brand-700'

  // 収入なし：即答で0円
  if (!profile.hasIncome && !isWorker) {
    return (
      <Link to="/sim/tax" className={baseCls}>
        <p className="text-xs font-bold text-brand-100">💸 あなたの税金（1年の目安）</p>
        <p className="mt-1 text-3xl font-bold">0円</p>
        <p className="mt-1 text-xs leading-relaxed text-brand-100">
          収入がない間はかかりません。バイトを始めたらここで計算できます ›
        </p>
      </Link>
    )
  }

  // 収入あり・未計算：計算へさそう
  if (incomeMan == null) {
    return (
      <Link to="/sim/tax" className={`${baseCls} flex items-center gap-3`}>
        <span className="text-3xl">🧮</span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold">いくら払う？を計算する</span>
          <span className="mt-0.5 block text-xs text-brand-100">
            1年の収入を入れるだけで、税金の目安が出ます。
          </span>
        </span>
        <span className="shrink-0 text-brand-200">›</span>
      </Link>
    )
  }

  // 計算済み：答えの数字を出す
  const income = incomeMan * 10000
  const total = calcIncomeTax(income, isStudent) + calcJuminzei(income, isStudent)
  return (
    <Link to="/sim/tax" className={baseCls}>
      <p className="text-xs font-bold text-brand-100">💸 あなたの税金（1年の目安）</p>
      <p className="mt-1 text-3xl font-bold">{yen(total)}</p>
      <p className="mt-1 text-xs leading-relaxed text-brand-100">
        収入{incomeMan}万円{isStudent ? '・学生' : ''}の場合（所得税＋住民税）。計算しなおす ›
      </p>
    </Link>
  )
}

/** 扶養ラインのステータスカード（計算済みの人だけ） */
function FuyouStatusCard({ incomeMan }: { incomeMan: number }) {
  const out = incomeMan * 10000 >= 1_300_000
  return (
    <Link
      to="/topic/fuyou"
      className={`mt-3 flex items-center gap-3 rounded-2xl border p-4 shadow-sm ${
        out
          ? 'border-red-200 bg-red-50 active:bg-red-100'
          : 'border-brand-200 bg-brand-50 active:bg-brand-100'
      }`}
    >
      <span className="text-2xl">🧱</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-stone-800">親の扶養（保険）</p>
        <p className="text-xs text-stone-500">収入{incomeMan}万円で見た場合</p>
      </div>
      <p className={`shrink-0 text-sm font-bold ${out ? 'text-red-700' : 'text-brand-700'}`}>
        {out ? '外れる可能性 ⚠️' : '範囲内の見込み'}
      </p>
    </Link>
  )
}

function PlanCard({
  item,
  level,
  muted = false,
  done = false,
  checkable = false,
}: {
  item: PlanItem
  level: Level
  muted?: boolean
  done?: boolean
  checkable?: boolean
}) {
  const dim = muted || done
  const cls = `block rounded-2xl border p-4 shadow-sm ${
    dim ? 'border-stone-200 bg-stone-50' : 'border-stone-200 bg-white'
  } ${checkable && level !== 'easy' ? 'pr-12' : ''}`

  const inner =
    level === 'easy' ? (
      <div className="text-center">
        <span className={`block text-3xl ${dim ? 'opacity-40 grayscale' : ''}`}>
          {item.emoji}
        </span>
        <span
          className={`mt-1.5 block text-base font-bold leading-tight ${
            dim ? 'text-stone-400' : 'text-stone-900'
          }`}
        >
          {item.name}
        </span>
        <span
          className={`mt-1 block text-xs leading-snug ${dim ? 'text-stone-400' : 'text-stone-600'}`}
        >
          {item.short}
        </span>
      </div>
    ) : (
      <div className="flex gap-3 text-left">
        <span className={`shrink-0 text-2xl ${dim ? 'opacity-40 grayscale' : ''}`}>
          {item.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className={`text-base font-bold ${dim ? 'text-stone-400' : 'text-stone-900'}`}>
            {item.name}
            <span
              className={`ml-2 text-xs font-normal ${dim ? 'text-stone-400' : 'text-stone-500'}`}
            >
              {item.short}
            </span>
          </p>
          <p
            className={`mt-1 text-sm leading-snug ${dim ? 'text-stone-400' : 'text-stone-600'}`}
          >
            {item.line}
          </p>
          {level === 'deep' && item.detail && (
            <ul
              className={`mt-2 list-disc space-y-1 pl-4 text-xs leading-snug ${
                dim ? 'text-stone-400' : 'text-stone-500'
              }`}
            >
              {item.detail.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          )}
          {item.topicId && !dim && (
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
