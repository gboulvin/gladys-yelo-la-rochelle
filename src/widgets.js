// -----------------------------------------------------------------------------
// Dashboard widget: the state of the Yélo bike network at a glance.
// Declarative content (`value`, `status`, `card-list`, `button`) rendered by the
// core. See the SDK README for the vocabulary.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { fetchStations } from './yelo.js';
import { tr } from './i18n.js';

const logger = createLogger({ name: 'widgets' });

export const NETWORK_WIDGET = 'yelo_network';
const ACTIONS = { REFRESH: 'refresh' };

export const WIDGETS = {
  [NETWORK_WIDGET]: {
    async get() {
      logger.debug(`onWidgetGet <- ${NETWORK_WIDGET}`);
      const stations = await fetchStations();
      const bikes = stations.reduce((sum, s) => sum + s.bikes, 0);
      const docks = stations.reduce((sum, s) => sum + s.docks, 0);
      const empty = stations.filter((s) => s.bikes === 0).length;
      const full = stations.filter((s) => s.docks === 0).length;
      return {
        ttl_seconds: 120,
        components: [
          {
            type: 'value',
            label: tr(
              'Bikes available',
              'Vélos disponibles',
              'Verfügbare Fahrräder',
              'Bicicletas disponibles',
            ),
            icon: 'bike',
            value: bikes,
          },
          {
            type: 'value',
            label: tr('Free docks', 'Places libres', 'Freie Stellplätze', 'Anclajes libres'),
            icon: 'parking-circle',
            value: docks,
          },
          {
            type: 'status',
            items: [
              {
                label: tr(
                  'Empty stations',
                  'Stations vides',
                  'Leere Stationen',
                  'Estaciones vacías',
                ),
                icon: 'alert-circle',
                value: String(empty),
                color: empty > 0 ? WIDGET_COLORS.WARNING : WIDGET_COLORS.SUCCESS,
              },
              {
                label: tr(
                  'Full stations',
                  'Stations pleines',
                  'Volle Stationen',
                  'Estaciones llenas',
                ),
                icon: 'alert-circle',
                value: String(full),
                color: full > 0 ? WIDGET_COLORS.WARNING : WIDGET_COLORS.SUCCESS,
              },
              {
                label: tr('Stations', 'Stations', 'Stationen', 'Estaciones'),
                icon: 'map-pin',
                value: String(stations.length),
                color: WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          {
            type: 'button',
            label: tr('Refresh', 'Actualiser', 'Aktualisieren', 'Actualizar'),
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    async action(gladys, { actionKey }) {
      logger.info(`onWidgetAction <- ${NETWORK_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const stations = await fetchStations({ force: true });
        return tr(
          `${stations.length} stations refreshed.`,
          `${stations.length} stations actualisées.`,
          `${stations.length} Stationen aktualisiert.`,
          `${stations.length} estaciones actualizadas.`,
        );
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (fire-and-forget). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
