import { WallpaperConfig } from '@shared/wallpaper.model';
import { WallpaperConfigEndpointResponse } from '@shared/endpoints/wallpaper-config.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { getWallpaperDb } from '../../config/database';

defineEndpoint<void, WallpaperConfigEndpointResponse>({
  method: 'GET',
  path: '/wallpapers/config',
  callback: async (req, res) => {
    try {
      const db = getWallpaperDb();
      db.read();

      if (!db.data || Object.keys(db.data).length === 0) {
        const err = new Error('ENOENT: no such file or directory');
        err.code = 'ENOENT';
        throw err;
      }

      return res.status(200).json({
        msg: 'Wallpaper config found',
        data: db.data,
      });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Wallpaper config not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
