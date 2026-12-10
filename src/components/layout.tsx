import { Outlet } from '@tanstack/react-router'

import { API_BASE_URL } from '@/config'

export function RootLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-border/80 bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-4xl items-center gap-4 px-4 md:px-6">
          {/* A plain link: a full load, so leaving a quiz also unloads the participant interface running in it. */}
          <a
            href="/"
            className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <img src="/logo.svg" alt="Integrity Advocate" className="h-6 w-auto" />
            <span className="hidden font-display text-sm font-semibold tracking-tight text-muted-foreground sm:inline">
              Emulator
            </span>
          </a>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 md:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-border/80">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-1 px-4 py-4 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between md:px-6">
          <span>
            Integrity Advocate · test environment ·{' '}
            <a href="/admin" className="underline-offset-2 hover:text-foreground hover:underline">
              Course administration
            </a>
          </span>
          <span className="font-mono">{API_BASE_URL.replace(/^https?:\/\//, '')}</span>
        </div>
      </footer>
    </div>
  )
}
