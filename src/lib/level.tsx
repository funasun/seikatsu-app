import { createContext, useContext, useState, type ReactNode } from 'react'
import { loadLevel, saveLevel, type Level } from '../content/personal'

/**
 * くわしさレベル（やさしい/ふつう/くわしい）のアプリ全体共有。
 * ヘッダーの切り替えボタンで変更し、各画面が情報量を変える。
 * 永続化は localStorage（personal.ts の loadLevel/saveLevel）。
 */
const LevelContext = createContext<{ level: Level; setLevel: (l: Level) => void }>({
  level: 'easy',
  setLevel: () => {},
})

export function LevelProvider({ children }: { children: ReactNode }) {
  const [level, setLevelState] = useState<Level>(loadLevel)
  const setLevel = (l: Level) => {
    setLevelState(l)
    saveLevel(l)
  }
  return <LevelContext.Provider value={{ level, setLevel }}>{children}</LevelContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLevel() {
  return useContext(LevelContext)
}
