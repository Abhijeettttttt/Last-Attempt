import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useMediaQuery } from './useMediaQuery';

describe('useMediaQuery', () => {
  let listeners: Map<string, ((event: MediaQueryListEvent) => void)[]>;
  let matchesMap: Map<string, boolean>;

  beforeEach(() => {
    listeners = new Map();
    matchesMap = new Map();

    vi.stubGlobal('matchMedia', (query: string) => {
      if (!listeners.has(query)) {
        listeners.set(query, []);
      }
      return {
        matches: matchesMap.get(query) ?? false,
        media: query,
        addEventListener: (_event: string, handler: (event: MediaQueryListEvent) => void) => {
          listeners.get(query)!.push(handler);
        },
        removeEventListener: (_event: string, handler: (event: MediaQueryListEvent) => void) => {
          const handlers = listeners.get(query)!;
          const index = handlers.indexOf(handler);
          if (index > -1) handlers.splice(index, 1);
        },
      };
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns false when the media query does not match', () => {
    matchesMap.set('(max-width: 767px)', false);
    const { result } = renderHook(() => useMediaQuery('(max-width: 767px)'));
    expect(result.current).toBe(false);
  });

  it('returns true when the media query matches', () => {
    matchesMap.set('(max-width: 767px)', true);
    const { result } = renderHook(() => useMediaQuery('(max-width: 767px)'));
    expect(result.current).toBe(true);
  });

  it('updates when the media query match state changes', () => {
    matchesMap.set('(max-width: 767px)', false);
    const { result } = renderHook(() => useMediaQuery('(max-width: 767px)'));
    expect(result.current).toBe(false);

    act(() => {
      matchesMap.set('(max-width: 767px)', true);
      const handlers = listeners.get('(max-width: 767px)') ?? [];
      handlers.forEach(handler =>
        handler({ matches: true } as MediaQueryListEvent)
      );
    });

    expect(result.current).toBe(true);
  });

  it('cleans up the event listener on unmount', () => {
    matchesMap.set('(max-width: 767px)', false);
    const { unmount } = renderHook(() => useMediaQuery('(max-width: 767px)'));

    expect(listeners.get('(max-width: 767px)')!.length).toBe(1);
    unmount();
    expect(listeners.get('(max-width: 767px)')!.length).toBe(0);
  });

  it('re-subscribes when the query string changes', () => {
    matchesMap.set('(max-width: 767px)', true);
    matchesMap.set('(min-width: 1024px)', false);

    const { result, rerender } = renderHook(
      ({ query }) => useMediaQuery(query),
      { initialProps: { query: '(max-width: 767px)' } }
    );

    expect(result.current).toBe(true);

    rerender({ query: '(min-width: 1024px)' });
    expect(result.current).toBe(false);

    // Old listener should be cleaned up
    expect(listeners.get('(max-width: 767px)')!.length).toBe(0);
    // New listener should be active
    expect(listeners.get('(min-width: 1024px)')!.length).toBe(1);
  });
});
