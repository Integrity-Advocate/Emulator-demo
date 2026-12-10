import { ExternalLink, RefreshCw, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Badge, Button, Callout, Card, Spinner } from '@/components/ui'
import { APP_ID, APP_SECRET, LTI_ADMIN_LAUNCH_URL } from '@/config'
import { signAdminLaunch, type LtiLaunch } from '@/lib/lti'
import { adminWidgetActivityId } from '@/lib/participant'
import { COURSE_ID, COURSE_TITLE, QUIZZES } from '@/quizzes'

const IFRAME_NAME = 'frmIntegrityAdvocateAdmin'

/**
 * The course and quizzes the Admin widget lists. The course id is the one the
 * quiz pages launch with; each activity id is the widget's composite
 * `<courseId>_<activityId>` form, which is how it files a quiz under the
 * course (see adminWidgetActivityId).
 */
const COURSES = [{ id: COURSE_ID, name: COURSE_TITLE }]
const ACTIVITIES = QUIZZES.map((q) => ({ id: adminWidgetActivityId(COURSE_ID, q.id), name: q.title }))

/** Who the widget is opened as: one fixed admin, since nobody signs in here. */
const ADMIN = {
  id: 'emulator-admin',
  firstName: 'Emulator',
  lastName: 'Admin',
  email: 'jo-tester+admin@integrityadvocate.com',
}

async function launchAdmin(): Promise<LtiLaunch> {
  if (!APP_SECRET) {
    throw new Error("the app's secret is not set. Put VITE_APP_SECRET in .env and restart the dev server (or rebuild)")
  }
  return signAdminLaunch({
    launchUrl: LTI_ADMIN_LAUNCH_URL,
    appId: APP_ID,
    appSecret: APP_SECRET,
    user: ADMIN,
    courses: COURSES,
    activities: ACTIVITIES,
  })
}

/** Nobody signs in: the page signs the Admin widget launch itself and posts it into the iframe. */
export function AdminPage() {
  // Each relaunch bumps `attempt`; a result is only shown for the attempt it
  // belongs to, so a stale answer never replaces a newer launch.
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ attempt: number; launch?: LtiLaunch; error?: string }>({ attempt: -1 })
  const launch = result.attempt === attempt ? (result.launch ?? null) : null
  const error = result.attempt === attempt ? (result.error ?? null) : null
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    let cancelled = false
    launchAdmin()
      .then((signed) => {
        if (!cancelled) setResult({ attempt, launch: signed })
      })
      .catch((e: unknown) => {
        if (!cancelled) setResult({ attempt, error: e instanceof Error ? e.message : String(e) })
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  useEffect(() => {
    if (launch) formRef.current?.submit()
  }, [launch])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Course administration</p>
          <h1 className="font-display text-2xl font-semibold tracking-tight">{COURSE_TITLE}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enable Integrity Advocate on the quizzes the reviewers take. The Integrity Advocate admin opens below.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {launch ? (
            <Badge tone="success">
              <ShieldCheck /> Launch signed
            </Badge>
          ) : error ? (
            <Badge tone="warning">Launch failed</Badge>
          ) : (
            <Badge tone="neutral">
              <Spinner className="size-3 border" /> Signing launch…
            </Badge>
          )}
          <Button variant="outline" size="sm" onClick={() => setAttempt((n) => n + 1)}>
            <RefreshCw /> Relaunch
          </Button>
        </div>
      </div>

      <Card className="p-5">
        <h2 className="font-display text-base font-semibold tracking-tight">What to do</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
          <li>
            In the Integrity Advocate admin below, find the quizzes under{' '}
            <strong className="text-foreground">{COURSE_TITLE}</strong>.
          </li>
          <li>Enable Integrity Advocate on each.</li>
          <li>Set full screen per quiz, as its name says:</li>
        </ol>
        <ul className="mt-3 flex flex-col gap-2">
          {QUIZZES.map((q) => (
            <li key={q.id} className="rounded-md border border-border px-3 py-2 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <strong>{q.title}</strong>
                {q.fullScreen === null ? (
                  <Badge tone="warning">Demo level</Badge>
                ) : (
                  <Badge tone={q.fullScreen ? 'brand' : 'neutral'}>Full screen {q.fullScreen ? 'on' : 'off'}</Badge>
                )}
              </div>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                activation {q.activationName} · activity {q.id} · listed to the widget as{' '}
                {adminWidgetActivityId(COURSE_ID, q.id)}
              </p>
            </li>
          ))}
        </ul>
      </Card>

      {error ? <Callout tone="error">Could not open the Integrity Advocate admin: {error}</Callout> : null}
      {launch ? (
        <form ref={formRef} method="POST" action={launch.launchUrl} target={IFRAME_NAME} className="hidden" aria-hidden>
          {Object.entries(launch.fields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
        </form>
      ) : null}

      <iframe
        name={IFRAME_NAME}
        title="Integrity Advocate admin"
        className="h-[900px] w-full rounded-xl border border-border bg-white shadow-xs"
      />

      {launch ? (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ExternalLink className="size-3" /> Posted to <span className="font-mono">{launch.launchUrl}</span>
        </p>
      ) : null}
    </div>
  )
}
