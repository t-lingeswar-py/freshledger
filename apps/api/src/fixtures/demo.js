import { DAY_MS, utcToday } from '../domain/lot.js';

export function makeDemoLots(now = new Date()) {
  const samples = [
    ['Whole milk', 'Dairy', 9, 'packs', -2, 'Cool room A'],
    ['Baby spinach', 'Produce', 8, 'packs', 1, 'Cool room A'],
    ['Roma tomatoes', 'Produce', 12, 'kg', 3, 'Produce shelf'],
    ['Greek yogurt', 'Dairy', 18, 'packs', 5, 'Cool room A'],
    ['Bananas', 'Produce', 20, 'items', 7, 'Produce shelf'],
    ['Sourdough loaves', 'Bakery', 6, 'items', 12, 'Bakery rack'],
    ['Chickpeas', 'Pantry', 24, 'packs', 45, 'Dry shelves'],
    ['Rolled oats', 'Pantry', 14, 'boxes', 60, 'Dry shelves'],
    ['Whole-wheat rolls', 'Bakery', 0, 'items', 2, 'Bakery rack']
  ];
  return samples.map(([name, category, quantity, unit, days, location]) => ({
    name, category, quantity, unit, bestBefore: utcToday(new Date(now.getTime() + days * DAY_MS)), location, notes: ''
  }));
}
