import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { CategoryId, Source, Term } from '../content/types'

/** 領域ごとのテーマカラー */
export const CAT_STYLE: Record<
  CategoryId,
  { chip: string; dot: string; border: string; soft: string }
> = {
  money: {
    chip: 'bg-amber-100 text-amber-900',
    dot: 'bg-amber-400',
    border: 'border-l-amber-400',
    soft: 'bg-amber-50',
  },
  contract: {
    chip: 'bg-rose-100 text-rose-900',
    dot: 'bg-rose-400',
    border: 'border-l-rose-400',
    soft: 'bg-rose-50',
  },
  procedure: {
    chip: 'bg-sky-100 text-sky-900',
    dot: 'bg-sky-400',
    border: 'border-l-sky-400',
    soft: 'bg-sky-50',
  },
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-stone-200 bg-white p-4 shadow-sm ${className}`}>
      {children}
    </div>
  )
}

/** 専門用語の1行言い換えボックス */
export function TermList({ terms }: { terms: Term[] }) {
  return (
    <div className="mt-3 space-y-1.5 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-3">
      <p className="text-[10px] font-bold tracking-widest text-stone-400">ことばの意味</p>
      {terms.map((t) => (
        <p key={t.word} className="text-sm leading-snug">
          <span className="font-bold text-stone-800">{t.word}</span>
          <span className="text-stone-600">：{t.plain}</span>
        </p>
      ))}
    </div>
  )
}

export function SourceList({ sources, updated }: { sources: Source[]; updated: string }) {
  return (
    <div className="mt-6 rounded-2xl bg-stone-100 p-4 text-sm">
      <p className="mb-2 text-xs font-bold tracking-widest text-stone-500">出典（一次情報）</p>
      <ul className="space-y-1">
        {sources.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-700 underline underline-offset-2"
            >
              {s.name} ↗
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-stone-500">最終更新日：{updated}</p>
    </div>
  )
}

export function SectionTitle({ sub, children }: { sub?: string; children: ReactNode }) {
  return (
    <div className="mb-3">
      <h2 className="text-base font-bold text-stone-800">{children}</h2>
      {sub && <p className="mt-0.5 text-xs text-stone-500">{sub}</p>}
    </div>
  )
}

export function CatChip({ category, name }: { category: CategoryId; name: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${CAT_STYLE[category].chip}`}
    >
      {name}
    </span>
  )
}

/** トピックへのリスト行（領域カラーの縦ライン付き） */
export function TopicRow({
  to,
  title,
  sub,
  category,
}: {
  to: string
  title: string
  sub?: string
  category: CategoryId
}) {
  return (
    <Link
      to={to}
      className={`block rounded-xl border border-stone-200 border-l-4 bg-white px-4 py-3 shadow-sm active:bg-stone-100 ${CAT_STYLE[category].border}`}
    >
      <span className="block text-sm font-bold leading-snug text-stone-800">{title}</span>
      {sub && <span className="mt-1 block text-xs leading-snug text-stone-500">{sub}</span>}
    </Link>
  )
}
