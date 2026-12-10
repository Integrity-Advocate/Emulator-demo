import { describe, expect, it } from 'vitest'

import { DEMO_ACTIVATION_NAME, QUIZZES, quizById } from './quizzes'

describe('quizzes', () => {
  it('offers one quiz with full screen on, one with it off, and one at the demo level', () => {
    expect(QUIZZES.map((q) => q.fullScreen)).toEqual([true, false, null])
    expect(QUIZZES.map((q) => q.activationName === DEMO_ACTIVATION_NAME)).toEqual([false, false, true])
  })

  it('says in every licensed quiz and activation name whether full screen is on', () => {
    for (const quiz of QUIZZES) {
      if (quiz.fullScreen === null) continue
      const label = `full screen ${quiz.fullScreen ? 'on' : 'off'}`
      expect(quiz.title).toContain(label)
      expect(quiz.activationName).toContain(label)
    }
  })

  it('keeps ids and names distinct, and finds a quiz by id', () => {
    expect(new Set(QUIZZES.map((q) => q.id)).size).toBe(QUIZZES.length)
    expect(new Set(QUIZZES.map((q) => q.activationName)).size).toBe(QUIZZES.length)
    expect(quizById('quiz-2')?.title).toBe('Quiz 2: full screen off')
    expect(quizById('quiz-3')?.activationName).toBe('demo')
    expect(quizById('nope')).toBeUndefined()
  })
})
