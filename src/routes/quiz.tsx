import { Navigate } from '@tanstack/react-router'
import { ArrowLeft, CheckCircle2, Square } from 'lucide-react'
import { useMemo } from 'react'

import { QuizForm } from '@/components/quiz-form'
import { Badge, Button, Callout, Spinner } from '@/components/ui'
import { APP_ID, PARTICIPANT_SCRIPT_URL } from '@/config'
import { currentParticipant } from '@/lib/identity'
import { useIntegritySession } from '@/lib/integrity-interface'
import { buildIntegrityScriptUrl, launchFor } from '@/lib/participant'
import { COURSE_ID, COURSE_TITLE, type QuizConfig, quizById } from '@/quizzes'

export function QuizPage({ quizId }: { quizId: string }) {
  const quiz = quizById(quizId)
  if (!quiz) return <Navigate to="/" replace />
  return <Quiz quiz={quiz} />
}

function Quiz({ quiz }: { quiz: QuizConfig }) {
  const participant = useMemo(() => currentParticipant(), [])
  const scriptUrl = useMemo(
    () =>
      buildIntegrityScriptUrl(
        PARTICIPANT_SCRIPT_URL,
        launchFor(participant, {
          appId: APP_ID,
          courseId: COURSE_ID,
          activityId: quiz.id,
          activationName: quiz.activationName,
        }),
      ),
    [participant, quiz],
  )
  const proctoring = useIntegritySession(scriptUrl)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {/* A plain link, not a router one: leaving the quiz must unload the participant interface with the page. */}
          <a
            href="/"
            className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground [&_svg]:size-3.5"
          >
            <ArrowLeft /> All quizzes
          </a>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{COURSE_TITLE}</p>
          <h1 className="font-display text-2xl font-semibold tracking-tight">{quiz.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            3 questions · no time limit · {quiz.fullScreen === null ? 'demo level, no license used' : 'proctored'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {proctoring.state === 'ready' ? (
            <Badge tone="success">
              <CheckCircle2 /> Proctoring active
            </Badge>
          ) : proctoring.state === 'ended' ? (
            <Badge tone="neutral">Session ended</Badge>
          ) : (
            <Badge tone="warning">
              <Spinner className="size-3 border" /> Starting proctoring…
            </Badge>
          )}
          {proctoring.state === 'ready' ? (
            <Button variant="danger" size="sm" onClick={proctoring.endSession}>
              <Square /> End session
            </Button>
          ) : null}
        </div>
      </div>

      {proctoring.state === 'loading' ? (
        <Callout tone="info">
          Integrity Advocate is setting up. Follow its steps (photo, ID, rules) before answering; the quiz unlocks once
          the session is active.
        </Callout>
      ) : null}
      {proctoring.state === 'ended' ? (
        <Callout tone="info">
          The proctoring session has ended. Reload the page to start another one, or go back to{' '}
          <a href="/" className="font-medium underline">
            all quizzes
          </a>
          .
        </Callout>
      ) : null}

      <QuizForm locked={proctoring.state !== 'ready'} />
    </div>
  )
}
