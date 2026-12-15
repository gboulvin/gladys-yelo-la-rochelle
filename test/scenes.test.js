import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { resetCache } from '../src/yelo.js';
import { normalizeConfig } from '../src/config.js';
import { CSV } from './fixtures.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();

function mockFeed(t) {
  resetCache();
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, text: async () => CSV }));
}

test('get_station_availability returns the declared outputs only', async (t) => {
  mockFeed(t);
  const gladys = createFakeGladys();
  const [corniche] = await buildDiscoveredDevices(gladys);
  const result = await SCENE_ACTIONS.get_station_availability(gladys, {
    fields: { device: corniche.external_id },
    config,
  });
  assert.deepEqual(result, { bikes: 5, docks: 3, has_bikes: true });
  const declared = manifest.scene_actions[0].outputs.map((o) => o.key);
  assert.deepEqual(Object.keys(result).sort(), declared.sort());
  assert.equal(gladys.fake.sceneEvents.length, 0, 'an action never fires scene events');
});

test('get_station_availability fails on an unknown station', async (t) => {
  mockFeed(t);
  const gladys = createFakeGladys();
  await assert.rejects(
    SCENE_ACTIONS.get_station_availability(gladys, { fields: { device: 'nope' }, config }),
    /Unknown station/,
  );
});

test('trigger data only carries keys the triggers declare', () => {
  for (const trigger of manifest.scene_triggers) {
    const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
    for (const key of ['device', 'station', 'bikes', 'docks']) {
      assert.ok(declared.includes(key), `${trigger.key} must declare ${key}`);
    }
  }
});
