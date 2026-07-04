import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LEVEL_LABEL, type Level } from '../content/personal'
import { useLevel } from '../lib/level'

const LEVELS: Level[] = ['easy', 'normal', 'deep']

const TABS = [
  { to: '/', label: 'ホーム', emoji: '🏠' },
  { to: '/events', label: '困りごと', emoji: '🆘' },
  { to: '/topics', label: 'まなぶ', emoji: '📚' },
  { to: '/search', label: 'さがす', emoji: '🔍' },
]

export default function Layout() {
  const { pathname } = useLocation()
  const { level, setLevel } = useLevel()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-stone-50">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-stone-50/90 backdrop-blur">
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <Link to="/" className="flex min-w-0 items-center gap-1.5">
            <span className="text-xl">🧭</span>
            <span className="truncate text-base font-bold tracking-wide text-brand-800">
              生活制度ナビ
            </span>
          </Link>
          <div
            className="flex shrink-0 rounded-full bg-stone-200/70 p-0.5"
            role="group"
            aria-label="説明のくわしさ"
          >
            {LEVELS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLevel(l)}
                className={`rounded-full px-2.5 py-1.5 text-[11px] font-bold ${
                  level === l ? 'bg-white text-brand-700 shadow-sm' : 'text-stone-500'
                }`}
              >
                {LEVEL_LABEL[l]}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 pt-4 pb-28">
        <Outlet />
      </main>

      <footer className="px-4 pb-24 text-center text-xs text-stone-400">
        <p>
          本サイトは一般的な情報提供です。個別の判断は各制度の一次情報・専門窓口で確認してください。
        </p>
        <Link to="/feedback" className="mt-2 inline-block font-bold text-brand-700">
          📮 リクエスト・ご意見はこちら
        </Link>
      </footer>

      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-xl border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-4">
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2 text-[11px] ${
                  isActive ? 'font-bold text-brand-700' : 'text-stone-500'
                }`
              }
            >
              <span className="text-lg leading-none">{tab.emoji}</span>
              {tab.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
