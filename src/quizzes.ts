/**
 * The course and its quizzes: two licensed activities with their activation
 * names, plus one at the demo level.
 */

/** The course every tester's session is filed under on the IA side, and its title as the tester sees it. */
export const COURSE_ID = 'emulator'
export const COURSE_TITLE = 'Introduction to Biology'

export interface QuizConfig {
  /** The quiz in this site's URLs (`/quiz/<id>`) and the activity its sessions are filed under on the IA side. */
  id: string
  /** What the tester sees, and what the admin widget lists. Says whether full screen is on. */
  title: string
  /**
   * The activation (ruleset) the quiz launches with. Full screen is a rule of
   * the activation, not something this site can switch: each review app needs
   * an activation of this exact name (see README, "The IA application").
   */
  activationName: string
  /**
   * What the activation is expected to enforce; only drives the copy on the
   * pages. `null` for the demo level, whose rules are whatever the app's demo
   * activation carries.
   */
  fullScreen: boolean | null
  /** One line for the home page: what this quiz is for. */
  summary: string
}

/**
 * The activation name Integrity Advocate resolves to the app's demo
 * activation (any case). A demo session uses no license, so it starts even on
 * an app with none left.
 */
export const DEMO_ACTIVATION_NAME = 'demo'

/**
 * The quizzes a reviewer chooses between. The first two differ only in full
 * screen; the third runs at the demo level.
 */
export const QUIZZES: readonly QuizConfig[] = [
  {
    id: 'quiz-1',
    title: 'Quiz 1: full screen on',
    activationName: 'Review - full screen on',
    fullScreen: true,
    summary: 'The complete proctored experience: the quiz runs in full screen, and leaving it is flagged.',
  },
  {
    id: 'quiz-2',
    title: 'Quiz 2: full screen off',
    activationName: 'Review - full screen off',
    fullScreen: false,
    summary:
      'The same session without full screen, so you can reach what full screen hides: opening new tabs, switching windows.',
  },
  {
    id: 'quiz-3',
    title: 'Quiz 3: demo level',
    activationName: DEMO_ACTIVATION_NAME,
    fullScreen: null,
    summary:
      "Runs on the app's demo activation, which uses no license: the way to try a session when the app has no licenses left.",
  },
]

export function quizById(id: string): QuizConfig | undefined {
  return QUIZZES.find((q) => q.id === id)
}
