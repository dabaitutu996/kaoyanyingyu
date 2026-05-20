import { useState, useEffect, useCallback } from "react"

export function useMobile(breakpoint = 768) {
  const query = `(max-width: ${breakpoint}px)`
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false
  )

  const handleChange = useCallback((e: MediaQueryListEvent) => {
    setIsMobile(e.matches)
  }, [])

  useEffect(() => {
    const mql = window.matchMedia(query)
    mql.addEventListener("change", handleChange)
    return () => mql.removeEventListener("change", handleChange)
  }, [query, handleChange])

  return isMobile
}
