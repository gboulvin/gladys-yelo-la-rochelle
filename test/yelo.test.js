import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CSV } from './fixtures.js';
import { parseCsv, parseStations, stationSlug, fetchStations, resetCache } from '../src/yelo.js';

test('parseCsv handles quoted fields with commas and escaped quotes', () => {
  assert.deepEqual(parseCsv('a,"b,c","d""e"\r\n1,2,3\n'), [
    ['a', 'b,c', 'd"e'],
    ['1', '2', '3'],
  ]);
});

test('parseStations reads the counters and skips malformed lines', () => {
  const stations = parseStations(CSV);
  assert.equal(stations.length, 3);
  assert.deepEqual(
    { bikes: stations[0].bikes, docks: stations[0].docks, capacity: stations[0].capacity },
    { bikes: 5, docks: 3, capacity: 8 },
  );
});

test('parseStations refuses a CSV with another format', () => {
  assert.throws(() => parseStations('a,b\n1,2\n'), /Unexpected/);
});

test('stationSlug is stable, accent-free and distinguishes "Gare 1" from "Gare 2"', () => {
  assert.equal(stationSlug('16 Gare 1'), '16-gare-1');
  assert.notEqual(stationSlug('16 Gare 1'), stationSlug('16 Gare 2'));
  assert.equal(stationSlug('21 Médiathèque (Crépeau)'), '21-mediatheque-crepeau');
});

test('fetchStations caches the download, and force bypasses the cache', async (t) => {
  resetCache();
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    text: async () => CSV,
  }));
  await fetchStations();
  await fetchStations();
  assert.equal(fetchMock.mock.callCount(), 1);
  await fetchStations({ force: true });
  assert.equal(fetchMock.mock.callCount(), 2);
  resetCache();
});

test('fetchStations rejects on an HTTP error', async (t) => {
  resetCache();
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }));
  await assert.rejects(fetchStations(), /HTTP 503/);
});
