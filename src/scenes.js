// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene. Each one is
// declared in the manifest `scene_actions` and handled here, keyed by `key`.
// `fields` arrive resolved (a `"source": "devices"` field is an external_id);
// the resolved object holds the declared scalar `outputs`; throwing fails this
// action only.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { fetchStations } from './yelo.js';
import { findStationByDevice } from './devices/index.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the live availability of a station, for the following actions.
  async get_station_availability(gladys, { fields }) {
    logger.info(`Scene action get_station_availability <- ${fields.device}`);
    await fetchStations({ force: true });
    const station = await findStationByDevice(gladys, { external_id: fields.device });
    if (!station) {
      throw new Error(`Unknown station: ${fields.device}`);
    }
    // Read-only on purpose: firing scene events from a received action could
    // loop through a scene bound to them.
    return {
      bikes: station.bikes,
      docks: station.docks,
      has_bikes: station.bikes > 0,
    };
  },
};
