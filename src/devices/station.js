// -----------------------------------------------------------------------------
// Device type: YÉLO STATION. One device per self-service bike station, with two
// read-only counters refreshed by polling: bikes available, free docks.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { tr } from '../i18n.js';

const logger = createLogger({ name: 'station' });

export const DEVICE_TYPE = 'station';

export const STATION_EMPTY_TRIGGER = 'station_empty';
export const STATION_FULL_TRIGGER = 'station_full';

// Feature keys, kept in one place so discovery and polling always agree.
const FEATURE = { BIKES: 'bikes', DOCKS: 'docks' };

// Last published counters per station, to fire a trigger only on a change
// (an empty station stays empty for hours: one event, not one per poll).
const lastSeen = new Map();

/** external_id of a station device, from its platform id (the name slug). */
export function stationExternalId(gladys, station) {
  return gladys.externalIds(DEVICE_TYPE, station.slug).device;
}

export function buildStationDevice(gladys, station) {
  const ids = gladys.externalIds(DEVICE_TYPE, station.slug);
  return {
    name: `Yélo ${station.name}`,
    external_id: ids.device,
    // Polled once a minute at most; the user's slower interval is applied by
    // the poller (createPoller in ./index.js).
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Bikes available',
        external_id: ids.feature(FEATURE.BIKES),
        category: DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
        min: 0,
        max: station.capacity,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'Free docks',
        external_id: ids.feature(FEATURE.DOCKS),
        category: DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
        min: 0,
        max: station.capacity,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}

/** Publish the counters of a station, and fire the scene triggers on a change. */
export async function publishStation(gladys, station) {
  const ids = gladys.externalIds(DEVICE_TYPE, station.slug);
  await gladys.publishStates([
    { device_feature_external_id: ids.feature(FEATURE.BIKES), state: station.bikes },
    { device_feature_external_id: ids.feature(FEATURE.DOCKS), state: station.docks },
  ]);

  const before = lastSeen.get(station.slug);
  lastSeen.set(station.slug, { bikes: station.bikes, docks: station.docks });
  // No event on the first read: nothing "happened", the integration just started.
  if (!before) return;

  const data = {
    device: ids.device,
    station: station.name,
    bikes: station.bikes,
    docks: station.docks,
  };
  try {
    if (station.bikes === 0 && before.bikes > 0) {
      await gladys.publishSceneEvent(STATION_EMPTY_TRIGGER, data);
    }
    if (station.docks === 0 && before.docks > 0) {
      await gladys.publishSceneEvent(STATION_FULL_TRIGGER, data);
    }
  } catch (err) {
    // A trigger refused (rate limit...) must not fail the poll.
    logger.error('Scene event publication failed', err);
  }
}

/** Forget the previous counters (tests). */
export function resetLastSeen() {
  lastSeen.clear();
}

export const availabilityLabel = (station) =>
  tr(
    `${station.bikes} bike(s), ${station.docks} free dock(s)`,
    `${station.bikes} vélo(s), ${station.docks} place(s) libre(s)`,
    `${station.bikes} Fahrrad/Fahrräder, ${station.docks} freie Stellplätze`,
    `${station.bikes} bicicleta(s), ${station.docks} anclaje(s) libre(s)`,
  );
