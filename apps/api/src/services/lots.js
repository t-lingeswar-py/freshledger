import { Lot } from '../models/lot.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function listLots() {
  return Lot.find().sort({ bestBefore: 1, name: 1, _id: 1 }).lean();
}

export async function createLot(input) {
  return Lot.create(input);
}

export async function updateLot(id, input) {
  const lot = await Lot.findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true });
  if (!lot) throw new HttpError(404, 'Stock lot not found.');
  return lot;
}

export async function consumeLot(id, amount) {
  // The quantity condition and decrement happen in one database operation.
  const lot = await Lot.findOneAndUpdate(
    { _id: id, quantity: { $gte: amount } },
    { $inc: { quantity: -amount } },
    { new: true }
  );
  if (lot) return lot;
  if (!await Lot.exists({ _id: id })) throw new HttpError(404, 'Stock lot not found.');
  throw new HttpError(409, 'There is not enough stock in this lot.');
}

export async function deleteLot(id) {
  const lot = await Lot.findByIdAndDelete(id);
  if (!lot) throw new HttpError(404, 'Stock lot not found.');
}
