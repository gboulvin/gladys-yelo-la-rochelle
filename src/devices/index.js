// -----------------------------------------------------------------------------
// Device catalog: one device per Yélo bike station, built from the live feed.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { fetchStations } from '../yelo.js';
import { buildStationDevice, publishStation, stationExternalId } from './station.js';
import { tr } from '../i18n.js';

// Every scene trigger key the code fires: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export { STATION_EMPTY_TRIGGER, STATION_FULL_TRIGGER } from './station.js';
export const SCENE_TRIGGER_KEYS = ['station_empty', 'station_full'];

/** Discovery payload: every station currently in the feed. */
export async function buildDiscoveredDevices(gladys) {
  const stations = await fetchStations({ force: true });
  return stations.map((station) => buildStationDevice(gladys, station));
}

/** Find the station a Gladys device stands for, from its external_id. */
export async function findStationByDevice(gladys, device) {
  const stations = await fetchStations();
  return stations.find((station) => stationExternalId(gladys, station) === device.external_id);
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: read at the refresh interval the user chose
 * (`poll_frequency`, in seconds) by skipping the minute polls in between.
 * Resolves `true` when the device was read, `false` when skipped or unknown.
 * A read that throws is retried at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    const station = await findStationByDevice(gladys, device);
    if (!station) {
      return false;
    }
    await publishStation(gladys, station);
    lastReads.set(device.external_id, now);
    return true;
  };
}

/** Handler of the `test_connection` manifest action. */
export async function testConnection() {
  const stations = await fetchStations({ force: true });
  const bikes = stations.reduce((sum, s) => sum + s.bikes, 0);
  return tr(
    `Yélo open data OK: ${stations.length} stations, ${bikes} bikes available.`,
    `Données ouvertes Yélo OK : ${stations.length} stations, ${bikes} vélos disponibles.`,
    `Yélo-Open-Data OK: ${stations.length} Stationen, ${bikes} Fahrräder verfügbar.`,
    `Datos abiertos de Yélo OK: ${stations.length} estaciones, ${bikes} bicicletas disponibles.`,
  );
}
