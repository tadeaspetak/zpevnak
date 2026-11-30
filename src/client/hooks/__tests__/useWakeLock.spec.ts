import { act, fireEvent, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useWakeLock } from '../useWakeLock.ts';

/** The browser's wake lock, as a phone treats it: it can refuse, and it can let go. */
class FakeWakeLock {
  held: FakeSentinel[] = [];
  requests = 0;
  refuseNext = false;
  async request() {
    this.requests++;
    if (this.refuseNext) {
      this.refuseNext = false;
      throw new DOMException('Not allowed', 'NotAllowedError');
    }
    const sentinel = new FakeSentinel(this);
    this.held.push(sentinel);
    return sentinel;
  }
}

class FakeSentinel extends EventTarget {
  released = false;
  owner: FakeWakeLock;
  constructor(owner: FakeWakeLock) {
    super();
    this.owner = owner;
  }
  async release() {
    if (!this.released) {
      this.released = true;
      this.owner.held = this.owner.held.filter((s) => s !== this);
      this.dispatchEvent(new Event('release'));
    }
  }
}

let wakeLock: FakeWakeLock;
const settle = () => act(async () => {});

beforeEach(() => {
  wakeLock = new FakeWakeLock();
  Object.defineProperty(navigator, 'wakeLock', { value: wakeLock, configurable: true });
});
afterEach(() => {
  Reflect.deleteProperty(navigator, 'wakeLock');
});

describe('useWakeLock (D26)', () => {
  it('keeps the screen on while the song is open, and lets go when it closes', async () => {
    const { unmount } = renderHook(() => useWakeLock());
    await settle();
    expect(wakeLock.held).toHaveLength(1);
    unmount();
    await settle();
    expect(wakeLock.held).toHaveLength(0);
  });

  it('takes the lock again when the phone lets go of it with the song in sight', async () => {
    renderHook(() => useWakeLock());
    await settle();
    await act(() => wakeLock.held[0]!.release());
    await settle();
    expect(wakeLock.held).toHaveLength(1);
    expect(wakeLock.requests).toBe(2);
  });

  it('asks again on the next touch after a refusal, and only once it holds none', async () => {
    wakeLock.refuseNext = true;
    renderHook(() => useWakeLock());
    await settle();
    expect(wakeLock.held).toHaveLength(0);
    fireEvent.pointerDown(document.body);
    await settle();
    expect(wakeLock.held).toHaveLength(1);
    fireEvent.pointerDown(document.body);
    await settle();
    expect(wakeLock.requests).toBe(2);
  });
});
