import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-4xl">🤔</p>
      <p className="mt-4 font-bold">ページが見つかりませんでした</p>
      <Link to="/" className="mt-4 inline-block text-sm text-brand-700 underline">
        ホームに戻る
      </Link>
    </div>
  )
}
