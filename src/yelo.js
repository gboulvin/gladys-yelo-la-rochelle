// -----------------------------------------------------------------------------
// Yélo La Rochelle: self-service bike (VLS) availability.
//
// Source: the open data of the Agglomération de La Rochelle, resolved through
// the stable data.gouv.fr resource link (the agglomeration host moves files
// around). Public CSV, no account and no API key, one line per station:
//   station_nom, station_latitude, station_longitude, velos_disponibles,
//   accroches_libres, nombre_emplacements, geo_point_2d
// -----------------------------------------------------------------------------

export const STATIONS_URL =
  'https://www.data.gouv.fr/api/1/datasets/r/1f124bea-d55f-457f-9eab-b7877d803435';

// Several devices are polled in the same minute: one download serves them all.
const CACHE_TTL_MS = 30_000;
let cache = { at: 0, stations: null };

/** Parse a CSV text (quoted fields, "" escapes) into an array of rows. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field);
      field = '';
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
    } else {
      field += char;
    }
  }
  row.push(field);
  if (row.some((cell) => cell !== '')) rows.push(row);
  return rows;
}

/**
 * Stable platform id of a station. The feed has no identifier: the station
 * name ("16 Gare 2") is the only unique, stable key, so it is slugified.
 */
export function stationSlug(name) {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Turn the CSV text into station objects, skipping malformed lines. */
export function parseStations(text) {
  const [header, ...lines] = parseCsv(text);
  if (!header) return [];
  const col = (name) => header.indexOf(name);
  const idx = {
    name: col('station_nom'),
    lat: col('station_latitude'),
    lon: col('station_longitude'),
    bikes: col('velos_disponibles'),
    docks: col('accroches_libres'),
    capacity: col('nombre_emplacements'),
  };
  if (idx.name < 0 || idx.bikes < 0 || idx.docks < 0) {
    throw new Error('Unexpected Yélo CSV format');
  }
  const stations = [];
  for (const line of lines) {
    const name = (line[idx.name] ?? '').trim();
    const bikes = Number(line[idx.bikes]);
    const docks = Number(line[idx.docks]);
    if (!name || !Number.isFinite(bikes) || !Number.isFinite(docks)) continue;
    const capacity = Number(line[idx.capacity]);
    stations.push({
      slug: stationSlug(name),
      name,
      latitude: Number(line[idx.lat]),
      longitude: Number(line[idx.lon]),
      bikes,
      docks,
      capacity: Number.isFinite(capacity) ? Math.max(capacity, bikes + docks) : bikes + docks,
    });
  }
  return stations;
}

/** Download the stations (cached 30 s). `force` bypasses the cache. */
export async function fetchStations({ force = false } = {}) {
  if (!force && cache.stations && Date.now() - cache.at < CACHE_TTL_MS) {
    return cache.stations;
  }
  const response = await fetch(STATIONS_URL, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) {
    throw new Error(`Yélo open data answered HTTP ${response.status}`);
  }
  const stations = parseStations(await response.text());
  cache = { at: Date.now(), stations };
  return stations;
}

/** Forget the cached download (tests). */
export function resetCache() {
  cache = { at: 0, stations: null };
}
