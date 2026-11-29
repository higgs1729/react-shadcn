// 一覧の正本。08（portfolio/webSites/sites/08-portal-axis/index.html）に直書き
// されていた内容をここへ移した。説明文は 2026-11-29 に AI の文の癖を抜いて書き直した(TASK-95。先頭 2 件は本人の言葉のまま)。ピックアップの並びは
// 本人の指定（2026-11-23）で ネフェリア → 事業 → 朝霧 → GAMEHUB → Studio。
//
// 08 は他サイトへ相対パス、アプリへは絶対 URL で飛んでいた。ここでは両方とも
// basePath から組む。dev（basePath 空）と本番（/react-shadcn）の両方で解決させ、
// かつアプリの URL を変えたときに直す場所を1つにするため。
import { ASSET_BASE_URL } from "./asset-base"

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

// GAMEHUB は静的 export を Pages ツリーへ合成している。dev だけは専用の dev
// サーバー（3001）を指す。NEXT_PUBLIC_GAMEHUB_URL は別配信を明示したいときだけ。
const gamehubHref =
  process.env.NEXT_PUBLIC_GAMEHUB_URL ??
  (process.env.NODE_ENV === "development"
    ? "http://localhost:3001/gamehub/"
    : `${basePath}/gamehub/`)

/**
 * 画像は 08 の素材をそのまま R2 で配信する。staging は
 * apps/portal/public/portal-previews/ で、`npm run upload:assets` を通すと
 * ローカル副本は消える（bucket が正本）。
 */
export function imagePath(fileName: string) {
  return `${ASSET_BASE_URL}/portal-previews/${fileName}`
}

export type Shot = {
  src: string
  /** 押して前面に来たときの説明。08 の data-cap。 */
  caption: string
}

export type PickLink = {
  label: string
  href: string
}

export type Pick = {
  id: string
  name: string
  claim: string
  description: string
  /** 2段落目。無ければ出さない。 */
  note?: string
  /** 空なら「開く」を出さない（公開先がまだ無い作品）。 */
  links: PickLink[]
  /** 手前から奥の順。3枚とも同じ作品の別カット。 */
  shots: Shot[]
  /** 映像のある作品だけ。短いループ(音なし)。poster は動画の 1 フレーム目。public/works/ に置く(本人 2026-11-29) */
  loop?: { src: string; poster: string; caption: string }
}

export type Entry = {
  id: string
  tag: "App" | "Site"
  title: string
  description: string
  href: string
  image: string
  alt: string
}

export const picks: Pick[] = [
  // 先頭の2件は、文を本人の言葉（就活の下書き）から取っている。
  // 金額・学校名・取引先の名前は本人の確認待ちなので載せていない。
  {
    id: "nephelia",
    name: "天空機関都市ネフェリア",
    claim: "AIを使えて、マイクラの建築もできる人は？",
    description:
      "私にしかできないことって何だろうと考えたのが始まりです。AIを使える人も、マイクラの建築ができる人もたくさんいます。でも両方できる人は極端に少ない。この特性を活かして作品を一つ作ろうと考えました。",
    note: "AIエージェントを指揮して、8日間で作りました。大きさは 7,500 × 4,000 × 3,700 ブロック、置いたブロックは約3億5,300万。",
    // 冒頭35秒の動画（限定公開）を載せるかは本人が決める。それまで「開く」を出さない
    links: [],
    // ループはデモリールに出ている 3 カット(冒頭 35 秒の 3.0 秒・本編の 54.5 秒・冒頭の 31.0 秒)だけをつないだ 3.9 秒。
    // リールは公開してよい物(profile/works/cadence-reel.md)。それより先の場面は使わない
    loop: {
      src: `${basePath}/works/nephelia-loop.mp4`,
      poster: `${basePath}/works/nephelia-loop.webp`,
      caption: "ネフェリアの空に浮かぶ都市を、カメラが回り込みながら映す短い映像",
    },
    shots: [
      {
        src: "p-nephelia-1.webp",
        caption: "天空機関都市ネフェリアの正面。中央の像と都市の全景",
      },
      {
        src: "p-nephelia-2.webp",
        caption: "ネフェリアの昼。大時計の塔と街並み",
      },
      {
        src: "p-nephelia-3.webp",
        caption: "ネフェリアの夕暮れ。街に灯りがともっている",
      },
    ],
  },
  {
    id: "cadence",
    name: "AIを使った動画制作の事業",
    claim: "目標を決めて、そこから逆算する",
    description:
      "まずYouTubeチャンネル「日本むかしぐらし」を、クラウドワークスで案件を勝ち取るための実績づくりとして始めました。そのチャンネルを実績として見せられるようになったことで、漫画動画をAIで作るパイプラインの案件が決まり、要件定義からテストまでを一人で担当しました。",
    note: "その後、クラウドワークスでの受注の実績をもとに自分から営業をかけはじめました。自分のチャンネルの運営もAIに任せられる仕組みにして、手を空けたぶんを受託と営業に回しています。",
    links: [
      { label: "CADENCE を開く", href: "https://studio-cadence.github.io/" },
      {
        label: "クラウドワークスのページを開く",
        href: "https://crowdworks.jp/public/employees/7167275",
      },
    ],
    // ループはデモリールの殺陣の場面(keep/battle/out/battle_v4.mp4 の 1.1〜3.2 秒、2.1 秒)。前後の円盤への切り替えは受託と同じ見た目なので入れない
    loop: {
      src: `${basePath}/works/cadence-loop.mp4`,
      poster: `${basePath}/works/cadence-loop.webp`,
      caption: "城門の前で、赤と黒の鎧の武者が刀を打ち合う実写調の AI 映像",
    },
    shots: [
      {
        // 3 枚は 2026-11-29 の公開ページ(Hero がサムネの壁になった版)を 1280x800 で撮った物。古い版は p-cadence-1〜3
        src: "p-cadence-wall-1.webp",
        caption:
          "CADENCE のトップ。作った動画のサムネが斜めの列で流れる",
      },
      {
        src: "p-cadence-wall-2.webp",
        caption: "CADENCE の見本の節。43 秒のデモリールと関ヶ原の長尺を、そのページで再生できる",
      },
      {
        src: "p-cadence-wall-3.webp",
        caption: "CADENCE のつくり方の節。5 つの工程と使っている道具、請けられる仕事",
      },
    ],
  },
  {
    id: "asagiri",
    name: "喫茶と焙煎 朝霧",
    claim: "縦組みで組んだ喫茶店のサイト",
    description:
      "架空の自家焙煎の喫茶店です。見出しを縦組みにし、トップは焙煎した豆の写真1枚を大きく使って、ほかの写真は少なくしました。",
    links: [{ label: "開く", href: `${basePath}/sites/01-asagiri-coffee/index.html` }],
    shots: [
      {
        src: "p-asagiri-1.webp",
        caption:
          "喫茶と焙煎 朝霧のトップページ。焙煎した豆の写真に縦組みの見出しが重なっている",
      },
      {
        src: "p-asagiri-2.webp",
        caption: "朝霧の紹介文。縦組みの見出しと、ハンドドリップの写真",
      },
      { src: "p-asagiri-3.webp", caption: "朝霧の焙煎豆の節。豆の写真が並んでいる" },
    ],
  },
  {
    id: "gamehub",
    name: "GAMEHUB",
    claim: "作ったゲームを1か所で遊べるアプリ",
    description:
      "これまでに作ったブラウザゲームを、1つのアプリから遊べるようにしました。今は3本で、注目タイトルの枠か一覧から選びます。",
    links: [{ label: "開く", href: gamehubHref }],
    shots: [
      {
        src: "p-gamehub-1.webp",
        caption:
          "GAMEHUB のトップ。注目タイトル PULSE//TRACE が大きく置かれている",
      },
      {
        src: "p-gamehub-2.webp",
        caption:
          "GAMEHUB の一覧。3本のゲームがカードで並び、上に検索欄がある",
      },
      {
        src: "p-gamehub-3.webp",
        caption: "PULSE//TRACE の実際の画面。4レーンにノーツが落ちてくる",
      },
    ],
  },
  {
    id: "studio",
    name: "AI Design System Studio",
    claim: "AIが画面を選んだ理由を残す道具",
    description:
      "要求、AIが出した画面の候補、採用した候補とその理由を、順に並べて見られるようにしました。",
    links: [{ label: "開く", href: `${basePath}/studio/overview/` }],
    shots: [
      {
        src: "p-studio-1.webp",
        caption:
          "AI Design System Studio の概要。要求から実装までの流れが4段で並んでいる",
      },
      {
        src: "p-studio-2.webp",
        caption: "AI Design System Studio の検証結果の画面",
      },
      {
        src: "p-studio-3.webp",
        caption:
          "AI Design System Studio のパターン在庫。画面の型がカードで並んでいる",
      },
    ],
  },
]

export const apps: Entry[] = [
  {
    id: "team-t",
    tag: "App",
    title: "Team T API Lab",
    description:
      "公開APIを目的やカテゴリで探し、仕様と返ってくる値をその場で見られます。",
    href: `${basePath}/team-t/`,
    image: "a-team-t.webp",
    alt: "Team T API Lab の画面。公開APIのカタログが並んでいる",
  },
  {
    id: "studio",
    tag: "App",
    title: "AI Design System Studio",
    description:
      "AIが要求から画面を選ぶまでの、候補と理由を並べて見られます。",
    href: `${basePath}/studio/overview/`,
    image: "a-studio.webp",
    alt: "AI Design System Studio の画面。UI設計の過程が並んでいる",
  },
  {
    id: "python-test",
    tag: "App",
    title: "データ分析試験 模擬問題集",
    description:
      "Python3エンジニア認定データ分析試験の練習問題。間違えた問題だけを解き直せます。",
    href: `${basePath}/python-test/`,
    image: "a-python-test.webp",
    alt: "データ分析試験 模擬問題集の画面。問題と選択肢が並んでいる",
  },
  {
    id: "gamehub",
    tag: "App",
    title: "GAMEHUB",
    description:
      "自作のブラウザゲームを集めたアプリ。注目タイトルか一覧から選びます。",
    href: gamehubHref,
    image: "a-gamehub.webp",
    alt: "GAMEHUB の画面。ブラウザゲームのカタログが並んでいる",
  },
]

// public/sites/ へ同梱した架空サイト。中身は webSites 側が正本で、ここは配信物。
// index.html まで書くのは 08 と同じ。public/ の中はルーティングの対象外で、
// next dev はディレクトリに index.html を返さない（GitHub Pages は返す）。
export const sites: Entry[] = [
  {
    id: "asagiri",
    tag: "Site",
    title: "喫茶と焙煎 朝霧",
    description:
      "自家焙煎の喫茶店。見出しを縦組みにし、写真の数を絞りました。",
    href: `${basePath}/sites/01-asagiri-coffee/index.html`,
    image: "w-asagiri.webp",
    alt: "喫茶と焙煎 朝霧のトップページ。焙煎した豆の写真に縦組みの見出しが重なっている",
  },
  {
    id: "aoyagi",
    tag: "Site",
    title: "税理士法人 あおやぎ会計",
    description:
      "税理士法人。料金表を全部載せるので、左に固定のメニューを置きました。",
    href: `${basePath}/sites/02-aoyagi-tax/index.html`,
    image: "w-aoyagi.webp",
    alt: "税理士法人 あおやぎ会計のトップページ。左に固定サイドバー、右に濃紺のヒーロー",
  },
  {
    id: "nagi",
    tag: "Site",
    title: "nagi",
    description: "美容室。1日8名までの小さな店なので、載せる物を減らしました。",
    href: `${basePath}/sites/03-nagi-salon/index.html`,
    image: "w-nagi.webp",
    alt: "美容室 nagi のトップページ。大きなロゴタイプと円弧、右に枝の写真",
  },
  {
    id: "tsunagime",
    tag: "Site",
    title: "ツナギメ",
    description: "在庫同期SaaS。3ページあるので、共通部分はビルドで合成しています。",
    href: `${basePath}/sites/04-tsunagime/index.html`,
    image: "w-tsunagime.webp",
    alt: "在庫同期SaaS ツナギメのトップページ。暗い地に大きな見出しと数値カード",
  },
  {
    id: "meguri",
    tag: "Site",
    title: "Meguri",
    description: "定期便管理SaaS。製品画面をCSSだけで組み、画像を使っていません。",
    href: `${basePath}/sites/05-meguri-saas/index.html`,
    image: "w-meguri.webp",
    alt: "定期便管理SaaS Meguri のトップページ。暗い地に青の差し色",
  },
]

/** 暗転の節から開く一本。08 は朝霧を指していた。 */
export const closingHref = sites[0].href
