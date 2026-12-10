import { ArrowRight, FlaskConical, Maximize, Minimize, RotateCcw } from 'lucide-react'

import { Badge, Button, Card } from '@/components/ui'
import { COURSE_TITLE, QUIZZES, type QuizConfig } from '@/quizzes'

import { currentParticipant, resetParticipant } from '@/lib/identity'

/** The landing page: no sign-in, just the quizzes, told apart by full screen on, off, or the demo level. */
export function HomePage() {
  const participant = currentParticipant()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{COURSE_TITLE}</p>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Choose a quiz</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Every quiz is proctored by Integrity Advocate. Quizzes 1 and 2 differ only in full screen. Quiz 3 runs at the
          demo level, which uses no license.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {QUIZZES.map((quiz) => (
          <QuizCard key={quiz.id} quiz={quiz} />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span>
          Taking the quizzes as participant <span className="font-mono">{participant.username}</span>, kept in this
          browser only.
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            resetParticipant()
            window.location.reload()
          }}
        >
          <RotateCcw /> Start as a new participant
        </Button>
      </div>
    </div>
  )
}

function QuizCard({ quiz }: { quiz: QuizConfig }) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap gap-1.5">
        {quiz.fullScreen === null ? (
          <Badge tone="warning">
            <FlaskConical /> Demo level
          </Badge>
        ) : (
          <Badge tone={quiz.fullScreen ? 'brand' : 'neutral'}>
            {quiz.fullScreen ? <Maximize /> : <Minimize />} Full screen {quiz.fullScreen ? 'on' : 'off'}
          </Badge>
        )}
      </div>
      <h2 className="font-display text-lg font-semibold tracking-tight">{quiz.title}</h2>
      <p className="flex-1 text-sm text-muted-foreground">{quiz.summary}</p>
      {/* A plain link, not a router one: every quiz starts in a fresh page, so one participant interface per load. */}
      <a
        href={`/quiz/${quiz.id}`}
        aria-label={`Start ${quiz.title}`}
        className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-xs outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/40 [&_svg]:size-4"
      >
        Start quiz <ArrowRight />
      </a>
    </Card>
  )
}
