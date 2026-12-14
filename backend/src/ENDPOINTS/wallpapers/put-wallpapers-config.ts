import { WallpaperConfig, WallpaperType } from '@shared/wallpaper.model';

import { WallpaperConfigEndpointResponse } from '@shared/endpoints/wallpaper-config.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { getWallpaperDb } from '../../config/database';
import { z } from 'zod';

const wallpaperSlideshowSchema = z.object({
  swapAnimationDuration: z.number().min(0),
  swapInterval: z.number().min(0),
});

const wallpaperGradientSchema = z.object({
  color: z.string(),
  percent: z.number().max(100),
});

const wallpaperGradientConfigSchema = z.object({
  rotation: z.number().min(0).max(360),
  gradient: z.array(wallpaperGradientSchema),
});

const keys = Object.values(WallpaperType);

const wallpaperConfigSchema = z.object({
  currentWallpaperConfig: z.enum(keys),
  [WallpaperType.COLOR]: z.string(),
  [WallpaperType.GRADIENT]: wallpaperGradientConfigSchema,
  [WallpaperType.STATIC_IMAGE]: z.string(),
  [WallpaperType.SLIDESHOW]: wallpaperSlideshowSchema,
});

defineEndpoint<void, WallpaperConfigEndpointResponse, WallpaperConfig>({
  method: 'PUT',
  path: '/wallpapers/config',
  callback: async (req, res) => {
    const { body } = req;

    try {
      const db = getWallpaperDb();
      db.read();

      if (!db.data || Object.keys(db.data).length === 0) {
        const err = new Error('ENOENT: no such file or directory');
        err.code = 'ENOENT';
        throw err;
      }

      const validationResult = wallpaperConfigSchema.safeParse(req.body);

      if (!validationResult.success) {
        const formattedErrors = validationResult.error.flatten();
        console.log(JSON.stringify(validationResult.error.issues, null, 2));
        return res
          .status(400)
          .json({ msg: 'Wallpaper config has improper structure', data: formattedErrors });
      }

      db.data = body;
      db.write();

      return res.status(200).json({ msg: 'Wallpaper config has been updated', data: body });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Wallpaper config not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
