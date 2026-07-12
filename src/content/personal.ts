/** 診断（プロフィール）と、それに応じた「あなたの答え」の生成 */

export interface Profile {
  status: 'hs' | 'student' | 'worker' | 'other'
  hasIncome: boolean
  livingAlone: boolean
  isOver20: boolean
  hasVehicle: boolean
}

export const STATUS_LABEL: Record<Profile['status'], string> = {
  hs: '高校生',
  student: '大学生・専門学生',
  worker: '就職している',
  other: 'フリーター・その他',
}

export interface Question {
  id: keyof Profile
  question: string
  /** なぜ聞くかの1行説明 */
  why?: string
  options: { label: string; emoji: string; value: Profile[keyof Profile] }[]
}

export const QUESTIONS: Question[] = [
  {
    id: 'status',
    question: '今のあなたに一番近いのは？',
    why: '立場によって、かかる税金と手続きが変わります。',
    options: [
      { label: '高校生', emoji: '🎒', value: 'hs' },
      { label: '大学生・専門学生', emoji: '🎓', value: 'student' },
      { label: '就職している', emoji: '💼', value: 'worker' },
      { label: 'フリーター・その他', emoji: '🌱', value: 'other' },
    ],
  },
  {
    id: 'hasIncome',
    question: 'バイトや仕事の収入はある？',
    why: '収入のあるなしで、税金がかかるかどうかが決まります。',
    options: [
      { label: 'ある', emoji: '💰', value: true },
      { label: 'ない', emoji: '🙅', value: false },
    ],
  },
  {
    id: 'livingAlone',
    question: '一人暮らしをしている？',
    why: '一人暮らしの人だけに関係する手続きがあります。',
    options: [
      { label: 'している', emoji: '🏠', value: true },
      { label: 'していない（実家）', emoji: '👪', value: false },
    ],
  },
  {
    id: 'isOver20',
    question: '年齢は？',
    why: '20歳から国民年金が始まるためです。',
    options: [
      { label: '19歳以下', emoji: '🌱', value: false },
      { label: '20歳以上', emoji: '🌟', value: true },
    ],
  },
  {
    id: 'hasVehicle',
    question: '車やバイクを持っている？（原付もふくむ）',
    why: '持っているだけで毎年かかる税金があるためです。',
    options: [
      { label: '持っている', emoji: '🛵', value: true },
      { label: '持っていない', emoji: '🚶', value: false },
    ],
  },
]

/** now=もう関係ある / cond=条件しだい / later=まだ先 / no=いまは対象外 */
export type Relevance = 'now' | 'cond' | 'later' | 'no'

export interface PlanItem {
  id: string
  name: string
  emoji: string
  /** 10文字前後のひとこと（カードに表示する唯一の文） */
  short: string
  relevance: Relevance
  /** 「ふつう」レベルで見せる補足の1行 */
  line: string
  /** 「くわしい」レベルで見せる追加情報（数字・仕組み） */
  detail?: string[]
  topicId?: string
}

/** ホームのくわしさレベル */
export type Level = 'easy' | 'normal' | 'deep'

export const LEVEL_LABEL: Record<Level, string> = {
  easy: 'やさしい',
  normal: 'ふつう',
  deep: 'くわしい',
}

const LEVEL_KEY = 'seikatsu-level'

export function loadLevel(): Level {
  try {
    const v = localStorage.getItem(LEVEL_KEY)
    return v === 'normal' || v === 'deep' ? v : 'easy'
  } catch {
    return 'easy'
  }
}

export function saveLevel(l: Level) {
  localStorage.setItem(LEVEL_KEY, l)
}

export interface PlanSection {
  id: string
  title: string
  emoji: string
  lead?: string
  items: PlanItem[]
}

export function buildPlan(p: Profile): PlanSection[] {
  const isWorker = p.status === 'worker'
  const money: PlanItem[] = []
  const todo: PlanItem[] = []
  const care: PlanItem[] = []

  // ---- 払うお金 ----
  if (isWorker) {
    money.push({
      id: 'shotokuzei',
      name: '所得税',
      emoji: '💴',
      short: '給料から引かれてる',
      relevance: 'now',
      line: '毎月の給料から天引きされています。給与明細の「所得税」欄で確認できます。',
      detail: [
        '正式には「源泉徴収」。会社が概算で先に引き、12月の年末調整で精算される',
        '副業やかけもちがある年は、自分で確定申告が必要になることも',
      ],
      topicId: 'baito-tax',
    })
  } else if (p.hasIncome) {
    money.push({
      id: 'shotokuzei',
      name: '所得税',
      emoji: '💴',
      short: 'たくさん稼ぐとかかる',
      relevance: 'cond',
      line: 'バイト代が一定額を超えた月だけ、給料から先に引かれます（引かれすぎは取り戻せます）。',
      detail: [
        '年収がおよそ160万円までは実質かからない（2025年改正後の目安。学生はさらに軽くなる場合あり）',
        '月8万8千円をこえた月は先に引かれるが、年間で下回れば年末調整や確定申告で戻る',
      ],
      topicId: 'baito-tax',
    })
  } else {
    money.push({
      id: 'shotokuzei',
      name: '所得税',
      emoji: '💴',
      short: '今は払わなくてOK',
      relevance: 'no',
      line: '収入がないうちは払いません。バイトを始めたら関係してきます。',
      detail: ['かかるのは「働いて得たお金」。おこづかいや仕送りにはかからない'],
      topicId: 'baito-tax',
    })
  }

  money.push(
    p.hasIncome || isWorker
      ? {
          id: 'juminzei',
          name: '住民税',
          emoji: '🏘️',
          short: '次の年に請求が来る',
          relevance: 'cond',
          line: '前の年の収入が一定額を超えると、翌年の6月ごろから請求が来ます。後から来るのがワナ。',
          detail: [
            '前年の年収がおよそ100万円をこえるとかかる（市区町村で少しちがう）',
            'バイトを辞めたあと・引っ越したあとでも、前年分の紙は来るのでお金を残しておく',
          ],
          topicId: 'baito-tax',
        }
      : {
          id: 'juminzei',
          name: '住民税',
          emoji: '🏘️',
          short: '今は払わなくてOK',
          relevance: 'no',
          line: '収入がないうちは基本かかりません。',
          detail: ['前の年の収入で決まる税金。働き始めた年はかからず、翌年から来る'],
          topicId: 'baito-tax',
        },
  )

  if (isWorker) {
    money.push({
      id: 'nenkin',
      name: '年金',
      emoji: '👵',
      short: '給料から引かれてる',
      relevance: 'now',
      line: '「厚生年金」として給料から天引きされています。自分での手続きは不要。',
      detail: [
        '厚生年金は国民年金への「上乗せ」。保険料の半分は会社が払ってくれている',
        '給与明細の「厚生年金保険料」欄で金額を確認できる',
      ],
      topicId: 'nenkin-hoken',
    })
  } else if (p.isOver20) {
    const isStudent = p.status === 'student' || p.status === 'hs'
    money.push({
      id: 'nenkin',
      name: '国民年金',
      emoji: '👵',
      short: isStudent ? '学生は待ってもらえる' : '20歳から払う',
      relevance: 'now',
      line: isStudent
        ? '20歳から全員が対象。学生は「学生納付特例」を申請すれば在学中の支払いを待ってもらえます。'
        : '20歳から全員が対象。払うのがきびしいときは「免除・猶予」を申請できます。放置がいちばんダメ。',
      detail: isStudent
        ? [
            '金額は月1万7千円ほど（年度で変わる）',
            '「学生納付特例」は毎年申請する。待ってもらった分はあとから払える（追納）',
          ]
        : [
            '金額は月1万7千円ほど（年度で変わる）',
            '未納のまま放置すると、事故や病気のときの障害年金が受け取れないことがある',
          ],
      topicId: 'nenkin-hoken',
    })
  } else {
    money.push({
      id: 'nenkin',
      name: '国民年金',
      emoji: '👵',
      short: '20歳になったら',
      relevance: 'later',
      line: '20歳になった月から始まります。案内が届いたら放置しないのが鉄則。',
      detail: [
        '20歳の誕生月ごろに加入案内と納付書が届く',
        '学生なら「学生納付特例」を出せば在学中は待ってもらえる',
      ],
      topicId: 'nenkin-hoken',
    })
  }

  if (isWorker) {
    money.push({
      id: 'kenpo',
      name: '健康保険',
      emoji: '🏥',
      short: '給料から引かれてる',
      relevance: 'now',
      line: '勤め先の健康保険に加入し、給料から天引きされています。',
      detail: [
        '保険料は会社と半分ずつ。給与明細の「健康保険料」欄で確認できる',
        '病院で払うのが3割ですむのはこの保険のおかげ',
      ],
      topicId: 'shakai-hoken',
    })
  } else if (p.status === 'other') {
    money.push({
      id: 'kenpo',
      name: '健康保険',
      emoji: '🏥',
      short: '自分で入るかも',
      relevance: 'cond',
      line: '親の扶養に入っていれば払いません。外れている人は「国民健康保険」に自分で入って払います。保険証がどれか確認を。',
      detail: [
        '親の扶養なら支払い0円。年収130万円をこえる見込みになると外れる',
        '扶養に入っていない人は、市区役所で国民健康保険の手続きをして自分で払う',
      ],
      topicId: 'shakai-hoken',
    })
  } else {
    money.push({
      id: 'kenpo',
      name: '健康保険',
      emoji: '🏥',
      short: '今は親の保険でOK',
      relevance: p.hasIncome ? 'cond' : 'no',
      line: p.hasIncome
        ? '親の扶養に入っていれば自分では払いません。ただし稼ぎすぎると扶養から外れて自分で払うことに。'
        : '親の扶養に入っていれば自分では払いません。',
      detail: [
        '親の扶養なら支払いは0円',
        '年収130万円をこえる見込みになると扶養から外れて自分で払う（大きい会社のバイトは106万円のことも）',
      ],
      topicId: p.hasIncome ? 'fuyou' : 'shakai-hoken',
    })
  }

  if (isWorker) {
    money.push({
      id: 'koyou',
      name: '雇用保険',
      emoji: '🛟',
      short: '給料から引かれてる',
      relevance: 'now',
      line: '仕事を失ったときにお金を受け取れる保険。給料から自動で引かれています。',
      detail: [
        '給料の1%弱ほど。給与明細の「雇用保険料」欄にある',
        '辞めたあとの失業給付や、育休中のお金のもとになる',
      ],
      topicId: 'shushoku-taishoku',
    })
  }

  if (p.hasVehicle) {
    money.push({
      id: 'kuruma-zei',
      name: '車・バイクの税',
      emoji: '🛵',
      short: '毎年春に請求が来る',
      relevance: 'now',
      line: '持っているだけで毎年かかります。春に払う紙が届くので、コンビニなどで期限までに。原付も対象です。',
      detail: [
        '原付は年数千円、車は種類しだいで年1万〜数万円',
        '4月1日時点の持ち主に1年分かかる。手放すなら3月までに名義変更を',
      ],
    })
  }

  if (p.livingAlone) {
    money.push({
      id: 'nhk',
      name: 'NHK受信料',
      emoji: '📺',
      short: 'テレビを置いたら',
      relevance: 'cond',
      line: 'テレビ（チューナー付き機器含む）を置くと契約義務が発生します。置くかどうかで決まります。',
      detail: [
        'テレビのほか、チューナー付きのカーナビやレコーダーも対象',
        '学生向けの免除・家族割引がある。あてはまるか公式サイトで確認',
      ],
    })
  }

  // ---- やる手続き ----
  if (p.livingAlone) {
    todo.push({
      id: 'juminhyo',
      name: '住民票を移す',
      emoji: '📦',
      short: '引っ越したらすぐ',
      relevance: 'now',
      line: '引っ越しから14日以内が原則。まだなら早めに。',
      detail: [
        '前の役所で「転出届」→ 新しい役所で「転入届」の2ステップ',
        '移さないと、選挙の案内・免許の更新・給付金の紙が前の住所に行ってしまう',
      ],
      topicId: 'juminhyo',
    })
  }
  if (p.isOver20 && !isWorker) {
    const isStudent = p.status === 'student' || p.status === 'hs'
    todo.push({
      id: 'gakusei-tokurei',
      name: '年金の申請',
      emoji: '📮',
      short: 'はがきが来たら出す',
      relevance: 'now',
      line: isStudent
        ? '20歳になると加入案内が届きます。払えない場合も放置せず「学生納付特例」を申請。'
        : '20歳になると加入案内が届きます。払えない場合も放置せず「免除・猶予」を申請。',
      detail: [
        '市区役所か年金事務所で申請できる。マイナポータルからスマホでも',
        '申請しておけば「未納」あつかいにならず、あとから払うこともできる',
      ],
      topicId: 'nenkin-hoken',
    })
  }
  if (p.hasIncome && !isWorker) {
    todo.push({
      id: 'kakutei',
      name: '確定申告',
      emoji: '🧾',
      short: 'かけもちの人だけ',
      relevance: 'cond',
      line: 'バイトの掛け持ちや年の途中で辞めた年は関係あり。税金が戻ってくることも多いです。',
      detail: [
        '2月中旬〜3月中旬に、前の年のぶんを申告する',
        'かけもち・途中で辞めた・引かれすぎた人は、やると税金が戻ることが多い',
        'スマホ＋マイナカードで完結できる',
      ],
      topicId: 'kakutei-shinkoku',
    })
  }
  if (isWorker) {
    todo.push({
      id: 'nyusha',
      name: '入社の書類',
      emoji: '💼',
      short: '会社にまかせてOK',
      relevance: 'now',
      line: '入社時の手続きは会社がやってくれます。指示された書類を期限内に出せばOK。',
      detail: [
        'よく求められるのは：マイナンバー、基礎年金番号、給与振込口座、扶養控除等申告書',
        '前にバイトしていた人は、その年の「源泉徴収票」も',
      ],
      topicId: 'shushoku-taishoku',
    })
  }
  todo.push({
    id: 'mynumber',
    name: 'マイナカード',
    emoji: '🪪',
    short: 'あると便利',
    relevance: 'cond',
    line: '義務ではないけれど、あると住民票の取得や確定申告がスマホで済んで楽になります。',
    detail: [
      '住民票のコンビニ取得、確定申告、保険証がわりに使える',
      'スマホか市区役所で申請、受け取りは役所で本人確認',
    ],
    topicId: 'mynumber',
  })

  // ---- 気をつけること ----
  if (p.hasIncome && !isWorker) {
    care.push({
      id: 'kabe',
      name: '稼ぎすぎ',
      emoji: '🧱',
      short: '損するラインがある',
      relevance: 'cond',
      line: '親の扶養内で働くなら、年収がラインを超えそうか先に見積もっておくと安心。',
      detail: [
        'いちばん大きいのは保険の130万円（大きい会社のバイトは106万円のことも）。こえると自分で保険料を払う',
        '親の会社の「家族手当」の条件は会社ごとに別。ラインが近い人は親に確認',
      ],
      topicId: 'fuyou',
    })
    care.push({
      id: 'roudou',
      name: 'バイトの権利',
      emoji: '📄',
      short: 'バイトも有給とれる',
      relevance: 'cond',
      line: 'バイトにも有給はあります。契約書・給与明細は捨てずに保管を。',
      detail: [
        '週1日でも半年つづければ、日数に応じた有給がつく',
        '一方的なシフトカットは「休業手当」の対象になることがある',
        '契約書・給与明細・シフト表はスクショでも残しておく',
      ],
      topicId: 'yukyu',
    })
  }
  if (p.livingAlone) {
    care.push({
      id: 'chintai',
      name: '部屋の修理代',
      emoji: '🏠',
      short: '最初に写真を撮る',
      relevance: 'cond',
      line: '普通に住んでできた傷みの修理費は原則大家さん負担。入居時の写真が武器になります。',
      detail: [
        '日焼け・家具のあとなど、ふつうに住んでできた傷みは大家負担が原則（国のガイドラインあり）',
        '入居した日に部屋中の写真を撮って残す。退去時の請求は明細をもらって確認',
      ],
      topicId: 'chintai',
    })
  }
  care.push({
    id: 'keiyaku',
    name: 'うまい話',
    emoji: '🚨',
    short: '「絶対もうかる」はウソ',
    relevance: 'now',
    line: '18歳からは一人で契約でき、原則取り消せません。困ったら188へ電話。',
    detail: [
      '「もうかる」「今だけ」「先輩の紹介」はあやしいサイン',
      '訪問販売などはクーリングオフで取り消せる場合がある',
      '困ったら188（消費者ホットライン）へ。ひとりで抱えない',
    ],
    topicId: 'shouhisha',
  })

  return [
    { id: 'money', title: '払うお金', emoji: '💸', items: money },
    { id: 'todo', title: 'やること', emoji: '📝', items: todo },
    { id: 'care', title: '気をつけること', emoji: '⚠️', items: care },
  ]
}

/** 「やること」のチェック済みID */
const DONE_KEY = 'seikatsu-done'

export function loadDone(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(DONE_KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function saveDone(ids: string[]) {
  localStorage.setItem(DONE_KEY, JSON.stringify(ids))
}

const PROFILE_KEY = 'seikatsu-profile'

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (!raw) return null
    const p = JSON.parse(raw)
    if (typeof p !== 'object' || p === null || !('status' in p)) return null
    return p as Profile
  } catch {
    return null
  }
}

export function saveProfile(p: Profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p))
}

export function profileSummary(p: Profile): string {
  return [
    STATUS_LABEL[p.status],
    p.hasIncome ? '収入あり' : '収入なし',
    p.livingAlone ? '一人暮らし' : '実家暮らし',
    p.isOver20 ? '20歳以上' : '19歳以下',
  ].join('・')
}
