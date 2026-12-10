import { useState } from 'react'

import { Badge, Button, Card, cn } from './ui'

interface Question {
  id: string
  prompt: string
  choices: readonly string[]
  answer: number
}

const QUESTIONS: readonly Question[] = [
  {
    id: 'q1',
    prompt: 'Which organelle is the site of most ATP production in a eukaryotic cell?',
    choices: ['Ribosome', 'Mitochondrion', 'Golgi apparatus', 'Lysosome'],
    answer: 1,
  },
  {
    id: 'q2',
    prompt: 'Photosynthesis converts light energy into chemical energy stored in which molecule?',
    choices: ['Glucose', 'Oxygen', 'Water', 'Carbon dioxide'],
    answer: 0,
  },
  {
    id: 'q3',
    prompt: 'The plasma membrane is best described as a…',
    choices: ['Rigid cellulose wall', 'Single layer of proteins', 'Phospholipid bilayer', 'Solid lipid sheet'],
    answer: 2,
  },
]

/** The mock quiz itself: three questions, locked until proctoring is active. */
export function QuizForm({ locked }: { locked: boolean }) {
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const complete = QUESTIONS.every((q) => answers[q.id] !== undefined)
  const score = QUESTIONS.filter((q) => answers[q.id] === q.answer).length

  return (
    <form
      className={locked ? 'pointer-events-none opacity-50' : undefined}
      aria-disabled={locked}
      onSubmit={(e) => {
        e.preventDefault()
        setSubmitted(true)
      }}
    >
      <fieldset disabled={locked || submitted} className="flex flex-col gap-4">
        {QUESTIONS.map((q, i) => (
          <Card key={q.id} className="p-5">
            <p className="text-sm font-medium">
              <span className="mr-2 font-mono text-xs text-muted-foreground">{i + 1}.</span>
              {q.prompt}
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {q.choices.map((choice, c) => {
                const checked = answers[q.id] === c
                const correct = submitted && c === q.answer
                const wrong = submitted && checked && c !== q.answer
                return (
                  <label
                    key={choice}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm transition-colors',
                      correct
                        ? 'border-emerald-300 bg-emerald-50'
                        : wrong
                          ? 'border-red-200 bg-red-50'
                          : checked
                            ? 'border-brand bg-brand-soft'
                            : 'border-border hover:bg-accent',
                    )}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      value={c}
                      checked={checked}
                      onChange={() => setAnswers((a) => ({ ...a, [q.id]: c }))}
                      className="accent-brand"
                    />
                    {choice}
                  </label>
                )
              })}
            </div>
          </Card>
        ))}
      </fieldset>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {submitted ? (
          <Badge tone="brand" className="text-sm">
            Submitted · {score} of {QUESTIONS.length} correct
          </Badge>
        ) : (
          <Button type="submit" size="lg" disabled={locked || !complete}>
            Submit answers
          </Button>
        )}
        {!submitted && !complete && !locked ? (
          <span className="text-xs text-muted-foreground">Answer every question to submit.</span>
        ) : null}
      </div>
    </form>
  )
}
