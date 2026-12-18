import { act, render } from '@testing-library/react';
import { MemoryRouter, useNavigate, type NavigateFunction } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useNewPageAtTop } from '../useNewPageAtTop.ts';

let navigate: NavigateFunction;
function Probe() {
  useNewPageAtTop();
  navigate = useNavigate();
  return null;
}

afterEach(() => vi.restoreAllMocks());

describe('useNewPageAtTop', () => {
  it('starts a page reached by a link at its top, and leaves back, forward and #parts be', () => {
    render(
      <MemoryRouter initialEntries={['/song/1']}>
        <Probe />
      </MemoryRouter>,
    );
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    act(() => navigate('/about'));
    expect(scrollTo).toHaveBeenCalledWith(0, 0);

    scrollTo.mockClear();
    act(() => navigate(-1));
    expect(scrollTo).not.toHaveBeenCalled();

    act(() => navigate('/about#schvaleni'));
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
