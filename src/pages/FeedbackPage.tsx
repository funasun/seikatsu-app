import { useState } from 'react'
import { Card } from '../components/ui'
import { hasSupabase, sendFeedback, type FeedbackPayload } from '../lib/feedback'

/** Supabase 未設定時のフォールバック送信先 */
const FEEDBACK_TO = 'tsutsumufunakoshi@gmail.com'

type Mode = FeedbackPayload['type']
type Status = 'idle' | 'sending' | 'done' | 'error' | 'mail'

const MODES: { id: Mode; emoji: string; label: string; lead: string }[] = [
  {
    id: 'request',
    emoji: '➕',
    label: '解説してほしい',
    lead: 'まだ解説がないトラブル・場面・制度をリクエストできます。',
  },
  {
    id: 'improve',
    emoji: '🔧',
    label: '直してほしい',
    lead: 'わかりにくいところや、まちがいを教えてください。',
  },
]

const KINDS: Record<Mode, { emoji: string; label: string }[]> = {
  request: [
    { emoji: '🆘', label: 'トラブルの対処法' },
    { emoji: '📌', label: 'こういう場面でやること' },
    { emoji: '🏛️', label: '制度の解説' },
    { emoji: '💬', label: 'その他' },
  ],
  improve: [
    { emoji: '😵', label: '言葉がむずかしい' },
    { emoji: '⚠️', label: 'まちがいを見つけた' },
    { emoji: '🌀', label: '使いにくい' },
    { emoji: '💬', label: 'その他' },
  ],
}

const PLACEHOLDER: Record<Mode, string> = {
  request: '例：チケット詐欺にあったときの対処法／引っ越しでやることの一覧／奨学金の返し方',
  improve: '例：「扶養」の説明がまだむずかしい／診断の質問を増やしてほしい',
}

export default function FeedbackPage() {
  const [mode, setMode] = useState<Mode>('request')
  const [kind, setKind] = useState('')
  const [text, setText] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  const canSend = (kind !== '' || text.trim() !== '') && status !== 'sending'

  const pickMode = (m: Mode) => {
    setMode(m)
    setKind('')
    setStatus('idle')
  }

  const send = async () => {
    const message = text.trim()
    if (hasSupabase) {
      setStatus('sending')
      const ok = await sendFeedback({ type: mode, kind: kind || 'その他', message })
      setStatus(ok ? 'done' : 'error')
      if (ok) {
        setKind('')
        setText('')
      }
      return
    }
    const modeLabel = MODES.find((m) => m.id === mode)?.label ?? mode
    const subject = `【生活制度ナビへの声】${modeLabel}：${kind || 'その他'}`
    const body = `${message}\n\n---\n種類: ${modeLabel} / ${kind || 'その他'}\n（診断の回答は送信されません。このメールの内容だけが送られます）`
    location.href = `mailto:${FEEDBACK_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setStatus('mail')
  }

  const current = MODES.find((m) => m.id === mode)!

  return (
    <div>
      <p className="text-3xl">📮</p>
      <h1 className="mt-2 text-xl font-bold leading-snug">リクエスト・ご意見</h1>
      <p className="mt-2 text-sm text-stone-600">
        「これも解説してほしい」「ここがわかりにくい」など、なんでも送ってください。
      </p>

      <div className="mt-5 flex rounded-full bg-stone-100 p-1">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => pickMode(m.id)}
            className={`flex-1 rounded-full py-2.5 text-sm font-bold ${
              mode === m.id ? 'bg-white text-brand-700 shadow-sm' : 'text-stone-500'
            }`}
          >
            {m.emoji} {m.label}
          </button>
        ))}
      </div>

      <Card className="mt-3 space-y-4">
        <p className="text-xs text-stone-500">{current.lead}</p>

        <div>
          <p className="text-sm font-bold text-stone-700">どれに近いですか？</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {KINDS[mode].map((k) => (
              <button
                key={k.label}
                type="button"
                onClick={() => setKind(kind === k.label ? '' : k.label)}
                className={`rounded-full border px-3 py-2 text-xs font-bold ${
                  kind === k.label
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-stone-300 bg-white text-stone-600'
                }`}
              >
                {k.emoji} {k.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="text-sm font-bold text-stone-700">内容（書ける範囲でOK）</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 2000))}
            rows={4}
            placeholder={PLACEHOLDER[mode]}
            className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-3 text-base focus:border-brand-500 focus:outline-none"
          />
        </label>

        <button
          type="button"
          onClick={send}
          disabled={!canSend}
          className="w-full rounded-full bg-brand-600 py-4 text-sm font-bold text-white shadow-md active:bg-brand-700 disabled:bg-stone-300"
        >
          {status === 'sending' ? '送信中…' : '送信する'}
        </button>

        {status === 'done' && (
          <p className="rounded-xl bg-brand-50 p-3 text-xs leading-relaxed text-brand-800">
            送信しました。ありがとうございます！ 内容を確認して、アプリに反映していきます。
          </p>
        )}
        {status === 'error' && (
          <p className="rounded-xl bg-red-50 p-3 text-xs leading-relaxed text-red-700">
            送信できませんでした。通信環境を確認して、もう一度お試しください。
          </p>
        )}
        {status === 'mail' && (
          <p className="rounded-xl bg-brand-50 p-3 text-xs leading-relaxed text-brand-800">
            メールアプリが開きます。そのまま送信してください。
          </p>
        )}
      </Card>

      <p className="mt-4 text-xs leading-relaxed text-stone-400">
        名前や診断の回答は送信されません。届くのは書いた内容だけです。いただいた声は、一次情報と照らし合わせたうえで反映します。
      </p>
    </div>
  )
}
