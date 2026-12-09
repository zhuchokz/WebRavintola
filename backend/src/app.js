import express from 'express';
import cors from 'cors';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import 'dotenv/config';
import apiRouter from './api/index.js';
import {
  multerErrorHandler,
  notFoundHandler,
  errorHandler,
} from './middlewares/error-handlers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/img', express.static(path.join(__dirname, '../../database/img')));

// Serve generated API documentation at the root when available.
app.use(express.static(path.join(__dirname, '../apidoc')));

app.get('/', (req, res) => {
  res.send('Hello, this is our first page of Backend SushiMania!');
});

// Mount all API routes under /api
app.use('/api', apiRouter);

// Centralized 404 and error handling
app.use(notFoundHandler);
app.use(multerErrorHandler);
app.use(errorHandler);

export default app;