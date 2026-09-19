import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeIndex, stepIndex } from './slider.ts';

test('next moves to the following slide', () => {
  assert.equal(stepIndex(1, 1, 5), 2);
});

test('next stays on the last slide instead of running past it', () => {
  assert.equal(stepIndex(4, 1, 5), 4);
});

test('previous stays on the first slide instead of running before it', () => {
  assert.equal(stepIndex(0, -1, 5), 0);
});

test('the active slide is the one the scroll position is closest to', () => {
  // slides 300px wide: 0 -> #0, 149 -> still #0, 151 -> #1, 610 -> #2
  assert.equal(activeIndex(0, 300, 5), 0);
  assert.equal(activeIndex(149, 300, 5), 0);
  assert.equal(activeIndex(151, 300, 5), 1);
  assert.equal(activeIndex(610, 300, 5), 2);
});

test('the active slide never leaves the valid range (iOS overscroll bounce)', () => {
  assert.equal(activeIndex(-40, 300, 5), 0);
  assert.equal(activeIndex(1400, 300, 5), 4);
});

test('the active slide is the first one while the slide has no width yet', () => {
  assert.equal(activeIndex(0, 0, 5), 0);
});
