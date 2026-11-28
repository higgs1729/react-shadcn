/* eslint-disable @next/next/no-img-element -- 静的 export。素材の寸法は決め打ちで持っている */
"use client"

/**
 * ピックアップの作品を、Hero と同じく画像・映像が主役の形で見せる(本人 2026-11-29)。
 * 作品ごとに媒体を画面いっぱいに固定(sticky)し、説明はスター・ウォーズの始まりの文字のように、奥へ傾いた面を
 * スクロールに合わせて遠ざかりながら流れる(本人 11/29 の 2 回目。板で画像を覆うと場面が見えなかったため)。
 * 手本: Apple の製品ページ(全面の映像、進むと次の場面へ)、CSS で再現したスター・ウォーズの文字
 * (CSS-Tricks・meziantou・Christopher Kade など。親に perspective、面を rotateX で寝かせ下の辺を軸にする)。
 * - PC は画像の下 4 割ほどに暗いグラデーションを敷き、そこだけで文字を流す。画像の上半分は常に見える
 * - スマホは画像を上に切らずに置き、作品名の帯をその下、文字はさらに下の空いた所で流す。画像は覆わない
 * - 文字は自動では流さない(スクロールしない人も読める)。手前の行は等倍、奥の行は小さく薄く消える
 * - 1 作品の中では、スクロールの進みで場面(ループの映像 → 画像 3 枚)をフェードで切り替える
 * - 作品に入るときは少し拡大した所から等倍へ、出るときは暗くして次の作品へ渡す
 * - 映像は音なしのループ。画面に出ていて、その場面が表のときだけ読み込んで回す。poster は 1 フレーム目
 * 分身(avatar-guide.tsx)は #panel-pick .pick と .pick__body を目印に横へ立つので、この 2 つの名前は変えない
 */
import { useEffect, useRef } from "react"

import { imagePath, picks, type Pick } from "../lib/works"

type Scene = { kind: "video"; src: string; poster: string; caption: string } | { kind: "img"; src: string; caption: string }

function scenesOf(pick: Pick): Scene[] {
  const shots: Scene[] = pick.shots.map((s) => ({ kind: "img", src: imagePath(s.src), caption: s.caption }))
  return pick.loop ? [{ kind: "video", ...pick.loop }, ...shots] : shots
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))

export function PickReel({ hidden }: { hidden: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || hidden) return
    const articles = [...root.querySelectorAll<HTMLElement>(".pick")]
    let frame = 0

    // 1 スクロールで文字が進む量(px/px)と、作品に入った時から見せておく冒頭の量(舞台の高さに対する割合)
    const RATE = 1
    const FIRST_LINES = 0.3
    const narrow = window.matchMedia("(max-width: 40em)")

    const update = () => {
      frame = 0
      const vh = window.innerHeight
      const nav = document.querySelector<HTMLElement>(".nav")?.offsetHeight ?? 0
      const stage = vh - nav
      document.documentElement.style.setProperty("--nav-h", `${nav}px`)
      articles.forEach((a, index) => {
        const well = a.querySelector<HTMLElement>(".pick__well")
        const body = a.querySelector<HTMLElement>(".pick__body")
        const flow = a.querySelector<HTMLElement>(".pick__flow")
        const media = a.querySelector<HTMLElement>(".pick__stage")
        if (!well || !body || !flow || !media) return
        // 出口(本人 11/29 の 4 回目): 次の作品(最後の作品の次は「制作の手順」)は下からせり上がり、この作品の画像の手前で止まる。
        // 重ねるのは画像の下の部分だけ = スマホは帯と舞台と下の余白。PC は画像が全面なので重ねず、最後の行が手前を過ぎた所から
        // 普通のスクロールでつなぐ(下 4 割に重ねる形は、前の作品の画像の下が隠れた)。その後は一緒に普通に上へ抜ける
        const overlap = narrow.matches ? Math.round(stage - media.offsetHeight) : 0
        const next = articles[index + 1] ?? document.querySelector<HTMLElement>("#method")
        if (next) next.style.marginTop = `${-overlap}px`
        // 長さ: 文字の量に合わせる(空のスクロールを作らない)。最後の行が舞台の手前を過ぎる所(s1)で次がせり上がり始める
        const full = well.clientHeight
        const y0 = full * FIRST_LINES
        const s1 = Math.max(stage * 0.4, (body.offsetHeight - y0) / RATE)
        const want = Math.round(s1 + stage + overlap)
        if (Math.abs(flow.offsetHeight - want) > 1) flow.style.height = `${want}px`

        const r = a.getBoundingClientRect()
        // s: 作品の頭がナビの下に着いてから進んだ量。負なら画面の下から上がってくる途中
        const s = nav - r.top
        const scenes = a.querySelectorAll<HTMLElement>(".pick__scene")
        const n = scenes.length
        // 場面は、次がせり上がり終わるまでで割る(最後の場面も止まって見える時間を取る)
        const step = Math.min(n - 1, Math.max(0, Math.floor((s / (s1 + overlap * 0.5)) * n * 0.999)))
        a.style.setProperty("--enter", clamp((vh - r.top) / stage).toFixed(3))
        scenes.forEach((sc, i) => sc.classList.toggle("is-on", i === step))
        a.querySelectorAll<HTMLElement>(".pick__dot").forEach((d, i) => d.classList.toggle("is-on", i === step))
        const cap = a.querySelector<HTMLElement>(".pick__cap")
        if (cap) cap.textContent = scenes[step]?.dataset.caption ?? ""
        // 文字: 作品に入った時から冒頭の行が見えていて、スクロールした分だけ奥へ進む
        body.style.transform = `translateY(${(-(y0 + Math.max(0, s) * RATE)).toFixed(1)}px)`

        const visible = r.top < vh && r.bottom > nav
        a.querySelectorAll<HTMLVideoElement>("video").forEach((v) => {
          const on = visible && v.closest(".pick__scene")?.classList.contains("is-on") && !document.hidden
          if (on) {
            if (!v.src) v.src = v.dataset.src ?? ""
            v.muted = true
            void v.play().catch(() => {})
          } else if (!v.paused) v.pause()
        })
      })
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener("scroll", request, { passive: true })
    window.addEventListener("resize", request)
    document.addEventListener("visibilitychange", request)
    update()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", request)
      window.removeEventListener("resize", request)
      document.removeEventListener("visibilitychange", request)
      // 別のタブ(アプリ・サイト)に替えたら、「制作の手順」を重ねない
      const method = document.querySelector<HTMLElement>("#method")
      if (method) method.style.marginTop = ""
    }
  }, [hidden])

  return (
    <div className="picks" id="panel-pick" role="tabpanel" aria-labelledby="tab-pick" hidden={hidden} ref={rootRef}>
      {picks.map((pick, index) => {
        const scenes = scenesOf(pick)
        return (
          <article
            className={index % 2 === 1 ? "pick pick--flip" : "pick"}
            key={pick.id}
            style={{ "--scenes": scenes.length, zIndex: index + 1 } as React.CSSProperties}
          >
            <div className="pick__media">
              <div className="pick__frame">
                <div className="pick__stage">
                {scenes.map((s, i) => (
                  <figure className={i === 0 ? "pick__scene is-on" : "pick__scene"} key={s.src} data-caption={s.caption}>
                    {s.kind === "video" ? (
                      <video
                        className="pick__fill"
                        muted
                        loop
                        playsInline
                        preload="none"
                        poster={s.poster}
                        data-src={s.src}
                        aria-label={s.caption}
                      />
                    ) : (
                      <img className="pick__fill" src={s.src} width="1000" height="625" loading="lazy" decoding="async" alt={s.caption} />
                    )}
                  </figure>
                ))}
                </div>
                <div className="pick__shade" aria-hidden="true" />
                <div className="pick__label" aria-hidden="true">
                  <span className="pick__no">
                    {String(index + 1).padStart(2, "0")} / {String(picks.length).padStart(2, "0")}
                  </span>
                  <span className="pick__label-name">{pick.name}</span>
                  <span className="pick__dots">
                    {scenes.map((s, i) => (
                      <span className={i === 0 ? "pick__dot is-on" : "pick__dot"} key={s.src} />
                    ))}
                  </span>
                  <span className="pick__cap">{scenes[0].caption}</span>
                </div>
                <div className="pick__well">
                <div className="pick__crawl">
                  <div className="pick__tilt">
                    <div className="pick__body">
                      <h3 className="pick__t">
                        <span className="pick__name">{pick.name}</span>
                        <span className="pick__claim">{pick.claim}</span>
                      </h3>
                      <p className="pick__d">{pick.description}</p>
                      {pick.note ? <p className="pick__d">{pick.note}</p> : null}
                      {pick.links.map((link) => (
                        <a className="pick__go" href={link.href} key={link.href}>
                          {link.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
                </div>
              </div>
            </div>

            {/* スクロールの長さだけを持つ(高さは文字の量から update が決める)。媒体と文字は上の sticky の中で動く */}
            <div className="pick__flow" aria-hidden="true" />
          </article>
        )
      })}
    </div>
  )
}
