// 制作の手順(Method)の図と6段のカード(本人 2026-11-25「今の制作の流れに直し、図解で分かりやすく」)。
//
// 本人 2026-11-29: 動画に寄っていたので、建築・アプリ・サイト・動画のどれにも合う言葉に直した。
// 動画の手順は CADENCE のサイト(studio-cadence.github.io の「つくり方」)に置く。
// 例はネフェリア(profile/works/nephelia.md)とこの LP(実例の計測 → 規律とトークン → 部品 →
// lint・型・e2e → main への反映で公開)で実際にしたことだけを書く。
// 道具の名前は出さない。読む人(採用・依頼する人)に通じず、制作の仕組みは非公開と決めているため。
//
// 図は CSS 3D の斜めの床(CADENCE のリールの図 flow3d.tsx の「板を寝かせ、その上に節を立てる」)。
// 字は HTML のまま、動きは持たない(演出は座標系と重力場に隔離する規律。JS が無くても完成形)。
// 位置は globals.css の .mflow の節が持つ。ここは中身だけ。

type Step = {
  /** 床の上の箱の前の面に出す 2 字 */
  word: string
  title: string
  body: string
  /** 例。ネフェリア(profile/works/nephelia.md)とこのサイトでしたこと。事実だけを書く */
  build: string
  web: string
}

const steps: Step[] = [
  {
    word: "調査",
    title: "よくできた例を測る",
    body: "作り始める前に、同じ種類でよくできた物を何本か選び、大きさや秒数、余白を測っておきます。",
    build: "ほかの大型建築の大きさを調べて比べた",
    web: "参考のサイトの余白、字の組み、動きの秒数を測った",
  },
  {
    word: "設計",
    title: "決まりを書き出す",
    body: "測った結果から、色・寸法・構成の決まりを文書にします。手間のかかる工程に入る前に、ここで方向を確かめます。",
    build: "構想画を3案描き、そのうち1案に決めた",
    web: "配色・文字・余白の決まりと、画面の構成を書いた",
  },
  {
    word: "制作",
    title: "決まりに沿って作る",
    body: "決まりから部品を作り、組み合わせます。直すときも、まず決まりの方を直してから作り直します。",
    build: "AIエージェントに工程ごとに部品を作らせ、Pythonでワールドに書き出した",
    web: "決まりから部品を作り、静的なサイトとして書き出した",
  },
  {
    word: "検査",
    title: "機械で確かめる",
    body: "毎回同じ項目を機械で確かめます。外れたら、直るまで次へ進みません。",
    build: "Minecraftのサーバーに読み込んで確かめた",
    web: "構文と型の検査、操作の自動テスト、スマホとPCの表示",
  },
  {
    word: "公開",
    title: "目で見て出す",
    body: "最後は実物を見て決めます。出した版は残しておき、前の版といつでも比べられるようにします。",
    build: "どこにも触れずに浮いていた3,912ブロックを見つけて消し、完成にした",
    web: "mainに入れると、検査を通ったものだけが自動で公開される",
  },
  {
    word: "記録",
    title: "次に残す",
    body: "詰まった所とかかった時間を毎回書き残し、重い所から道具を直します。",
    build: "書き出しでメモリが63GB要って落ちたので、書き出し方を作り替えた",
    web: "決まりを文書に残し、次のサイトの土台にした",
  },
]

/* 箱の上の面の線画。24 四方、線は currentColor */
const icons = [
  // 分解: 枠を虫眼鏡で見る
  <g key="study">
    <rect x="2.5" y="4.5" width="13" height="10" rx="1.5" />
    <path d="M5.5 11.5l2.5-3 2 2 2-2.5" />
    <circle cx="16" cy="15" r="4" />
    <path d="M19 18l3 3" />
  </g>,
  // 設計: 升目の台割
  <g key="design">
    <rect x="3" y="3.5" width="18" height="17" rx="1.5" />
    <path d="M3 9h18M3 14.5h18M9.5 3.5v17" />
  </g>,
  // 組立: 重ねた層
  <g key="build">
    <path d="M12 3.5l8.5 4.25L12 12 3.5 7.75z" />
    <path d="M3.5 12L12 16.25 20.5 12" />
    <path d="M3.5 16.25L12 20.5l8.5-4.25" />
  </g>,
  // 検査: 枠の中の印
  <g key="check">
    <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
    <path d="M7.5 12.5l3 3 6-7" />
  </g>,
  // 納品: 箱と送り出す矢印
  <g key="deliver">
    <path d="M3.5 9.5h12v10h-12z" />
    <path d="M3.5 9.5l2-4h8l2 4" />
    <path d="M14 4.5h6.5M17.5 1.5l3 3-3 3" />
  </g>,
  // 改善: 回る矢印と上向き
  <g key="improve">
    <path d="M19.5 9A8 8 0 1 0 20 13.5" />
    <path d="M20.5 4v5h-5" />
    <path d="M12 15.5v-6M9.5 12L12 9.5l2.5 2.5" />
  </g>,
]

export function MethodFlow() {
  return (
    <>
      <figure className="mflow">
        {/* 図は下のカードと同じ中身の要約なので、読み上げはカードに任せる */}
        <div className="mflow__scene" aria-hidden="true">
          <div className="mflow__floor">
            {/* 床に引いた線路。広い図(3列×2段)と狭い図(2列×3段)で別の形を持ち、CSS で片方だけ出す */}
            <svg className="mflow__track mflow__track--wide" viewBox="0 0 760 440">
              <path className="mflow__loop" d="M198 132 H583 A40 40 0 0 1 623 172 V277 A40 40 0 0 1 583 317 H198" />
              <path className="mflow__chev" d="M299 124l10 8-10 8M512 124l10 8-10 8M615 219l8 10 8-10M522 309l-10 8 10 8M309 309l-10 8 10 8" />
              <path className="mflow__return" d="M140 317 H70 A30 30 0 0 1 40 287 V162 A30 30 0 0 1 70 132 H136" />
              <path className="mflow__chev mflow__chev--accent" d="M128 123l10 9-10 9" />
              <text className="mflow__note" x="52" y="231">
                次の回へ
              </text>
            </svg>
            <svg className="mflow__track mflow__track--narrow" viewBox="0 0 640 1120">
              <path className="mflow__loop" d="M166 246 V889 A40 40 0 0 0 206 929 H434 A40 40 0 0 0 474 889 V246" />
              <path className="mflow__chev" d="M158 412l8 10 8-10M158 754l8 10 8-10M315 921l10 8-10 8M466 764l8-10 8 10M466 422l8-10 8 10" />
              <path className="mflow__return" d="M474 150 V90 A30 30 0 0 0 444 60 H196 A30 30 0 0 0 166 90 V146" />
              <path className="mflow__chev mflow__chev--accent" d="M157 136l9 10 9-10" />
              <text className="mflow__note" x="320" y="42" textAnchor="middle">
                次の回へ
              </text>
            </svg>

            {/* 設計の後の確かめ。床に立てた札 */}
            <div className="mflow__sign">
              <span>確認</span>
            </div>

            {steps.map((step, i) => (
              <div className={`mflow__st mflow__st--${i + 1}`} key={step.word}>
                <span className="mflow__side" />
                <span className="mflow__front">{step.word}</span>
                <span className="mflow__top">
                  <span className="mflow__n">{String(i + 1).padStart(2, "0")}</span>
                  <svg viewBox="0 0 24 24">{icons[i]}</svg>
                </span>
              </div>
            ))}
          </div>
        </div>
        <figcaption className="mflow__cap">
          <span className="mflow__fig">Fig. 1</span>
          工程は6つ。最後に書き残したことを、次の作品で使う
        </figcaption>
      </figure>

      <ol className="cards">
        {steps.map((step, i) => (
          <li className="mcard" key={step.word}>
            <p className="mcard__n">
              {String(i + 1).padStart(2, "0")}
              <span className="mcard__w">{step.word}</span>
            </p>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
            <dl className="mcard__eg">
              <div>
                <dt>建築</dt>
                <dd>{step.build}</dd>
              </div>
              <div>
                <dt>サイト</dt>
                <dd>{step.web}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
    </>
  )
}
