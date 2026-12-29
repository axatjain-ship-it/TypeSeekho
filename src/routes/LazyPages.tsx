import { lazy } from 'react';

export const HomePage = lazy(() =>
  import('../pages/HomePage').then((module) => ({
    default: module.HomePage,
  })),
);

export const LearnPage = lazy(() =>
  import('../pages/LearnPage').then((module) => ({
    default: module.LearnPage,
  })),
);

export const LessonDetailPage = lazy(() =>
  import('../pages/LessonDetailPage').then((module) => ({
    default: module.LessonDetailPage,
  })),
);

export const PracticePage = lazy(() =>
  import('../pages/PracticePage').then((module) => ({
    default: module.PracticePage,
  })),
);

export const PracticeRunnerPage = lazy(() =>
  import('../pages/PracticeRunnerPage').then((module) => ({
    default: module.PracticeRunnerPage,
  })),
);

export const PlayHubPage = lazy(() =>
  import('../pages/PlayHubPage').then((module) => ({
    default: module.PlayHubPage,
  })),
);

export const CatchTheLetterPage = lazy(() =>
  import('../pages/games/CatchTheLetterPage').then((module) => ({
    default: module.CatchTheLetterPage,
  })),
);

export const RocketTypingPage = lazy(() =>
  import('../pages/games/RocketTypingPage').then((module) => ({
    default: module.RocketTypingPage,
  })),
);

export const TypingTestPage = lazy(() =>
  import('../pages/TypingTestPage').then((module) => ({
    default: module.TypingTestPage,
  })),
);

export const TypingTestRunPage = lazy(() =>
  import('../pages/TypingTestRunPage').then((module) => ({
    default: module.TypingTestRunPage,
  })),
);

export const ProgressPage = lazy(() =>
  import('../pages/ProgressPage').then((module) => ({
    default: module.ProgressPage,
  })),
);

export const HelpPage = lazy(() =>
  import('../pages/HelpPage').then((module) => ({
    default: module.HelpPage,
  })),
);

export const PrivacyPage = lazy(() =>
  import('../pages/PrivacyPage').then((module) => ({
    default: module.PrivacyPage,
  })),
);

export const NotFoundPage = lazy(() =>
  import('../pages/Pages').then((module) => ({
    default: module.NotFoundPage,
  })),
);
