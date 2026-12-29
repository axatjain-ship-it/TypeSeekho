
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

import TypingTestResult from '../components/test/TypingTestResult';
import TypingTestRunner, {
  type TypingTestCompletion,
} from '../components/test/TypingTestRunner';
import {
  getTypingPassages,
  type TypingTestDifficulty,
  type TypingTestPassage,
} from '../config/typingTestTexts';

interface TestRouteState {
  durationSeconds: number;
  difficulty: TypingTestDifficulty;
}

interface TypingTestSessionProps {
  durationSeconds: number;
  difficulty: TypingTestDifficulty;
  onExit: () => void;
}

const VALID_DURATIONS = [60, 120, 180, 300];

function isValidTestState(value: unknown): value is TestRouteState {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const state = value as Record<string, unknown>;

  return (
    typeof state.durationSeconds === 'number' &&
    VALID_DURATIONS.includes(state.durationSeconds) &&
    (state.difficulty === 'easy' ||
      state.difficulty === 'medium' ||
      state.difficulty === 'hard')
  );
}

function getRandomPassage(
  difficulty: TypingTestDifficulty,
): TypingTestPassage {
  const passages = getTypingPassages(difficulty);

  const randomIndex = Math.floor(Math.random() * passages.length);

  return passages[randomIndex];
}

export function TypingTestRunPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const routeState: unknown = location.state;

  if (!isValidTestState(routeState)) {
    return <Navigate to="/test" replace />;
  }

  const { durationSeconds, difficulty } = routeState;

  return (
    <TypingTestSession
      durationSeconds={durationSeconds}
      difficulty={difficulty}
      onExit={() => navigate('/test')}
    />
  );
}

function TypingTestSession({
  durationSeconds,
  difficulty,
  onExit,
}: TypingTestSessionProps) {
  const navigate = useNavigate();

  const [testResult, setTestResult] =
    useState<TypingTestCompletion | null>(null);

  const [passage, setPassage] = useState<TypingTestPassage>(
    () => getRandomPassage(difficulty),
  );

  const [attempt, setAttempt] = useState(0);

  function handleTryAgain() {
    setTestResult(null);
    setPassage(getRandomPassage(difficulty));
    setAttempt((current) => current + 1);
  }

  if (testResult !== null) {
    return (
      <TypingTestResult
        result={testResult}
        durationSeconds={durationSeconds}
        onTryAgain={handleTryAgain}
        onPracticeWeakKeys={() => navigate('/practice')}
        onViewProgress={() => navigate('/progress')}
      />
    );
  }

  return (
    <TypingTestRunner
      key={`${passage.id}-${attempt}`}
      promptText={passage.text}
      durationSeconds={durationSeconds}
      onComplete={setTestResult}
      onExit={onExit}
    />
  );
}

export default TypingTestRunPage;
