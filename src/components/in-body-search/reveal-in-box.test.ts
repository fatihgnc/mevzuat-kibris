import { describe, expect, it } from 'vitest';

import { horizontalScrollToReveal } from './reveal-in-box';

/** A phone-sized table box: 345px wide, 15px in from the screen edge. */
const box = { left: 15, right: 360 };

describe('horizontalScrollToReveal', () => {
  it('stays put when the match is already visible', () => {
    expect(horizontalScrollToReveal({ left: 100, right: 150 }, box)).toBe(0);
  });

  it('stays put when the match touches the edges exactly', () => {
    expect(horizontalScrollToReveal({ left: 15, right: 360 }, box)).toBe(0);
  });

  it('moves right for a match in a hidden column on the right', () => {
    expect(horizontalScrollToReveal({ left: 800, right: 850 }, box)).toBe(514);
  });

  it('moves left for a match scrolled out on the left', () => {
    expect(horizontalScrollToReveal({ left: -200, right: -150 }, box)).toBe(-239);
  });

  it('moves for a match only partly cut off', () => {
    expect(horizontalScrollToReveal({ left: 340, right: 380 }, box)).toBe(44);
  });

  it('lines a match wider than the box up by its start', () => {
    expect(horizontalScrollToReveal({ left: 400, right: 900 }, box)).toBe(361);
  });
});
