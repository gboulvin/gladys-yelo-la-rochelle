import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, createPoller, testConnection } from '../src/devices/index.js';
import { resetLastSeen } from '../src/devices/station.js';
import { resetCache } from '../src/yelo.js';
import { normalizeConfig } from '../src/config.js';
import { CSV } from './fixtures.js';

const config = normalizeConfig();

// Serve a CSV with the given counters of "54 La Corniche", no network.
function mockFeed(t, bikes = 5, docks = 3) {
  resetCache();
  resetLastSeen();
  const text = CSV.replace('",46.15,-1.17,5,3,8,', `",46.15,-1.17,${bikes},${docks},8,`);
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, text: async () => text }));
  return (b, d) => {
    resetCache();
    globalThis.fetch.mock.mockImplementation(async () => ({
      ok: true,
      text: async () => CSV.replace('",46.15,-1.17,5,3,8,', `",46.15,-1.17,${b},${d},8,`),
    }));
  };
}

test('Gladys accepts the discovery payload, one device per station', async (t) => {
  mockFeed(t);
  const gladys = createFakeGladys();
  const devices = await buildDiscoveredDevices(gladys);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 3);
  const ids = devices.map((d) => d.external_id);
  assert.equal(new Set(ids).size, ids.length, 'unique external_ids');
});

test('every feature carries the columns Gladys needs to create it', async (t) => {
  mockFeed(t);
  const gladys = createFakeGladys();
  for (const device of await buildDiscoveredDevices(gladys)) {
    assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    assert.equal(device.should_poll, true);
    for (const f of device.features) {
      assert.ok(f.name.length > 0);
      assert.ok(Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
      assert.equal(typeof f.read_only, 'boolean');
      assert.equal(typeof f.has_feedback, 'boolean');
    }
  }
});

test('polling publishes the bikes and docks of the station', async (t) => {
  mockFeed(t);
  const gladys = createFakeGladys();
  const [device] = await buildDiscoveredDevices(gladys);
  const pollDevice = createPoller();
  assert.equal(await pollDevice(gladys, device, config), true);
  assert.equal(gladys.fake.lastState(`${device.external_id}:bikes`), 5);
  assert.equal(gladys.fake.lastState(`${device.external_id}:docks`), 3);
});

test('the poller reads at the refresh interval of the config', async (t) => {
  mockFeed(t);
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const [device] = await buildDiscoveredDevices(gladys);
  const pollDevice = createPoller();
  const every5 = normalizeConfig({ poll_frequency: 300 });
  assert.equal(await pollDevice(gladys, device, every5), true);
  for (let i = 1; i < 5; i += 1) {
    t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    assert.equal(await pollDevice(gladys, device, every5), false);
  }
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES - 50);
  assert.equal(await pollDevice(gladys, device, every5), true);
});

test('the poller ignores an unknown device and retries a failed read', async (t) => {
  mockFeed(t);
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  assert.equal(await pollDevice(gladys, { external_id: 'nope' }, config), false);
  const [device] = await buildDiscoveredDevices(gladys);
  resetCache();
  globalThis.fetch.mock.mockImplementation(async () => {
    throw new Error('network down');
  });
  await assert.rejects(pollDevice(gladys, device, config), /network down/);
});

test('an empty station fires station_empty once, a full one station_full', async (t) => {
  const setFeed = mockFeed(t, 2, 6);
  const gladys = createFakeGladys();
  const [device] = await buildDiscoveredDevices(gladys);
  const poll = (cfg) => createPoller()(gladys, device, cfg);
  await poll(config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no event on the first read');

  setFeed(0, 8);
  await poll(config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, 'station_empty');
  assert.equal(gladys.fake.sceneEvents[0].data.device, device.external_id);

  await poll(config);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'still empty: no second event');

  setFeed(8, 0);
  await poll(config);
  assert.equal(gladys.fake.sceneEvents.at(-1).key, 'station_full');
});

test('test_connection answers in four languages', async (t) => {
  mockFeed(t);
  const message = await testConnection();
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /3/);
  }
});
