import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router'

import { RootLayout } from './components/layout'
import { AdminPage } from './routes/admin'
import { HomePage } from './routes/home'
import { QuizPage } from './routes/quiz'

const rootRoute = createRootRoute({ component: RootLayout })

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage })
const quizRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/quiz/$quizId',
  component: function QuizRoute() {
    const { quizId } = quizRoute.useParams()
    return <QuizPage quizId={quizId} />
  },
})
const adminRoute = createRoute({ getParentRoute: () => rootRoute, path: '/admin', component: AdminPage })

export const router = createRouter({
  routeTree: rootRoute.addChildren([homeRoute, quizRoute, adminRoute]),
  defaultNotFoundComponent: HomePage,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
