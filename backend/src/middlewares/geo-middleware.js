import {
  ALLOWED_CITIES,
  calculateOsrmDeliveryEta,
  geocodeAllowedAddress,
} from '../utils/delivery-service.js';

/**
 * Validate city/address, geocode (Digitransit or Nominatim), then return OSRM ETA.
 * Body: `city`, optional `address` / `postalCode` (at least one of the latter).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const handleDeliveryEta = async (req, res, next) => {
  const city = String(req.body?.city || '').trim();
  const postalCode = String(req.body?.postalCode || '').trim();
  const address = String(req.body?.address || '').trim();

  if (!ALLOWED_CITIES.has(city)) {
    return res.status(400).json({
      allowed: false,
      error:
        'Delivery is only available in Helsinki, Vantaa, Espoo, and Kauniainen.',
    });
  }

  if (postalCode && !/^\d{5}$/.test(postalCode)) {
    return res.status(400).json({
      allowed: false,
      error: 'Postal code must be 5 digits.',
    });
  }

  if (!address && !postalCode) {
    return res.status(400).json({
      allowed: false,
      error: 'Please enter a street address or postal code.',
    });
  }

  try {
    const location = await geocodeAllowedAddress({address, postalCode, city});
    if (!location) {
      return res.status(400).json({
        allowed: false,
        error: `Address could not be verified in ${city}.`,
      });
    }

    const eta = await calculateOsrmDeliveryEta({
      lat: location.lat,
      lon: location.lon,
    });

    return res.json({
      allowed: true,
      city: location.city,
      postalCode: location.postalCode,
      formattedAddress: location.formattedAddress,
      ...eta,
    });
  } catch (error) {
    return next(error);
  }
};

export {handleDeliveryEta};
