import {
  WALLPAPERS_PATH,
  WALLPAPERS_THUMBNAILS_PATH,
  WALLPAPERS_THUMBNAIL_PATH,
  WALLPAPER_PATH,
} from '../models/consts';
import express, { Request, Response } from 'express';

import { Worker } from 'node:worker_threads';
import dotenv from 'dotenv';
import { getAllEndpoints } from '../utils/define-endpoint';
import path from 'node:path';
import { startFileWatcher } from '../utils/wallpaper-watcher';

const cors = require('cors');

dotenv.config();

const watcher = startFileWatcher();

const app = express();
const PORT: number = parseInt(process.env.PORT);

app.use(cors());
app.use(express.json({ limit: '100mb' }));

app.use(WALLPAPERS_THUMBNAIL_PATH, express.static(WALLPAPERS_THUMBNAILS_PATH));
app.use(WALLPAPER_PATH, express.static(WALLPAPERS_PATH));

app.use((req: Request, res: Response, next: any) => {
  console.log(`\n[LOG] === NOWE ZAPYTANIE ===`);
  console.log(`[LOG] Metoda: ${req.method}`);
  console.log(`[LOG] Ścieżka: ${req.originalUrl}`);
  console.log(`[LOG] IP Adres: ${req.ip}`);
  next();
});

function registerAllEndpoints() {
  const endpoints = getAllEndpoints();
  endpoints.forEach((endpoint) => {
    switch (endpoint.method) {
      case 'GET':
        app.get(endpoint.path, endpoint.callback);
        break;
      case 'POST':
        app.post(endpoint.path, endpoint.callback);
        break;
      case 'PUT':
        app.put(endpoint.path, endpoint.callback);
        break;
      case 'DELETE':
        app.delete(endpoint.path, endpoint.callback);
        break;
      case 'PATCH':
        app.patch(endpoint.path, endpoint.callback);
        break;
    }
  });
}

registerAllEndpoints();

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log('-----------------------------------------');
});

const shutdown = async () => {
  console.log('\nZamykanie aplikacji...');
  await watcher.close();
  server.close(() => {
    console.log('Serwer Express wyłączony.');
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
