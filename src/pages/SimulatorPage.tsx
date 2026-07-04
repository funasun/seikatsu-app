import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../components/ui'

const WEEKS_PER_MONTH = 4.33

interface Result {
  monthly: number
  yearly: number
}

function formatMan(yen: number): string {
  return (yen / 10000).toLocaleString('ja-JP', { maximumFractionDigits: 1 })
}

export default function SimulatorPage() {
  const [wage, setWage] = useState('')
  const [hours, setHours] = useState('')
  const [days, setDays] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')

  const calc = () => {
    const w = Number(wage)
    const h = Number(hours)
    const d = Number(days)
    if (!w || !h || !d || w <= 0 || h <= 0 || h > 24 || d <= 0 || d > 7) {
      setError('3つとも入力してください（時間は1日24時間まで、日数は週7日まで）')
      setResult(null)
      return
    }
    setError('')
    const monthly = Math.round(w * h * d * WEEKS_PER_MONTH)
    setResult({ monthly, yearly: monthly * 12 })
  }

  return (
    <div>
      <p className="text-3xl">🧮</p>
      <h1 className="mt-2 text-xl font-bold leading-snug">バイト収入みつもり計算</h1>
      <p className="mt-2 text-sm text-stone-600">
        時給と働き方を入れると、月収と年収の目安がわかります。
      </p>

      <Card className="mt-5 space-y-4">
        <label className="block">
          <span className="text-sm font-bold text-stone-700">時給（円）</span>
          <input
            type="number"
            inputMode="numeric"
            value={wage}
            onChange={(e) => setWage(e.target.value)}
            placeholder="例：1100"
            className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-3 text-base focus:border-brand-500 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-stone-700">1日に働く時間（時間）</span>
          <input
            type="number"
            inputMode="decimal"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            placeholder="例：4"
            className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-3 text-base focus:border-brand-500 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-stone-700">週に働く日数（日）</span>
          <input
            type="number"
            inputMode="numeric"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            placeholder="例：3"
            className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-3 text-base focus:border-brand-500 focus:outline-none"
          />
        </label>
        {error && <p className="text-xs font-bold text-red-600">{error}</p>}
        <button
          type="button"
          onClick={calc}
          className="w-full rounded-full bg-brand-600 py-4 text-sm font-bold text-white shadow-md active:bg-brand-700"
        >
          試算する
        </button>
      </Card>

      {result && (
        <>
          <Card className="mt-4 border-brand-200 bg-brand-50 text-center">
            <p className="text-sm text-stone-600">このペースで1年働くと</p>
            <p className="mt-1 text-3xl font-bold text-brand-800">
              約 {formatMan(result.yearly)} 万円<span className="text-base">／年</span>
            </p>
            <p className="mt-2 text-sm text-stone-600">
              月収の目安：約 {result.monthly.toLocaleString('ja-JP')} 円
            </p>
          </Card>

          <Card className="mt-4">
            <p className="text-sm font-bold text-stone-700">✅ 次に確認すべき点</p>
            <ul className="mt-2 space-y-2 text-sm leading-snug">
              <li className="flex gap-2">
                <span className="shrink-0 text-brand-600">□</span>
                <span>
                  年収がある額を超えると、税金や親の扶養に関係します。境目の金額は改正で変わるため、
                  <Link to="/topic/fuyou" className="text-brand-700 underline underline-offset-2">
                    扶養のライン
                  </Link>
                  と
                  <Link to="/topic/baito-tax" className="text-brand-700 underline underline-offset-2">
                    税金のきほん
                  </Link>
                  で確認を。
                </span>
              </li>
              <li className="flex gap-2">
                <span className="shrink-0 text-brand-600">□</span>
                <span>
                  働く時間が長い人は
                  <Link to="/topic/shakai-hoken" className="text-brand-700 underline underline-offset-2">
                    社会保険の壁
                  </Link>
                  もチェック。
                </span>
              </li>
            </ul>
          </Card>
        </>
      )}

      <div className="mt-6 rounded-2xl bg-stone-100 p-4 text-xs leading-relaxed text-stone-500">
        <p className="font-bold text-stone-600">この計算の前提</p>
        <ul className="mt-1 list-disc space-y-1 pl-4">
          <li>計算基準：2026年7月作成（計算式は「時給 × 時間 × 日数 × 4.33週 × 12か月」の単純計算）</li>
          <li>税金や保険料を引く前の「額面」の見積もりです。手取りはこれより少なくなります。</li>
          <li>長期休みの増減・シフト変動は反映していない簡易計算です。</li>
        </ul>
      </div>
    </div>
  )
}
