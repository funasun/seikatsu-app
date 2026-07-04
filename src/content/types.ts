export type CategoryId = 'money' | 'contract' | 'procedure'

export interface Category {
  id: CategoryId
  name: string
  emoji: string
  description: string
}

export interface Source {
  name: string
  url: string
}

/** 専門用語とその場での1行言い換え */
export interface Term {
  word: string
  plain: string
}

export interface Section {
  heading: string
  points: string[]
  terms?: Term[]
}

export interface Topic {
  id: string
  category: CategoryId
  /** 行動指向の見出し */
  title: string
  /** 1〜2行の要約 */
  catch: string
  /** 更新日 YYYY-MM-DD */
  updated: string
  /** 日常語の検索タグ */
  tags: string[]
  /** 「確認すべき点」チェックリスト */
  checkpoints: string[]
  sections: Section[]
  sources: Source[]
  related?: string[]
}

export interface FlowLink {
  label: string
  topicId?: string
  url?: string
}

export interface FlowStep {
  id: string
  /** ステップの短い名前 */
  label: string
  /** 次にやること（常に1つ） */
  action: string
  /** 補足の短い説明 */
  why?: string
  /** 折りたたみの中の詳細 */
  detail?: string[]
  terms?: Term[]
  links?: FlowLink[]
}

export interface FlowBranch {
  id: string
  title: string
  emoji: string
  steps: FlowStep[]
}

export interface Flow {
  id: string
  title: string
  lead: string
  updated: string
  branches: FlowBranch[]
  sources: Source[]
}

export interface EventDef {
  id: string
  title: string
  emoji: string
  catch: string
  tags: string[]
  topicIds: string[]
  depth: 'deep' | 'skeleton'
  /** deep の場合に対応するフローID */
  flowId?: string
}
