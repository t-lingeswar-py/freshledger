import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { chromium } from 'playwright';
import { connectDatabase, disconnectDatabase } from '../src/db.js';
import { createApp } from '../src/app.js';
import { Lot } from '../src/models/lot.js';
import { makeDemoLots } from '../src/fixtures/demo.js';

let mongo, server, browser;
try {
  mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri('freshledger'));
  await Lot.insertMany(makeDemoLots());
  server = createApp({ serveWeb: true }).listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.getByText('Whole milk', { exact: true }).waitFor();

  const screenshots = process.argv.includes('--screenshots');
  const directory = fileURLToPath(new URL('../../../docs/screenshots/', import.meta.url));
  if (screenshots) {
    await mkdir(directory, { recursive: true });
    await page.screenshot({ path: `${directory}/dashboard.png`, fullPage: true });
  }

  await page.getByRole('button', { name: 'Add stock', exact: true }).click();
  await page.getByRole('dialog', { name: 'Add stock lot' }).waitFor();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Item name').fill('   ');
  await dialog.getByLabel('Storage location').fill('Produce shelf');
  await dialog.getByRole('button', { name: 'Add stock' }).click();
  const nameInput = dialog.getByLabel('Item name');
  const nameError = dialog.getByText('Enter an item name.');
  await nameError.waitFor();
  assert.equal(await nameInput.getAttribute('aria-invalid'), 'true');
  assert.equal(await nameInput.getAttribute('aria-describedby'), await nameError.getAttribute('id'));
  await dialog.getByLabel('Item name').fill('Gala apples');
  await dialog.getByLabel('Quantity').fill('10');
  if (screenshots) await page.screenshot({ path: `${directory}/add-stock.png` });
  await dialog.getByRole('button', { name: 'Add stock' }).click();
  await page.getByText('Gala apples', { exact: true }).waitFor();
  await page.getByLabel('Search stock lots').fill('Gala apples');
  assert.equal(await page.getByRole('row').count(), 2);
  await page.getByRole('button', { name: 'Edit Gala apples' }).click();
  await page.getByRole('dialog', { name: 'Edit stock lot' }).waitFor();
  await dialog.getByLabel('Storage location').fill('Cool room B');
  await dialog.getByRole('button', { name: 'Save changes' }).click();
  await page.getByText('Cool room B').waitFor();
  await page.getByRole('button', { name: 'Use Gala apples' }).click();
  await page.getByRole('dialog', { name: 'Use stock' }).waitFor();
  await dialog.getByLabel('Amount used').fill('4');
  await dialog.getByRole('button', { name: 'Record usage' }).click();
  await page.getByText('Stock usage recorded.').waitFor();
  assert.equal(await page.locator('tbody .quantity').textContent(), '6');
  await page.getByRole('button', { name: 'Remove Gala apples' }).click();
  await page.getByRole('dialog', { name: 'Remove stock lot' }).waitFor();
  await dialog.getByRole('button', { name: 'Remove lot' }).click();
  await page.getByText('No matching stock lots').waitFor();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.getByRole('button', { name: /Use soon/ }).click();
  assert.equal(await page.locator('tbody tr').count(), 4);
  assert.deepEqual(errors, []);
  console.log('Browser workflow passed: create, search, edit, use, remove and filter.');
} finally {
  if (browser) await browser.close();
  if (server) await new Promise(resolve => server.close(resolve));
  await disconnectDatabase();
  if (mongo) await mongo.stop();
}
