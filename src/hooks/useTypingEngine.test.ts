import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useTypingEngine } from './useTypingEngine';

describe('useTypingEngine', () => {
  it('initializes with the supplied prompt', () => {
    const { result } = renderHook(() => useTypingEngine('hello'));

    expect(result.current.state.promptText).toBe('hello');
    expect(result.current.state.cursorPosition).toBe(0);
    expect(result.current.state.status).toBe('idle');
    expect(result.current.elapsedMs).toBe(0);
  });

  it('starts automatically and advances when characters are typed', () => {
    const { result } = renderHook(() => useTypingEngine('hi'));

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'h', bubbles: true }),
      );
    });

    expect(result.current.state.status).toBe('running');
    expect(result.current.state.cursorPosition).toBe(1);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'i', bubbles: true }),
      );
    });

    expect(result.current.state.cursorPosition).toBe(2);
    expect(result.current.state.status).toBe('completed');
  });

  it('prevents the browser default for Space and Backspace', () => {
    const { result } = renderHook(() => useTypingEngine('hello'));

    const spaceEvent = new KeyboardEvent('keydown', {
      key: ' ',
      cancelable: true,
    });

    act(() => {
      window.dispatchEvent(spaceEvent);
    });

    expect(spaceEvent.defaultPrevented).toBe(true);

    const backspaceEvent = new KeyboardEvent('keydown', {
      key: 'Backspace',
      cancelable: true,
    });

    act(() => {
      window.dispatchEvent(backspaceEvent);
    });

    expect(backspaceEvent.defaultPrevented).toBe(true);
    expect(result.current.state.cursorPosition).toBe(1);
  });

  it('supports manual start, pause, and reset', () => {
    const { result } = renderHook(() => useTypingEngine('hello'));

    act(() => {
      result.current.start();
    });

    expect(result.current.state.status).toBe('running');

    act(() => {
      result.current.pause();
    });

    expect(result.current.state.status).toBe('paused');

    act(() => {
      result.current.reset();
    });

    expect(result.current.state.status).toBe('idle');
    expect(result.current.state.cursorPosition).toBe(0);
    expect(result.current.elapsedMs).toBe(0);
  });

  it('does not capture keyboard input when disabled', () => {
    const { result } = renderHook(() =>
      useTypingEngine('hello', { enabled: false }),
    );

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'h', bubbles: true }),
      );
    });

    expect(result.current.state.cursorPosition).toBe(0);
    expect(result.current.state.status).toBe('idle');
  });

  it('can disable browser default prevention', () => {
    renderHook(() => useTypingEngine('hello', { preventDefault: false }));

    const event = new KeyboardEvent('keydown', {
      key: ' ',
      cancelable: true,
    });

    act(() => {
      window.dispatchEvent(event);
    });

    expect(event.defaultPrevented).toBe(false);
  });
});
