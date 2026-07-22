"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

export function ScrollToTopOnRouteChange() {
  const pathname = usePathname()
  const previousPathname = useRef(pathname)

  useEffect(() => {
    if (previousPathname.current === pathname) return

    previousPathname.current = pathname
    window.scrollTo({ top: 0, left: 0, behavior: "auto" })
  }, [pathname])

  return null
}
