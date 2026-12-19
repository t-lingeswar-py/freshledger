import test from 'node:test';
import assert from 'node:assert/strict';
import { dateCaption, daysBetween, filterLots, formatDate, summarizeLots } from '../src/lib/inventory.js';

const lots = [
  { name: 'Pears', category: 'Produce', location: 'Cool room', quantity: 3, status: 'soon' },
  { name: 'Milk', category: 'Dairy', location: 'Cool room', quantity: 2, status: 'expired' },
  { name: 'Oats', category: 'Pantry', location: 'Dry shelf', quantity: 0, status: 'depleted' }
];

test('filters combine search, category and status', () => {
  assert.equal(filterLots(lots, { search: ' COOL ' }).length, 2);
  assert.deepEqual(filterLots(lots, { search: 'cool', category: 'Dairy', status: 'expired' }), [lots[1]]);
  assert.equal(filterLots(lots, { status: 'inStock' }).length, 2);
  assert.equal(filterLots(lots, { search: 'missing' }).length, 0);
});

test('summary counts lots, and date captions handle day boundaries', () => {
  assert.deepEqual(summarizeLots(lots), { inStock: 2, soon: 1, expired: 1, depleted: 1 });
  assert.equal(daysBetween('2027-01-01', '2026-12-31'), 1);
  assert.equal(dateCaption('2026-12-19', '2026-12-19'), 'Today');
  assert.equal(dateCaption('2026-12-17', '2026-12-19'), '2 days ago');
  assert.equal(dateCaption('2026-12-22', '2026-12-19'), 'In 3 days');
  assert.match(formatDate('2026-12-19'), /Dec 19, 2026/);
});
