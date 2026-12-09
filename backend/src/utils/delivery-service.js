const OSRM_BASE_URL = process.env.OSRM_BASE_URL;
const DIGITRANSIT_GEOCODE_URL = process.env.DIGITRANSIT_GEOCODE_URL;

/** Municipalities where delivery is offered. */
export const ALLOWED_CITIES = new Set([
  'Helsinki',
  'Vantaa',
  'Espoo',
  'Kauniainen',
]);

/** Restaurant coordinates used as the OSRM route origin. */
const SUSHIMANIA_LOCATION = {
  lat: 60.2587,
  lon: 24.8447,
};

const KITCHEN_PREP_MINUTES = 15;
const MAX_DELIVERY_KM = 15;

/**
 * Approximate road distance/time when OSRM is unavailable (haversine × 1.3, ~30 km/h).
 * @param {number} fromLat
 * @param {number} fromLon
 * @param {number} toLat
 * @param {number} toLon
 * @returns {{source: string, distanceKm: number, drivingMinutes: number}}
 */
function haversineCarFallback(fromLat, fromLon, toLat, toLon) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(toLat - fromLat);
  const dLon = toRad(toLon - fromLon);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(fromLat)) * Math.cos(toRad(toLat)) * Math.sin(dLon / 2) ** 2;

  const straightKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const roadKm = Number((straightKm * 1.3).toFixed(2));
  const drivingMinutes = Math.max(5, Math.round((roadKm / 30) * 60));

  return {
    source: 'haversine-car-fallback',
    distanceKm: roadKm,
    drivingMinutes,
  };
}

/**
 * Query the public OSRM driving route API between two points.
 * @param {{lat: number, lon: number}} from
 * @param {{lat: number, lon: number}} to
 * @returns {Promise<{source: string, distanceKm: number, drivingMinutes: number}>}
 * @throws {Error} On HTTP failure, timeout, or missing route
 */
async function queryOsrmDriving(from, to) {
  const coords = `${from.lon},${from.lat};${to.lon},${to.lat}`;
  const url = `${OSRM_BASE_URL}/${coords}?overview=false`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(url, {signal: controller.signal});
    if (!res.ok) {
      throw new Error(`OSRM HTTP ${res.status}`);
    }

    const data = await res.json();
    const route = data?.routes?.[0];
    if (data.code !== 'Ok' || !route) {
      throw new Error('No driving route returned by OSRM');
    }

    return {
      source: 'osrm-driving',
      distanceKm: Number((route.distance / 1000).toFixed(2)),
      drivingMinutes: Math.max(1, Math.round(route.duration / 60)),
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Geocode an address inside an allowed city (Digitransit if keyed, else Nominatim).
 * @param {object} query
 * @param {string} [query.address]
 * @param {string} [query.postalCode]
 * @param {string} query.city Must be in {@link ALLOWED_CITIES}
 * @returns {Promise<{lat: number, lon: number, city: string, postalCode: string|null, formattedAddress: string}|null>}
 * @throws {Error} On geocoder HTTP failure
 */
export async function geocodeAllowedAddress({address, postalCode, city}) {
  const apiKey = process.env.DIGITRANSIT_SUBSCRIPTION_KEY;
  const searchParts = [address, postalCode, city]
    .map((v) => String(v || '').trim())
    .filter(Boolean);
  const text = encodeURIComponent(searchParts.join(', '));

  if (apiKey) {
    const url =
      `${DIGITRANSIT_GEOCODE_URL}?text=${text}&size=5&boundary.country=FIN` +
      `&boundary.rect.min_lat=60.05&boundary.rect.max_lat=60.42` +
      `&boundary.rect.min_lon=24.50&boundary.rect.max_lon=25.25`;

    const res = await fetch(url, {
      headers: {'digitransit-subscription-key': apiKey},
    });
    if (!res.ok) throw new Error(`Geocoding HTTP ${res.status}`);

    const data = await res.json();
    for (const feature of data?.features || []) {
      const props = feature.properties || {};
      const resolvedCity = props.localadmin || props.locality || '';
      if (
        ALLOWED_CITIES.has(resolvedCity) &&
        resolvedCity.toLowerCase() === city.toLowerCase()
      ) {
        const [lon, lat] = feature.geometry.coordinates;
        return {
          lat,
          lon,
          city: resolvedCity,
          postalCode: props.postalcode || postalCode || null,
          formattedAddress: props.label,
        };
      }
    }
    return null;
  }

  const nomUrl = `https://nominatim.openstreetmap.org/search?q=${text}&countrycodes=fi&format=json&addressdetails=1&limit=5`;
  const res = await fetch(nomUrl, {
    headers: {'User-Agent': 'SushimaniaHelsinkiApp/1.0'},
  });
  if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);

  const results = await res.json();
  for (const item of results) {
    const addr = item.address || {};
    const resolvedCity = addr.city || addr.town || addr.municipality || '';
    if (
      ALLOWED_CITIES.has(resolvedCity) &&
      resolvedCity.toLowerCase() === city.toLowerCase()
    ) {
      return {
        lat: Number(item.lat),
        lon: Number(item.lon),
        city: resolvedCity,
        postalCode: addr.postcode || postalCode || null,
        formattedAddress: item.display_name,
      };
    }
  }
  return null;
}

/**
 * Estimate delivery from the restaurant to a destination (OSRM, haversine fallback).
 * Includes 15 min kitchen prep and a 15 km max radius flag.
 * @param {{lat: number, lon: number}} destination
 * @returns {Promise<{
 *   deliverable: boolean,
 *   maxDeliveryKm: number,
 *   prepMinutes: number,
 *   drivingMinutes: number,
 *   totalMinutes: number,
 *   distanceKm: number,
 *   source: string
 * }>}
 */
export async function calculateOsrmDeliveryEta(destination) {
  let route;
  try {
    route = await queryOsrmDriving(SUSHIMANIA_LOCATION, destination);
  } catch (err) {
    console.warn('OSRM fallback triggered:', err.message);
    route = haversineCarFallback(
      SUSHIMANIA_LOCATION.lat,
      SUSHIMANIA_LOCATION.lon,
      destination.lat,
      destination.lon
    );
  }

  return {
    deliverable: route.distanceKm <= MAX_DELIVERY_KM,
    maxDeliveryKm: MAX_DELIVERY_KM,
    prepMinutes: KITCHEN_PREP_MINUTES,
    drivingMinutes: route.drivingMinutes,
    totalMinutes: KITCHEN_PREP_MINUTES + route.drivingMinutes,
    distanceKm: route.distanceKm,
    source: route.source,
  };
}
