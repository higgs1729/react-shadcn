"use client"

/**
 * ヒーローの背景（本人 2026-12-17）。最新のデモリール（v15、71.1 秒。本人 12-18 検収）を 1 回だけ流し、終わったら最後の画で止める。
 * 流している間は Hero の文字とボタンを隠し、終わったら出す（出し方は portal-motion.tsx のタイプ表示と出現）。
 * 作り方と素材は docs/design-direction.md「ヒーローの背景（デモリール）」。
 *
 * - 自動再生は音なし。右下の「音を出す」がオンなら音ありで試し、断られたら音なしで流す。途中で切り替えたら従う
 * - 71 秒を待てない人のために「スキップ」を出す（最後の画へ飛んで文字を出す）。画面に触れる・スクロールする・
 *   Tab でボタンに来たときは、文字とボタンだけを先に出し、映像は暗がりの下で最後まで流す
 * - 再生できない（低電力モードなどで断られた・読み込みに失敗した）、LOAD_WAIT_MS までに回りださないときは、
 *   今までどおり止め絵（リールの 1 フレーム目）の上に文字とボタンをすぐ出す
 * - 映像は「動きを減らす」設定を見ずに流す（本人 2026-11-26）。縦の画面・狭い画面には小さい版を渡す。
 *   16:9 を切らずに見せる（横は Hero を 16:9 に寄せ、縦は画面の幅いっぱいの帯にして文字はその下。globals.css）
 * - 画面外・裏のタブでは止め、戻ったら続きから流す
 */
import { useEffect, useRef } from "react"

import { SOUND_EVENT } from "./sound-toggle"

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ""
/** 小さい版を渡す画面（縦の画面か、幅の狭い画面） */
const SMALL = "(orientation: portrait), (max-width: 900px)"
/** これまでに回りださなければ、文字とボタンを先に出す */
const LOAD_WAIT_MS = 3000

/** 文字とボタンを出す合図。portal-motion.tsx が待つ。html の data-hero-reel が "playing" の間は待ち、"done" で出す */
export const HERO_REEL_EVENT = "portal:hero-reel"

export function HeroWorld() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const skipRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const video = videoRef.current
    const skip = skipRef.current
    const hero = video?.closest<HTMLElement>(".hero")
    if (!video || !skip || !hero) return

    const root = document.documentElement
    root.dataset.heroReel = "playing"
    hero.classList.add("is-reel")

    let revealed = false
    let finished = false
    let inView = true
    const loadTimer = setTimeout(() => reveal(), LOAD_WAIT_MS)

    const reveal = () => {
      if (revealed) return
      revealed = true
      clearTimeout(loadTimer)
      hero.classList.add("is-revealed")
      root.dataset.heroReel = "done"
      window.dispatchEvent(new Event(HERO_REEL_EVENT))
      detachTriggers()
    }

    // 断られた（NotAllowedError）・扱えない（NotSupportedError）ときだけ止め絵に戻る。
    // 止めたことで前の play() が中断された（AbortError）のは失敗ではない
    const play = () => {
      video.play().catch((error: DOMException) => {
        if (error?.name === "AbortError") return
        if (!video.muted) {
          video.muted = true
          play()
          return
        }
        reveal()
      })
    }
    const sync = () => {
      if (finished) return
      if (inView && !document.hidden) play()
      else video.pause()
    }

    const onPlaying = () => {
      clearTimeout(loadTimer)
      video.classList.add("is-playing")
      hero.classList.add("is-reel-on")
    }
    const onEnded = () => {
      finished = true
      reveal()
    }
    const onSkip = () => {
      finished = true
      video.pause()
      if (Number.isFinite(video.duration)) video.currentTime = Math.max(0, video.duration - 0.05)
      reveal()
    }
    const onSound = (event: Event) => {
      const on = (event as CustomEvent<{ on: boolean }>).detail?.on
      video.muted = !on
    }

    // 文字とボタンだけを先に出す合図。スキップを押したときは onSkip に任せる
    const onPointer = (event: PointerEvent) => {
      if (skip.contains(event.target as Node)) return
      reveal()
    }
    const onScroll = () => {
      if (window.scrollY > 16) reveal()
    }
    const detachTriggers = () => {
      hero.removeEventListener("pointerdown", onPointer)
      hero.removeEventListener("focusin", reveal)
      window.removeEventListener("scroll", onScroll)
    }
    hero.addEventListener("pointerdown", onPointer)
    // Tab でボタンに来たら出す。スキップに来ただけでは出さない
    hero.addEventListener("focusin", reveal)
    const keepHidden = (event: FocusEvent) => event.stopPropagation()
    skip.addEventListener("focusin", keepHidden)
    window.addEventListener("scroll", onScroll, { passive: true })

    let soundOn = false
    try {
      soundOn = localStorage.getItem("portal:sound") === "on"
    } catch {}
    video.muted = !soundOn
    video.src = `${basePath}/hero/${window.matchMedia(SMALL).matches ? "hero-world-sm.mp4" : "hero-world.mp4"}`
    video.addEventListener("playing", onPlaying)
    video.addEventListener("ended", onEnded)
    video.addEventListener("error", reveal)
    skip.addEventListener("click", onSkip)
    window.addEventListener(SOUND_EVENT, onSound)
    // 再読み込みでページの途中にいるときは、待たずに出す
    onScroll()

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    observer.observe(hero)
    document.addEventListener("visibilitychange", sync)

    return () => {
      clearTimeout(loadTimer)
      detachTriggers()
      observer.disconnect()
      document.removeEventListener("visibilitychange", sync)
      window.removeEventListener(SOUND_EVENT, onSound)
      skip.removeEventListener("click", onSkip)
      skip.removeEventListener("focusin", keepHidden)
      video.removeEventListener("playing", onPlaying)
      video.removeEventListener("ended", onEnded)
      video.removeEventListener("error", reveal)
      video.pause()
      video.removeAttribute("src")
      video.load()
      video.classList.remove("is-playing")
      hero.classList.remove("is-reel", "is-reel-on", "is-revealed")
      delete root.dataset.heroReel
    }
  }, [])

  return (
    <>
      <div className="hero__world" aria-hidden="true">
        {/* 止め絵はリールの 1 フレーム目（本人 2026-11-29 の決め） */}
        <img src={`${basePath}/hero/hero-world.webp`} alt="" decoding="async" fetchPriority="high" />
        <video ref={videoRef} muted playsInline preload="auto" />
      </div>
      <button ref={skipRef} type="button" className="btn btn--sm hero__skip">
        スキップ
      </button>
    </>
  )
}
