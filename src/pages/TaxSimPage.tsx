import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../components/ui'
import { loadProfile } from '../content/personal'
import { useLevel } from '../lib/level'

/** 給与所得控除（2026年7月時点の簡易版） */
function salaryDeduction(income: number): number {
  if (income <= 1_900_000) return 650_000
  if (income <= 3_600_000) return income * 0.3 + 80_000
  if (income <= 6_600_000) return income * 0.2 + 440_000
  return Math.min(income * 0.1 + 1_100_000, 1_950_000)
}

/** 所得税（復興税込み）の目安 */
function calcIncomeTax(income: number, isStudent: boolean): number {
  const shotoku = Math.max(0, income - salaryDeduction(income))
  const basic = shotoku <= 1_320_000 ? 950_000 : 580_000
  const student = isStudent && shotoku <= 850_000 ? 270_000 : 0
  const taxable = Math.floor(Math.max(0, shotoku - basic - student) / 1000) * 1000
  if (taxable <= 0) return 0
  const base =
    taxable <= 1_949_000
      ? taxable * 0.05
      : taxable <= 3_299_000
        ? taxable * 0.1 - 97_500
        : taxable * 0.2 - 427_500
  return Math.floor(base * 1.021)
}

/** 住民税（翌年）の目安 */
function calcJuminzei(income: number, isStudent: boolean): number {
  const shotoku = Math.max(0, income - salaryDeduction(income))
  if (shotoku <= 450_000) return 0
  const student = isStudent && shotoku <= 850_000 ? 260_000 : 0
  const taxable = Math.max(0, shotoku - 430_000 - student)
  return Math.floor(taxable * 0.1 + 5_000)
}

function yen(n: number): string {
  if (n === 0) return '0円'
  return `約 ${n.toLocaleString('ja-JP')} 円`
}

const PRESETS = [50, 100, 130, 160, 200]

export default function TaxSimPage() {
  const profile = loadProfile()
  const { level } = useLevel()
  const [man, setMan] = useState('')
  const [isStudent, setIsStudent] = useState(
    profile ? profile.status === 'student' || profile.status === 'hs' : true,
  )

  const income = Math.max(0, Number(man) || 0) * 10000
  const show = income > 0

  const incomeTax = calcIncomeTax(income, isStudent)
  const juminzei = calcJuminzei(income, isStudent)
  const fuyouOut = income >= 1_300_000

  return (
    <div>
      <p className="text-3xl">🧮</p>
      <h1 className="mt-2 text-xl font-bold leading-snug">税金のざっくり計算</h1>
      <p className="mt-2 text-sm text-stone-600">
        1年の収入（バイト代など）を入れると、払う税金の目安がわかります。
      </p>

      <Card className="mt-5 space-y-4">
        <label className="block">
          <span className="text-sm font-bold text-stone-700">1年の収入</span>
          <div className="mt-1 flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              value={man}
              onChange={(e) => setMan(e.target.value)}
              placeholder="例：103"
              className="w-full rounded-xl border border-stone-300 px-4 py-3 text-base focus:border-brand-500 focus:outline-none"
            />
            <span className="shrink-0 text-sm font-bold text-stone-600">万円</span>
          </div>
        </label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setMan(String(p))}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                Number(man) === p
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-stone-300 bg-white text-stone-600'
              }`}
            >
              {p}万円
            </button>
          ))}
        </div>
        <div className="flex rounded-full bg-stone-100 p-1">
          {[true, false].map((v) => (
            <button
              key={String(v)}
              type="button"
              onClick={() => setIsStudent(v)}
              className={`flex-1 rounded-full py-2 text-xs font-bold ${
                isStudent === v ? 'bg-white text-brand-700 shadow-sm' : 'text-stone-500'
              }`}
            >
              {v ? '🎓 学生' : '💼 社会人・その他'}
            </button>
          ))}
        </div>
      </Card>

      {show && (
        <>
          <div className="mt-4 space-y-2">
            <Card className="flex items-center gap-3">
              <span className="text-2xl">💴</span>
              <div className="flex-1">
                <p className="text-sm font-bold text-stone-700">所得税（その年）</p>
                <p className="text-xs text-stone-500">給料から先に引かれる分</p>
              </div>
              <p className={`text-lg font-bold ${incomeTax === 0 ? 'text-brand-700' : 'text-stone-900'}`}>
                {yen(incomeTax)}
              </p>
            </Card>
            <Card className="flex items-center gap-3">
              <span className="text-2xl">🏘️</span>
              <div className="flex-1">
                <p className="text-sm font-bold text-stone-700">住民税（次の年）</p>
                <p className="text-xs text-stone-500">次の年の6月ごろに請求される分</p>
              </div>
              <p className={`text-lg font-bold ${juminzei === 0 ? 'text-brand-700' : 'text-stone-900'}`}>
                {yen(juminzei)}
              </p>
            </Card>
            <Card
              className={`flex items-center gap-3 ${
                fuyouOut ? 'border-red-200 bg-red-50' : 'border-brand-200 bg-brand-50'
              }`}
            >
              <span className="text-2xl">🧱</span>
              <div className="flex-1">
                <p className="text-sm font-bold text-stone-700">親の扶養（保険）</p>
                <p className="text-xs text-stone-500">130万円が目安のライン</p>
              </div>
              <p className={`text-sm font-bold ${fuyouOut ? 'text-red-700' : 'text-brand-700'}`}>
                {fuyouOut ? '外れる可能性 ⚠️' : '範囲内の見込み'}
              </p>
            </Card>
          </div>

          {fuyouOut && (
            <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs leading-relaxed text-red-700">
              130万円をこえる見込みになると、親の保険から外れて、自分で保険料を払うことになります。大きい会社のバイトでは106万円が基準になる場合もあります。くわしくは
              <Link to="/topic/fuyou" className="font-bold underline underline-offset-2">
                扶養のライン
              </Link>
              へ。
            </p>
          )}

          {level !== 'easy' && (
          <Card className="mt-4">
            <p className="text-sm font-bold text-stone-700">✅ あわせて確認</p>
            <ul className="mt-2 space-y-2 text-sm leading-snug">
              <li className="flex gap-2">
                <span className="shrink-0 text-brand-600">□</span>
                <span>
                  引かれすぎた税金は
                  <Link to="/topic/kakutei-shinkoku" className="text-brand-700 underline underline-offset-2">
                    確定申告
                  </Link>
                  で戻ってくることが多いです。
                </span>
              </li>
              <li className="flex gap-2">
                <span className="shrink-0 text-brand-600">□</span>
                <span>
                  20歳からの国民年金は、収入に関係なく毎月かかります（
                  <Link to="/topic/nenkin-hoken" className="text-brand-700 underline underline-offset-2">
                    学生は猶予の申請ができます
                  </Link>
                  ）。
                </span>
              </li>
            </ul>
          </Card>
          )}
        </>
      )}

      <div className="mt-6 rounded-2xl bg-stone-100 p-4 text-xs leading-relaxed text-stone-500">
        <p className="font-bold text-stone-600">この計算の前提</p>
        <ul className="mt-1 list-disc space-y-1 pl-4">
          <li>計算基準：2026年7月作成。バイト・給料の収入が1か所だけの場合の目安です。</li>
          <li>
            控除は基礎控除・給与所得控除・勤労学生控除だけの簡易計算。市区町村や改正で変わります。
          </li>
          <li>
            正確な金額は
            <a
              href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1410.htm"
              target="_blank"
              rel="noreferrer"
              className="text-brand-700 underline underline-offset-2"
            >
              国税庁の一次情報
            </a>
            やお住まいの市区町村で確認してください。
          </li>
        </ul>
      </div>
    </div>
  )
}
