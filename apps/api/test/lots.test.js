import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/db.js';
import { Lot } from '../src/models/lot.js';

let mongo;
const app = createApp();
const input = {
  name: 'Pears', category: 'Produce', quantity: 10, unit: 'kg',
  bestBefore: '2028-01-15', location: 'Cool room A', notes: 'Donation'
};

before(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri());
}, { timeout: 180000 });

beforeEach(async () => { await Lot.deleteMany({}); });
after(async () => {
  await disconnectDatabase();
  if (mongo) await mongo.stop();
});

test('create, list, edit and remove a stock lot', async () => {
  const created = await request(app).post('/api/lots').send(input).expect(201);
  const id = created.body.lot.id;
  const listed = await request(app).get('/api/lots').expect(200);
  assert.equal(listed.body.lots.length, 1);
  assert.equal(listed.body.lots[0].name, 'Pears');
  const edited = await request(app).patch(`/api/lots/${id}`).send({ location: 'Shelf B', quantity: 7 }).expect(200);
  assert.equal(edited.body.lot.quantity, 7);
  assert.equal(edited.body.lot.location, 'Shelf B');
  await request(app).delete(`/api/lots/${id}`).expect(204);
  assert.equal((await request(app).get('/api/lots').expect(200)).body.lots.length, 0);
  await request(app).delete(`/api/lots/${id}`).expect(404);
});

test('reject invalid fields, malformed IDs and malformed JSON', async () => {
  const invalid = await request(app).post('/api/lots').send({ ...input, bestBefore: '2026-02-31', quantity: -1 }).expect(400);
  assert.ok(invalid.body.issues.some(issue => issue.field === 'bestBefore'));
  await request(app).patch('/api/lots/not-an-id').send({ quantity: 1 }).expect(400);
  await request(app).post('/api/lots').set('Content-Type', 'application/json').send('{').expect(400);
  await request(app).get('/api/missing').expect(404);
});

test('concurrent consumption cannot take stock below zero', async () => {
  const { body } = await request(app).post('/api/lots').send(input).expect(201);
  const url = `/api/lots/${body.lot.id}/consume`;
  const responses = await Promise.all([
    request(app).post(url).send({ amount: 7 }),
    request(app).post(url).send({ amount: 7 })
  ]);
  assert.deepEqual(responses.map(response => response.status).sort(), [200, 409]);
  const remaining = (await request(app).get('/api/lots').expect(200)).body.lots[0];
  assert.equal(remaining.quantity, 3);
  const depleted = await request(app).post(url).send({ amount: 3 }).expect(200);
  assert.equal(depleted.body.lot.status, 'depleted');
  await request(app).post(url).send({ amount: 1 }).expect(409);
  await request(app).post(url).send({ amount: 0 }).expect(400);
});

test('consuming a removed lot returns 404', async () => {
  const { body } = await request(app).post('/api/lots').send(input).expect(201);
  const url = `/api/lots/${body.lot.id}`;
  await request(app).delete(url).expect(204);
  const response = await request(app).post(`${url}/consume`).send({ amount: 1 }).expect(404);
  assert.equal(response.body.error, 'Stock lot not found.');
});
