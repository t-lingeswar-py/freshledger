import { z } from 'zod';

export const categories = ['Produce', 'Dairy', 'Bakery', 'Pantry', 'Other'];
export const units = ['items', 'packs', 'boxes', 'kg', 'litres'];
export const DAY_MS = 86_400_000;

export function utcToday(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && utcToday(date) === value;
}

export function daysUntil(date, today = utcToday()) {
  return Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / DAY_MS);
}

export function lotStatus(lot, today = utcToday()) {
  if (lot.quantity === 0) return 'depleted';
  const days = daysUntil(lot.bestBefore, today);
  if (days < 0) return 'expired';
  if (days <= 7) return 'soon';
  return 'fresh';
}

const fields = {
  name: z.string().trim().min(1, 'Enter an item name.').max(80, 'Use at most 80 characters.'),
  category: z.enum(categories),
  quantity: z.number().int('Use a whole number.').min(0).max(100000),
  unit: z.enum(units),
  bestBefore: z.string().refine(isCalendarDate, 'Enter a valid calendar date.'),
  location: z.string().trim().min(1, 'Enter a storage location.').max(60),
  notes: z.string().trim().max(240)
};

export const createLotSchema = z.object({
  ...fields,
  quantity: fields.quantity.refine(value => value > 0, 'Quantity must be at least 1.'),
  notes: fields.notes.default('')
}).strict();

export const updateLotSchema = z.object(fields).partial().strict()
  .refine(value => Object.keys(value).length > 0, 'Provide at least one field.');

export const consumeSchema = z.object({
  amount: z.number().int('Use a whole number.').min(1).max(100000)
}).strict();

export function presentLot(document, today = utcToday()) {
  const lot = typeof document.toObject === 'function' ? document.toObject() : document;
  const { _id, name, category, quantity, unit, bestBefore, location, notes, createdAt, updatedAt } = lot;
  return { id: String(_id), name, category, quantity, unit, bestBefore, location, notes, createdAt, updatedAt, status: lotStatus(lot, today) };
}
