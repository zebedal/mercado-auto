"use client"

import { useEffect, useState } from "react"

const TYPE_SPEED_MS = 92
const DELETE_SPEED_MS = 48
const HOLD_COMPLETE_MS = 3200
const HOLD_EMPTY_MS = 900

type TypewriterPhase = "typing" | "holding" | "deleting" | "resting"

export function TypewriterText({ text }: { text: string }) {
  const [visibleText, setVisibleText] = useState("")
  const [phase, setPhase] = useState<TypewriterPhase>("typing")

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => {
        if (phase === "typing") {
          const nextText = text.slice(0, visibleText.length + 1)
          setVisibleText(nextText)

          if (nextText === text) {
            setPhase("holding")
          }

          return
        }

        if (phase === "holding") {
          setPhase("deleting")
          return
        }

        if (phase === "deleting") {
          const nextText = visibleText.slice(0, -1)
          setVisibleText(nextText)

          if (!nextText) {
            setPhase("resting")
          }

          return
        }

        setPhase("typing")
      },
      phase === "typing"
        ? TYPE_SPEED_MS
        : phase === "deleting"
          ? DELETE_SPEED_MS
          : phase === "holding"
            ? HOLD_COMPLETE_MS
            : HOLD_EMPTY_MS
    )

    return () => window.clearTimeout(timeoutId)
  }, [phase, text, visibleText])

  return (
    <span aria-label={text} className="relative inline-grid min-h-[1.4em] min-w-[min(100%,var(--typewriter-width))] items-center text-primary [--typewriter-width:22ch] sm:[--typewriter-width:23ch]">
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">
        {text}
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1 inline-flex items-center whitespace-nowrap">
        <span>{visibleText}</span>
        <span className="ml-1 inline-block h-[1.05em] w-px animate-pulse bg-primary" />
      </span>
    </span>
  )
}
