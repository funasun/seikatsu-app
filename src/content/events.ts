import type { EventDef } from './types'

export const EVENTS: EventDef[] = [
  {
    id: 'quit-baito',
    title: 'バイトを辞めたい・トラブルになった',
    emoji: '🆘',
    catch: '辞められない、シフトを減らされた、有給をくれない、給料が来ない。やることを1つずつ案内します。',
    tags: ['辞めたい', 'やめたい', 'シフト減らされた', '有給くれない', '給料未払い', 'ブラックバイト', '辞めさせてくれない'],
    topicIds: ['shift-kaiko', 'yukyu', 'kakutei-shinkoku'],
    depth: 'deep',
    flowId: 'quit-baito',
  },
  {
    id: 'start-baito',
    title: 'バイトを始める・増やす',
    emoji: '🔰',
    catch: '契約書の確認と、稼ぎすぎたときに何が起きるかを先に知っておくと安心です。',
    tags: ['バイト始める', '掛け持ち', 'シフト増やす', '面接受かった', '稼ぎたい'],
    topicIds: ['shift-kaiko', 'baito-tax', 'fuyou', 'kinrou-gakusei', 'shakai-hoken'],
    depth: 'skeleton',
  },
  {
    id: 'hitorigurashi',
    title: '一人暮らしを始める',
    emoji: '🏠',
    catch: '部屋の契約でもめないための確認と、引っ越し後の役所手続きをまとめて。',
    tags: ['一人暮らし', '引っ越し', '部屋探し', '上京', '進学で引っ越す'],
    topicIds: ['chintai', 'juminhyo', 'mynumber', 'kaiyaku'],
    depth: 'skeleton',
  },
  {
    id: 'shougakukin',
    title: '奨学金を借りる・返す',
    emoji: '🎓',
    catch: '奨学金は「借金」です。借りる前・返す前に確認すべきことを整理します。',
    tags: ['奨学金', 'JASSO', '返済', '借りる', '学費'],
    topicIds: ['kakutei-shinkoku', 'nenkin-hoken'],
    depth: 'skeleton',
  },
  {
    id: 'naitei',
    title: '内定をもらった・入社する',
    emoji: '💼',
    catch: '入社前後は書類ラッシュ。何のための書類か分かっていると落ち着いて動けます。',
    tags: ['内定', '入社', '新卒', '就職', '社会人になる'],
    topicIds: ['shushoku-taishoku', 'nenkin-hoken', 'shakai-hoken', 'baito-tax'],
    depth: 'skeleton',
  },
  {
    id: 'sumaho-subsc',
    title: 'スマホを契約する・サブスクを解約する',
    emoji: '📱',
    catch: '自分名義の契約デビューでつまずきやすいポイントと、解約の作法。',
    tags: ['スマホ', '携帯', 'サブスク', '解約', '乗り換え', '違約金'],
    topicIds: ['kaiyaku', 'shouhisha'],
    depth: 'skeleton',
  },
]

export function getEvent(id: string): EventDef | undefined {
  return EVENTS.find((e) => e.id === id)
}
