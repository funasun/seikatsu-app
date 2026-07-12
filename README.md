# 生活制度ナビ

税金・契約・行政手続きなど、社会に出る前後で必要になる制度を平易な言葉で確認できるモバイル向け Web アプリ。対象は高校生〜社会人1年目。

## 開発

```bash
npm install
npm run dev      # 開発サーバー
npm run build    # 本番ビルド（dist/ に出力）
```

スタック：Vite + React + TypeScript + Tailwind CSS v4 + React Router

## 構成

コンテンツ（正本）はコードと分離して `src/content/` で管理する。

| ファイル | 役割 |
|---|---|
| `src/content/topics.ts` | トピック本文（3領域のメインライン、single source of truth） |
| `src/content/events.ts` | イベント（状況）定義。トピックを参照するだけで本文は持たない |
| `src/content/flow-quit.ts` | 「バイトを辞める・トラブル」の深掘りステップフロー |
| `src/content/personal.ts` | 診断の質問と、プロフィール別「払うもの・やること」の生成ルール |
| `src/content/types.ts` | 上記の型定義 |

アプリの主導線は診断（`/start`、5タップ）→ パーソナライズされたホーム。プロフィールは localStorage のみに保存し、どこにも送信しない。トピック一覧（まなぶ）は詳しく知りたい人向けの二次導線。

ホームは「答えを先に出す」構成：①税金の1年目安を大きな数字で出すヒーローカード（かんたん計算 `/sim/tax` に入れた収入を `localStorage` 経由で共有、`src/lib/tax.ts`）、②「やること」はチェックで消し込みでき進捗バーを表示（`seikatsu-done`）、③扶養ラインは収入計算済みの人にだけ緑/赤のステータスカードで即答。診断の各質問には「なぜ聞くか」の1行を添える。

説明のくわしさは3段階（やさしい/ふつう/くわしい）。ヘッダーのボタンで切り替え、`src/lib/level.tsx` の Context でアプリ全体に反映される（ホームのカード・トピック詳細の折りたたみ・フローの詳細展開・シミュレーターの補足表示）。

画面は `src/pages/`、共通 UI は `src/components/`。

## コンテンツ更新のルール

- 各トピック・フローの `updated` は内容を見直した日に必ず更新する
- 金額など毎年変わる数字は本文に断定的に書かない（一次情報へのリンクで担保する）
- シミュレーターは前提・計算基準（作成年月）の脚注を必ず表示する。改正で変わる数字を使うもの（税額計算など）は「目安」と明記し、一次情報へのリンクを添える
- 文体は断定調ではなくチェックリスト・注意喚起調（「確認すべき点」「次にやること」）

## ユーザーの声の収集

`/feedback` に「たりないもの、教えて」ページがある。2種類の声を受け付ける：

- **新しくほしい（request）**：トラブル・場面・制度の解説の新規リクエスト
- **なおしてほしい（improve）**：わかりにくい・まちがい等の改善報告

保存先は Supabase（匿名・ログイン不要）。`.env` に `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` を設定すると有効になり、未設定の間はメール送信（`src/pages/FeedbackPage.tsx` の `FEEDBACK_TO`）にフォールバックする。

Supabase 側のセットアップ（SQL Editor で1回実行）：

```sql
create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  type text not null check (type in ('request', 'improve')),
  kind text,
  message text not null check (char_length(message) <= 2000)
);

alter table public.feedback enable row level security;

-- 匿名ユーザーは書き込みのみ可（読み出し不可）
create policy "anon insert only" on public.feedback
  for insert to anon with check (true);
```

運用ポリシー：コンテンツのウィキ的な直接編集は採らない（誤情報リスク）。声 → 一次情報と照合 → `src/content/` に反映、の流れ。集まった声の対応管理は GitHub Issues に転記して行うとよい（ユーザーに GitHub アカウントを要求しないため、収集は Supabase、管理は GitHub と分担する）。

## デプロイ時の注意

React Router（BrowserRouter）を使っているため、静的ホスティングでは全パスを `index.html` に向けるリライト設定が必要。

- Apache（xserver 等）：`.htaccess` で `FallbackResource /index.html`
- GitHub Pages：`404.html` を `index.html` のコピーとして置く
