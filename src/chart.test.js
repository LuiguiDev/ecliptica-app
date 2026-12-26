import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FILE_NAME, chartCaption, chartSigns, shareChart } from './chart.js';
import { toUtc } from './place.js';
import { skyAt } from './sky.js';

const cdmx = { name: 'Ciudad de México', region: 'Ciudad de México, México', lat: 19.43, lon: -99.13, zone: 'America/Mexico_City' };
const local = new Date(Date.UTC(2026, 0, 1, 0, 5));

test('la carta incluye fecha, hora y lugar', () => {
  assert.deepEqual(chartCaption(local, cdmx, true), ['01 / 01 / 2026 · 00:05', 'Ciudad de México, México']);
});

test('sin hora ni lugar la carta solo lleva la fecha', () => {
  assert.deepEqual(chartCaption(local, cdmx, false), ['01 / 01 / 2026']);
});

test('un lugar sin región se muestra solo con su nombre', () => {
  assert.equal(chartCaption(local, { name: 'Madrid' }, true)[1], 'Madrid');
});

test('la carta usa los signos calculados para la fecha y el lugar', () => {
  const sky = skyAt(new Date(toUtc(Date.UTC(2026, 0, 1), cdmx.zone)), cdmx);
  assert.deepEqual(chartSigns(sky), { sun: 'Capricornio', moon: 'Géminis', rising: 'Libra' });
});

test('comparte la imagen cuando el navegador admite archivos', async () => {
  const shared = [];
  const nav = { canShare: data => data.files.length === 1, share: async data => { shared.push(data); } };
  const downloaded = [];
  assert.equal(await shareChart(new Blob(['x']), blob => downloaded.push(blob), nav), true);
  assert.equal(shared[0].files[0].name, FILE_NAME);
  assert.equal(shared[0].files[0].type, 'image/png');
  assert.equal(downloaded.length, 0);
});

test('descarga la imagen cuando no se pueden compartir archivos', async () => {
  const blob = new Blob(['x']);
  for (const nav of [{}, { canShare: () => false, share: () => assert.fail('no debe compartir') }]) {
    const downloaded = [];
    assert.equal(await shareChart(blob, b => downloaded.push(b), nav), false);
    assert.deepEqual(downloaded, [blob]);
  }
});

test('cancelar la hoja de compartir no descarga la imagen', async () => {
  const abort = Object.assign(new Error('cancelado'), { name: 'AbortError' });
  const nav = { canShare: () => true, share: async () => { throw abort; } };
  await assert.rejects(shareChart(new Blob(['x']), () => assert.fail('no debe descargar'), nav), abort);
});
