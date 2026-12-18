import { useEffect, useRef, useState } from 'react'

export function usePolling(fn, intervalMs, deps, enabled = true) {
  const fnRef = useRef(fn)
  useEffect(() => {
    fnRef.current = fn
  })

  useEffect(() => {
    if (!enabled) return undefined
    let ugaseno = false
    let tajmer = null
    let kontroler = null

    const tick = async () => {
      if (ugaseno) return
      clearTimeout(tajmer)
      if (document.visibilityState === 'visible') {
        kontroler = new AbortController()
        try {
          await fnRef.current(kontroler.signal)
        } catch {

        }
      }
      if (!ugaseno) tajmer = setTimeout(tick, intervalMs)
    }

    const naVidljivost = () => {
      if (document.visibilityState === 'visible') tick()
    }

    tick()
    document.addEventListener('visibilitychange', naVidljivost)
    return () => {
      ugaseno = true
      clearTimeout(tajmer)
      kontroler?.abort()
      document.removeEventListener('visibilitychange', naVidljivost)
    }
  }, [intervalMs, enabled, ...deps])
}


export function useSada(intervalMs = 1000) {
  const [sada, setSada] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setSada(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return sada
}
