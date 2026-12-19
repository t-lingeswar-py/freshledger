import { Router } from 'express';
import { createLotSchema, updateLotSchema, consumeSchema, presentLot, utcToday } from '../domain/lot.js';
import * as lots from '../services/lots.js';

export const lotRouter = Router();

lotRouter.param('id', (req, res, next, id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) return next(new lots.HttpError(400, 'Invalid stock lot ID.'));
  next();
});

lotRouter.get('/', async (req, res) => {
  const today = utcToday();
  const documents = await lots.listLots();
  res.json({ today, lots: documents.map(lot => presentLot(lot, today)) });
});

lotRouter.post('/', async (req, res) => {
  const input = createLotSchema.parse(req.body);
  const lot = await lots.createLot(input);
  res.status(201).json({ lot: presentLot(lot) });
});

lotRouter.patch('/:id', async (req, res) => {
  const input = updateLotSchema.parse(req.body);
  const lot = await lots.updateLot(req.params.id, input);
  res.json({ lot: presentLot(lot) });
});

lotRouter.post('/:id/consume', async (req, res) => {
  const { amount } = consumeSchema.parse(req.body);
  const lot = await lots.consumeLot(req.params.id, amount);
  res.json({ lot: presentLot(lot) });
});

lotRouter.delete('/:id', async (req, res) => {
  await lots.deleteLot(req.params.id);
  res.status(204).end();
});
