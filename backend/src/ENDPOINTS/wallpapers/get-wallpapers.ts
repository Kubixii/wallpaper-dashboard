import { WALLPAPERS_PATH, WALLPAPER_URL, WALLPAPER_URL_PATH } from '../../models/consts';

import { WallpaperEndpointResponse } from '@shared/endpoints/wallpaper.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import fs from 'node:fs/promises';

const recentImagesQueue: any[] = [];
const HISTORY_LIMIT = 10;

defineEndpoint<void, { url: string }>({
  method: 'GET',
  path: '/wallpapers',
  callback: async (req, res) => {
    try {
      const files = await fs.readdir(WALLPAPERS_PATH);

      if (files.length === 0) {
        return res.status(404).json({ msg: 'No files in directory' });
      }

      const availableFiles = files.filter((file) => !recentImagesQueue.includes(file));

      if (availableFiles.length === 0) {
        return res.status(409).json({ msg: 'No wallpapers available' });
      }

      const randomIndex = Math.floor(Math.random() * availableFiles.length);
      const selectedFile = availableFiles[randomIndex];

      recentImagesQueue.push(selectedFile);
      if (recentImagesQueue.length > HISTORY_LIMIT) {
        recentImagesQueue.shift();
      }

      const imageUrl = WALLPAPER_URL(selectedFile);
      return res.json({ url: imageUrl });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
