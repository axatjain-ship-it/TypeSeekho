import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { isLessonUnlocked } from '../db/lessonRepo';
import { LessonDetailPage } from './LessonDetailPage';

vi.mock('../db/lessonRepo', () => ({
  isLessonUnlocked: vi.fn(),
}));

const mockedIsLessonUnlocked = vi.mocked(isLessonUnlocked);

function renderLessonPage(path = '/learn/5') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/learn" element={<h1>Curriculum Overview</h1>} />
        <Route path="/learn/:lessonId" element={<LessonDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('LessonDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects to /learn when the requested lesson is locked', async () => {
    mockedIsLessonUnlocked.mockResolvedValue(false);

    renderLessonPage('/learn/5');

    expect(
      await screen.findByRole('heading', {
        name: 'Curriculum Overview',
      }),
    ).toBeInTheDocument();

    expect(mockedIsLessonUnlocked).toHaveBeenCalledWith('lesson-5');
  });

  it('renders the lesson when it is unlocked', async () => {
    mockedIsLessonUnlocked.mockResolvedValue(true);

    renderLessonPage('/learn/1');

    expect(
      await screen.findByRole('heading', {
        name: 'Meet the keyboard',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Instructions' }),
    ).toBeInTheDocument();
  });

  it('redirects when the lesson ID is invalid', async () => {
    renderLessonPage('/learn/invalid');

    expect(
      await screen.findByRole('heading', {
        name: 'Curriculum Overview',
      }),
    ).toBeInTheDocument();

    expect(mockedIsLessonUnlocked).not.toHaveBeenCalled();
  });
});
