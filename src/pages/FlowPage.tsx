import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { QUIT_FLOW } from '../content/flow-quit'
import type { FlowBranch } from '../content/types'
import { Card, SourceList, TermList } from '../components/ui'
import { useLevel } from '../lib/level'
import NotFound from './NotFound'

const FLOWS = [QUIT_FLOW]

export default function FlowPage() {
  const { id } = useParams()
  const { level } = useLevel()
  const flow = FLOWS.find((f) => f.id === id)
  const [branch, setBranch] = useState<FlowBranch | null>(null)
  const [stepIndex, setStepIndex] = useState(0)

  if (!flow) return <NotFound />

  // 1) 状況えらび
  if (!branch) {
    return (
      <div>
        <p className="text-3xl">🆘</p>
        <h1 className="mt-2 text-xl font-bold leading-snug">{flow.title}</h1>
        <p className="mt-2 text-sm text-stone-600">{flow.lead}</p>
        <div className="mt-5 space-y-2">
          {flow.branches.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setBranch(b)
                setStepIndex(0)
                window.scrollTo(0, 0)
              }}
              className="flex w-full items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-left shadow-sm active:bg-stone-100"
            >
              <span className="text-2xl">{b.emoji}</span>
              <span className="flex-1 font-bold leading-snug text-stone-800">{b.title}</span>
              <span className="text-stone-300">›</span>
            </button>
          ))}
        </div>
        <p className="mt-6 text-xs leading-relaxed text-stone-400">
          ※ 一般的な流れの案内です。個別の判断が必要な場合は、案内している相談窓口を利用してください。
        </p>
      </div>
    )
  }

  const total = branch.steps.length
  const finished = stepIndex >= total

  // 3) 完了画面
  if (finished) {
    return (
      <div>
        <ProgressBar current={total} total={total} />
        <div className="mt-8 text-center">
          <p className="text-4xl">🎉</p>
          <h1 className="mt-3 text-lg font-bold">ここまでできれば大丈夫</h1>
          <p className="mt-2 text-sm text-stone-600">
            うまくいかないときは、一人で抱えず相談窓口へ。無料で、学生でも使えます。
          </p>
        </div>
        <Card className="mt-6 border-brand-200 bg-brand-50">
          <p className="text-sm font-bold text-brand-800">📞 労働条件相談ほっとライン</p>
          <p className="mt-1 text-lg font-bold tracking-wide">0120-811-610</p>
          <p className="mt-1 text-xs text-stone-600">夜間・土日も対応。通話無料。</p>
        </Card>
        <SourceList sources={flow.sources} updated={flow.updated} />
        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              setBranch(null)
              setStepIndex(0)
              window.scrollTo(0, 0)
            }}
            className="w-full rounded-full border border-stone-300 bg-white py-3 text-sm font-bold text-stone-600"
          >
            ほかの状況も見る
          </button>
          <Link
            to="/"
            className="w-full rounded-full py-3 text-center text-sm font-bold text-stone-500"
          >
            ホームに戻る
          </Link>
        </div>
      </div>
    )
  }

  // 2) ステップ表示（1画面につき「次にやること」は1つ）
  const step = branch.steps[stepIndex]

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          if (stepIndex === 0) setBranch(null)
          else setStepIndex(stepIndex - 1)
          window.scrollTo(0, 0)
        }}
        className="mb-3 text-sm text-stone-500"
      >
        ‹ もどる
      </button>

      <p className="text-xs font-bold text-brand-700">
        {branch.emoji} {branch.title}
      </p>
      <ProgressBar current={stepIndex} total={total} />

      <p className="mt-6 text-xs font-bold tracking-wide text-stone-400">
        STEP {stepIndex + 1} / {total}：{step.label}
      </p>
      <h1 className="mt-2 text-xl font-bold leading-snug">{step.action}</h1>
      {step.why && <p className="mt-3 text-sm leading-relaxed text-stone-600">{step.why}</p>}

      {step.detail && (
        <details
          key={step.id}
          open={level === 'deep'}
          className="group mt-4 rounded-2xl border border-stone-200 bg-white shadow-sm"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between p-4 text-sm font-bold text-stone-700 [&::-webkit-details-marker]:hidden">
            くわしく見る
            <span className="text-stone-400 transition-transform group-open:rotate-90">›</span>
          </summary>
          <ul className="space-y-2 border-t border-stone-100 p-4 pt-3">
            {step.detail.map((d) => (
              <li key={d} className="flex gap-2 text-sm leading-relaxed">
                <span className="shrink-0 text-brand-500">・</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      {step.terms && <TermList terms={step.terms} />}

      {step.links && (
        <div className="mt-4 flex flex-wrap gap-2">
          {step.links.map((l) =>
            l.topicId ? (
              <Link
                key={l.label}
                to={`/topic/${l.topicId}`}
                className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-bold text-brand-700"
              >
                📖 {l.label}
              </Link>
            ) : (
              <a
                key={l.label}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-bold text-brand-700"
              >
                {l.label} ↗
              </a>
            ),
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setStepIndex(stepIndex + 1)
          window.scrollTo(0, 0)
        }}
        className="mt-8 w-full rounded-full bg-brand-600 py-4 text-sm font-bold text-white shadow-md active:bg-brand-700"
      >
        {stepIndex + 1 === total ? 'これで最後！' : '確認した。次へ ›'}
      </button>
    </div>
  )
}

function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <div className="mt-2 flex gap-1">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`h-1.5 flex-1 rounded-full ${i < current ? 'bg-brand-500' : 'bg-stone-200'}`}
        />
      ))}
    </div>
  )
}
