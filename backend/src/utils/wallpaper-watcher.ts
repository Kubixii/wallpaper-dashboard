import { WALLPAPERS_PATH, WALLPAPER_PATH, WALLPAPER_THUMBNAIL_SERVER_PATH } from '../models/consts';
import { readFile, rename, unlink, writeFile } from 'node:fs/promises';

import chokidar from 'chokidar';
import { fileURLToPath } from 'url';
import fs from 'node:fs';
import { generateThumbnail } from './generate-thumbnail';
import path from 'path';

export function startFileWatcher() {
  if (!fs.existsSync(WALLPAPERS_PATH)) {
    console.error(`[Watcher Error] Path ${WALLPAPERS_PATH} DOES NOT exist in container!`);
  }

  const watcher = chokidar.watch(WALLPAPERS_PATH, {
    ignored: /(^|[\/\\])\../,
    persistent: true,
    ignoreInitial: true,
    usePolling: true,
    interval: 500,
    binaryInterval: 1000,
    depth: 0,
    awaitWriteFinish: {
      stabilityThreshold: 2000,
      pollInterval: 100,
    },
  });

  watcher.on('add', async (filePath) => {
    const fileName = path.basename(filePath);
    console.log(`[Watcher] New file added: ${fileName}`);

    await handleFileAdded(filePath);
  });

  watcher.on('unlink', async (filePath) => {
    const fileName = path.basename(filePath);
    console.log(`[Watcher] File removed: ${fileName}`);

    await handleFileRemoved(filePath);
  });

  watcher.on('error', (error) => {
    console.error(`[Watcher Error] ${error}`);
  });

  console.log(`[Watcher] Watching directory: ${WALLPAPERS_PATH}`);
  return watcher;
}

async function handleFileAdded(filePath) {
  try {
    const dir = path.dirname(filePath);
    const ext = path.extname(filePath);
    let name = path.basename(filePath, ext);

    if (name.includes(' ')) {
      const sanitizedName = name.replace(/\s+/g, '_');
      const newFilePath = path.join(dir, `${sanitizedName}${ext}`);

      await rename(filePath, newFilePath);
      console.log(`[File] Renamed: "${name}${ext}" -> "${sanitizedName}${ext}"`);

      filePath = newFilePath;
      name = sanitizedName;
    }

    const fileBuffer = await readFile(filePath);
    const thumbnailBuffer = await generateThumbnail(fileBuffer, 400);

    const thumbnailPath = WALLPAPER_THUMBNAIL_SERVER_PATH(`${name}_thumb${ext}`);

    await writeFile(thumbnailPath, thumbnailBuffer);

    console.log(`[Thumbnail] Generated: ${thumbnailPath}`);
  } catch (err) {
    console.error(`[Error] Failed processing ${filePath}:`, err);
  }
}

async function handleFileRemoved(filePath) {
  const ext = path.extname(filePath);
  const name = path.basename(filePath, ext);

  const thumbnailPath = WALLPAPER_THUMBNAIL_SERVER_PATH(`${name}_thumb${ext}`);
  try {
    await unlink(thumbnailPath);
    console.log(`[Thumbnail] Deleted: ${thumbnailPath}`);
  } catch (err: any) {
    if (err.code === 'ENOENT') {
      console.warn(`[Thumbnail] Already does not exist: ${thumbnailPath}`);
    } else {
      console.error(`[Thumbnail] Error when trying to delete:`, err);
    }
  }
}
