import mongoose from 'mongoose';
import { categories, units, isCalendarDate } from '../domain/lot.js';

const lotSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: String, required: true, enum: categories },
  quantity: { type: Number, required: true, min: 0, max: 100000, validate: Number.isInteger },
  unit: { type: String, required: true, enum: units },
  bestBefore: { type: String, required: true, validate: isCalendarDate },
  location: { type: String, required: true, trim: true, maxlength: 60 },
  notes: { type: String, default: '', maxlength: 240 }
}, { timestamps: true, versionKey: false });

lotSchema.index({ bestBefore: 1 });
export const Lot = mongoose.model('Lot', lotSchema);
