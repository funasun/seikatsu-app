import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { QUESTIONS, saveProfile, type Profile } from '../content/personal'

export default function DiagnosisPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Partial<Profile>>({})

  const q = QUESTIONS[step]

  const answer = (value: Profile[keyof Profile]) => {
    const next = { ...answers, [q.id]: value }
    if (step + 1 < QUESTIONS.length) {
      setAnswers(next)
      setStep(step + 1)
      window.scrollTo(0, 0)
    } else {
      saveProfile(next as Profile)
      navigate('/', { replace: true })
    }
  }

  return (
    <div className="pt-4">
      <div className="flex gap-1">
        {QUESTIONS.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-brand-500' : 'bg-stone-200'}`}
          />
        ))}
      </div>

      <p className="mt-6 text-xs font-bold text-stone-400">
        質問 {step + 1} / {QUESTIONS.length}
      </p>
      <h1 className="mt-1 text-xl font-bold leading-snug">{q.question}</h1>
      {q.why && <p className="mt-2 text-xs leading-relaxed text-stone-500">{q.why}</p>}

      <div className="mt-6 space-y-3">
        {q.options.map((opt) => (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => answer(opt.value)}
            className="flex w-full items-center gap-3 rounded-2xl border-2 border-stone-200 bg-white p-4 text-left shadow-sm active:border-brand-500 active:bg-brand-50"
          >
            <span className="text-2xl">{opt.emoji}</span>
            <span className="flex-1 text-base font-bold text-stone-800">{opt.label}</span>
            <span className="text-stone-300">›</span>
          </button>
        ))}
      </div>

      {step > 0 && (
        <button
          type="button"
          onClick={() => {
            setStep(step - 1)
            window.scrollTo(0, 0)
          }}
          className="mt-6 text-sm text-stone-500"
        >
          ‹ 戻る
        </button>
      )}

      <p className="mt-8 text-xs leading-relaxed text-stone-400">
        答えはこのスマホの中にだけ保存されます。外部には送信されません。
      </p>
    </div>
  )
}
