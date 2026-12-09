import express from 'express';
import {handleDeliveryEta} from '../../middlewares/geo-middleware.js';

const geoRouter = express.Router();

/**
 * @api {post} /api/delivery Estimate delivery ETA
 * @apiName PostDelivery
 * @apiGroup Delivery
 * @apiDescription Geocodes the address (Digitransit, Nominatim fallback), then
 * computes a driving ETA via OSRM. Includes 15 minutes kitchen prep and a 15 km
 * maximum delivery distance. Allowed cities: Helsinki, Vantaa, Espoo, Kauniainen.
 * @apiBody {String="Helsinki","Vantaa","Espoo","Kauniainen"} city Delivery city
 * @apiBody {String} [address] Street address (required if postalCode omitted)
 * @apiBody {String{5}} [postalCode] Finnish postal code (required if address omitted)
 * @apiSuccess {Boolean} allowed Whether the address was geocoded successfully
 * @apiSuccess {String} city Resolved city
 * @apiSuccess {String} [postalCode] Resolved postal code
 * @apiSuccess {String} [formattedAddress] Geocoded address label
 * @apiSuccess {Boolean} deliverable Within the 15 km delivery radius
 * @apiSuccess {Number} maxDeliveryKm Maximum delivery distance (15)
 * @apiSuccess {Number} prepMinutes Kitchen prep time (15)
 * @apiSuccess {Number} drivingMinutes Estimated driving minutes
 * @apiSuccess {Number} totalMinutes Prep + driving minutes
 * @apiSuccess {Number} distanceKm Driving distance in kilometres
 * @apiSuccess {String} source Routing source (`osrm-driving` or fallback)
 * @apiSuccessExample {json} Success:
 *     HTTP/1.1 200 OK
 *     {
 *       "allowed": true,
 *       "city": "Helsinki",
 *       "postalCode": "00100",
 *       "formattedAddress": "Mannerheimintie 1, Helsinki",
 *       "deliverable": true,
 *       "maxDeliveryKm": 15,
 *       "prepMinutes": 15,
 *       "drivingMinutes": 20,
 *       "totalMinutes": 35,
 *       "distanceKm": 4.2,
 *       "source": "osrm-driving"
 *     }
 * @apiError (400) {Object} NotAllowed Address invalid, out of range, or city unsupported
 * @apiErrorExample {json} NotAllowed:
 *     HTTP/1.1 400 Bad Request
 *     {
 *       "allowed": false,
 *       "error": "Delivery is only available in Helsinki, Vantaa, Espoo, and Kauniainen."
 *     }
 */
geoRouter.post('/', handleDeliveryEta);

export default geoRouter;
