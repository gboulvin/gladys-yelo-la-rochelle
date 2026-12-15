import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { NETWORK_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { resetCache } from '../src/yelo.js';
import { normalizeConfig } from '../src/config.js';
import { CSV } from './fixtures.js';

const gladys = createFakeGladys();
const widget = WIDGETS[NETWORK_WIDGET];

function mockFeed(t) {
  resetCache();
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, text: async () => CSV }));
}

test('the yelo_network content is rendered exactly as sent and totals the network', async (t) => {
  mockFeed(t);
  const content = await widget.get(gladys, {
    settings: {},
    language: 'en',
    config: normalizeConfig(),
  });
  assert.deepEqual(validateWidgetContent(content), []);
  const [bikes, docks] = content.components;
  assert.equal(bikes.value, 9);
  assert.equal(docks.value, 13);
});

test('the refresh button is handled and answers a toast in four languages', async (t) => {
  mockFeed(t);
  const content = await widget.get(gladys, {
    settings: {},
    language: 'en',
    config: normalizeConfig(),
  });
  const { action } = content.components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, {
    actionKey: action.key,
    params: {},
    config: normalizeConfig(),
  });
  for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(message[lang]);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope' }), /Unknown widget action/);
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  assert.doesNotThrow(() => refreshWidgets(fresh));
});
