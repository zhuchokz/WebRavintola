import express from 'express';
import authRouter from './routes/auth-router.js';
import menuRouter from './routes/menu-router.js';
import orderRouter from './routes/order-router.js';
import userRouter from './routes/user-router.js';
import geoRouter from './routes/geo-router.js';

const router = express.Router();

// Base health-check route for /api
router.get('/', (req, res) => {
  res.json({message: 'SushiMania API ready'});
});

// Feature routers
router.use('/menu', menuRouter);
router.use('/orders', orderRouter);
router.use('/auth', authRouter);
router.use('/users', userRouter);
router.use('/delivery', geoRouter);

export default router;
