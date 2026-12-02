import express from 'express';
import menuRouter from './routes/menu-router.js';

const router = express.Router();

router.get('/', (req, res) => {
  res.json({ message: 'SushiMania API ready' });
});

router.use('/menu', menuRouter);

export default router;