/**
 * ユーザーの声の送信。
 * Supabase の URL / anon キーが .env に設定されていれば Supabase に保存し、
 * 未設定ならページ側でメール送信にフォールバックする。
 * セットアップ手順（テーブル定義・RLS）は README を参照。
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

export interface FeedbackPayload {
  /** request=新しく解説してほしい / improve=改善のおねがい */
  type: 'request' | 'improve'
  kind: string
  message: string
}

export async function sendFeedback(payload: FeedbackPayload): Promise<boolean> {
  if (!hasSupabase) return false
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/feedback`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(payload),
    })
    return res.ok
  } catch {
    return false
  }
}
