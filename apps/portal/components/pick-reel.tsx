/* eslint-disable @next/next/no-img-element -- 静的 export。素材の寸法は決め打ちで持っている */
"use client"

/**
 * ピックアップの作品を、Hero と同じく画像・映像が主役の形で見せる(本人 2026-11-29)。
 * 作品ごとに媒体を画面いっぱいに固定(sticky)し、説明の板がスクロールでその上を流れてくる(scrollytelling)。
 * 手本: Apple の製品ページ(全面の映像に字を重ね、進むと次の場面へ)、Noxediem の全面の事例の切り替え。
 * - 1 作品の中では、スクロールの進みで場面(ループの映像 → 画像 3 枚)をフェードで切り替える
 * - 作品に入るときは少し拡大した所から等倍へ、出るときは暗くして次の作品へ渡す
 * - 映像は音なしのループ。画面に出ていて、その場面が表のときだけ読み込んで回す。poster は 1 フレーム目
 * - スマホは画像を切らずに全体を見せ(contain)、後ろに同じ絵をぼかして敷く。板は幅いっぱい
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

    const update = () => {
      frame = 0
      const vh = window.innerHeight
      const nav = document.querySelector<HTMLElement>(".nav")?.offsetHeight ?? 0
      document.documentElement.style.setProperty("--nav-h", `${nav}px`)
      const stage = vh - nav
      for (const a of articles) {
        const r = a.getBoundingClientRect()
        const scenes = a.querySelectorAll<HTMLElement>(".pick__scene")
        const n = scenes.length
        // 進み: 作品の頭がナビの下に着いた所で 0、作品の終わりが画面の下に着いた所で 1
        const p = clamp((nav - r.top) / Math.max(1, r.height - stage))
        const step = Math.min(n - 1, Math.floor(p * n * 0.999))
        // 入り: 作品の頭が画面の下から上がってくる間(拡大 → 等倍)。出: 作品の終わりが画面の下より上へ来てから
        const enter = clamp((vh - r.top) / stage)
        const leave = clamp((vh - r.bottom) / stage)
        a.style.setProperty("--enter", enter.toFixed(3))
        a.style.setProperty("--leave", leave.toFixed(3))
        scenes.forEach((s, i) => s.classList.toggle("is-on", i === step))
        a.querySelectorAll<HTMLElement>(".pick__dot").forEach((d, i) => d.classList.toggle("is-on", i === step))
        const cap = a.querySelector<HTMLElement>(".pick__cap")
        if (cap) cap.textContent = scenes[step]?.dataset.caption ?? ""
        // 板が帯に少しでも掛かっている間は帯を隠す(縦の重なりで見る。帯は板と横幅が重なる前提)
        const label = a.querySelector<HTMLElement>(".pick__label")
        const body = a.querySelector<HTMLElement>(".pick__body")
        if (label && body) {
          const lr = label.getBoundingClientRect()
          const br = body.getBoundingClientRect()
          const covered = br.top < lr.bottom + 16 && br.bottom > lr.top - 16 && br.left < lr.right && br.right > lr.left
          label.classList.toggle("is-covered", covered)
        }

        const visible = r.top < vh && r.bottom > nav
        a.querySelectorAll<HTMLVideoElement>("video").forEach((v) => {
          const on = visible && v.closest(".pick__scene")?.classList.contains("is-on") && !document.hidden
          if (on) {
            if (!v.src) v.src = v.dataset.src ?? ""
            v.muted = true
            void v.play().catch(() => {})
          } else if (!v.paused) v.pause()
        })
      }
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
            style={{ "--scenes": scenes.length } as React.CSSProperties}
          >
            <div className="pick__media">
              <div className="pick__frame">
                {scenes.map((s, i) => (
                  <figure className={i === 0 ? "pick__scene is-on" : "pick__scene"} key={s.src} data-caption={s.caption}>
                    {/* スマホで contain にしたときの余白を埋める、同じ絵のぼかし */}
                    <img className="pick__blur" src={s.kind === "video" ? s.poster : s.src} alt="" aria-hidden="true" loading="lazy" decoding="async" />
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
              </div>
            </div>

            <div className="pick__flow">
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
          </article>
        )
      })}
    </div>
  )
}
