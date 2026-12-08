import express from 'express';
import {handleDeliveryEta} from '../../middlewares/geo-middleware.js';

const geoRouter = express.Router();

geoRouter.post('/', handleDeliveryEta);

export default geoRouter;
