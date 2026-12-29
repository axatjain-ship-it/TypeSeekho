import { type ReactNode, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';

import { AppShell } from './components/layout/AppShell';
import {
  CatchTheLetterPage,
  HelpPage,
  HomePage,
  LearnPage,
  LessonDetailPage,
  NotFoundPage,
  PlayHubPage,
  PracticePage,
  PracticeRunnerPage,
  PrivacyPage,
  ProgressPage,
  RocketTypingPage,
  TypingTestPage,
  TypingTestRunPage,
} from './routes/LazyPages';

function withSuspense(element: ReactNode) {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          className="flex min-h-64 items-center justify-center text-sm text-ink-soft"
        >
          Loading page...
        </div>
      }
    >
      {element}
    </Suspense>
  );
}

export const routeObjects = [
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: withSuspense(<HomePage />),
      },
      {
        path: 'learn',
        element: withSuspense(<LearnPage />),
      },
      {
        path: 'learn/:lessonId',
        element: withSuspense(<LessonDetailPage />),
      },
      {
        path: 'practice',
        element: withSuspense(<PracticePage />),
      },
      {
        path: 'practice/:drillId',
        element: withSuspense(<PracticeRunnerPage />),
      },
      {
        path: 'play',
        element: withSuspense(<PlayHubPage />),
      },
      {
        path: 'play/catch-the-letter',
        element: withSuspense(<CatchTheLetterPage />),
      },
      {
        path: 'play/rocket-typing',
        element: withSuspense(<RocketTypingPage />),
      },
      {
        path: 'test',
        element: withSuspense(<TypingTestPage />),
      },
      {
        path: 'test/run',
        element: withSuspense(<TypingTestRunPage />),
      },
      {
        path: 'progress',
        element: withSuspense(<ProgressPage />),
      },
      {
        path: 'help',
        element: withSuspense(<HelpPage />),
      },
      {
        path: 'privacy',
        element: withSuspense(<PrivacyPage />),
      },
      {
        path: '*',
        element: withSuspense(<NotFoundPage />),
      },
    ],
  },
];

export const router = createBrowserRouter(routeObjects);
