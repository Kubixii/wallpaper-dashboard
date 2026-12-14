import {
  WALLPAPERS_THUMBNAILS_PATH,
  WALLPAPERS_THUMBNAIL_URL,
  WALLPAPER_URL,
} from '../../models/consts';

import { WallpaperThumbnailsEndpointResponse } from '@shared/endpoints/wallpaper-thumbnails.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { readdir } from 'node:fs/promises';

defineEndpoint<void, WallpaperThumbnailsEndpointResponse>({
  method: 'GET',
  path: '/wallpaper-thumbnails',
  callback: async (req, res) => {
    try {
      const files = await readdir(WALLPAPERS_THUMBNAILS_PATH);

      if (files) {
        const response: WallpaperThumbnailsEndpointResponse = files.map((thumbnailFilename) => {
          const wallpaperFilename = thumbnailFilename.slice(0, thumbnailFilename.indexOf('_'));
          const wallpaperFileExtension = thumbnailFilename.slice(thumbnailFilename.indexOf('.'));

          return {
            thumbnailPath: WALLPAPERS_THUMBNAIL_URL(thumbnailFilename),
            targetWallpaperPath: WALLPAPER_URL(`${wallpaperFilename}${wallpaperFileExtension}`),
          };
        });

        res.status(200).json({ msg: 'Wallpaper thumbnails found', data: response });
      }
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Wallpaper thumbnails  not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
