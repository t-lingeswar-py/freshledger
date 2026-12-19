import test from 'node:test';
import assert from 'node:assert/strict';
import { isCalendarDate, daysUntil, lotStatus, createLotSchema, updateLotSchema } from '../src/domain/lot.js';

test('calendar dates are real dates, including leap days', () => {
  assert.equal(isCalendarDate('2028-02-29'), true);
  for (const value of ['2027-02-29', '2026-02-31', '2026-13-01', '2026-1-01', '']) {
    assert.equal(isCalendarDate(value), false, value);
  }
});

test('freshness boundaries use whole UTC calendar days', () => {
  const today = '2026-12-19';
  assert.equal(daysUntil('2027-01-01', today), 13);
  const status = (bestBefore, quantity = 1) => lotStatus({ bestBefore, quantity }, today);
  assert.equal(status('2026-12-18'), 'expired');
  assert.equal(status('2026-12-19'), 'soon');
  assert.equal(status('2026-12-26'), 'soon');
  assert.equal(status('2026-12-27'), 'fresh');
  assert.equal(status('2026-12-18', 0), 'depleted');
});

test('the seven-day freshness boundary spans a year change', () => {
  const today = '2026-12-28';
  assert.equal(lotStatus({ quantity: 1, bestBefore: '2027-01-04' }, today), 'soon');
  assert.equal(lotStatus({ quantity: 1, bestBefore: '2027-01-05' }, today), 'fresh');
});

test('creation trims text and rejects invalid or empty updates', () => {
  const input = { name: '  Pears ', category: 'Produce', quantity: 2, unit: 'kg', bestBefore: '2027-01-02', location: ' Shelf ' };
  assert.equal(createLotSchema.parse(input).name, 'Pears');
  assert.equal(createLotSchema.safeParse({ ...input, quantity: 0 }).success, false);
  assert.equal(createLotSchema.safeParse({ ...input, quantity: 1.5 }).success, false);
  assert.equal(updateLotSchema.safeParse({}).success, false);
  assert.equal(updateLotSchema.safeParse({ quantity: 0 }).success, true);
});
