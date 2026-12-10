/**
 * What the Integrity Advocate participant script exposes to the host page:
 * `IA_Ready` on `document` once the session is set up, and
 * `window.IntegrityAdvocate.endSession()`.
 */

import { useEffect, useState } from 'react'

export const IA_READY_EVENT = 'IA_Ready'

export interface IntegrityAdvocateGlobal {
  endSession: () => void
}

declare global {
  interface Window {
    IntegrityAdvocate?: IntegrityAdvocateGlobal
  }
}

export type ProctoringState = 'loading' | 'ready' | 'ended'

/**
 * Loads the participant script once for this page and follows its state.
 * The script boots itself and mutates the document, so it lives outside
 * React's tree and is never removed: a second launch is a page reload.
 */
export function useIntegritySession(scriptUrl: string): {
  state: ProctoringState
  endSession: () => void
} {
  const [state, setState] = useState<ProctoringState>('loading')

  useEffect(() => {
    const onReady = () => setState((s) => (s === 'ended' ? s : 'ready'))
    document.addEventListener(IA_READY_EVENT, onReady)
    if (!document.querySelector(`script[src="${CSS.escape(scriptUrl)}"]`)) {
      const script = document.createElement('script')
      script.src = scriptUrl
      script.async = true
      document.body.appendChild(script)
    }
    return () => document.removeEventListener(IA_READY_EVENT, onReady)
  }, [scriptUrl])

  const endSession = () => {
    const ia = window.IntegrityAdvocate
    if (!ia) return
    ia.endSession()
    setState('ended')
  }

  return { state, endSession }
}
