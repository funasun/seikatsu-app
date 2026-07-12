/** 税金の簡易計算。かんたん計算ページとホームの目安表示で共通に使う */

/** 給与所得控除（2026年7月時点の簡易版） */
export function salaryDeduction(income: number): number {
  if (income <= 1_900_000) return 650_000
  if (income <= 3_600_000) return income * 0.3 + 80_000
  if (income <= 6_600_000) return income * 0.2 + 440_000
  return Math.min(income * 0.1 + 1_100_000, 1_950_000)
}

/** 所得税（復興税込み）の目安 */
export function calcIncomeTax(income: number, isStudent: boolean): number {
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
export function calcJuminzei(income: number, isStudent: boolean): number {
  const shotoku = Math.max(0, income - salaryDeduction(income))
  if (shotoku <= 450_000) return 0
  const student = isStudent && shotoku <= 850_000 ? 260_000 : 0
  const taxable = Math.max(0, shotoku - 430_000 - student)
  return Math.floor(taxable * 0.1 + 5_000)
}

export function yen(n: number): string {
  if (n === 0) return '0円'
  return `約 ${n.toLocaleString('ja-JP')} 円`
}

/** かんたん計算に入れた年収（万円）。ホームの目安表示と共有する */
const INCOME_KEY = 'seikatsu-income-man'

export function loadIncomeMan(): number | null {
  try {
    const n = Number(localStorage.getItem(INCOME_KEY))
    return Number.isFinite(n) && n > 0 ? n : null
  } catch {
    return null
  }
}

export function saveIncomeMan(man: number | null) {
  try {
    if (man && man > 0) localStorage.setItem(INCOME_KEY, String(man))
    else localStorage.removeItem(INCOME_KEY)
  } catch {
    /* localStorage が使えない環境では保存しない */
  }
}
