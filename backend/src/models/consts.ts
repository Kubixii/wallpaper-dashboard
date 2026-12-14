import path from 'node:path';

const DATABASE_PATH = path.join(process.cwd(), 'database');

const CONFIGS_PATH = path.join(DATABASE_PATH, 'configs');

export const ICONS_REGISTRY = path.join(DATABASE_PATH, 'icons-registry.json');

export const CUSTOM_ACTIONS_REGISTRY = path.join(DATABASE_PATH, 'custom-actions-registry.json');

export const DESKTOP_CONFIG_PATH = (desktopId: string) =>
  path.join(CONFIGS_PATH, `${desktopId}.json`);

export const WALLPAPER_CONFIG_PATH = path.join(DATABASE_PATH, 'wallpaper-config.json');

export const WALLPAPERS_PATH = path.join(DATABASE_PATH, 'wallpapers');

export const WALLPAPERS_THUMBNAILS_PATH = path.join(DATABASE_PATH, 'wallpapers_thumbnails');

export const STATIC_BASE = '/static';

export const WALLPAPER_THUMBNAIL_SERVER_PATH = (filename: string) =>
  path.join(WALLPAPERS_THUMBNAILS_PATH, filename);

export const WALLPAPERS_THUMBNAIL_PATH = `${STATIC_BASE}/thumbnails`;

export const WALLPAPER_PATH = `${STATIC_BASE}/wallpapers`;

export const WALLPAPER_URL_PATH = (filename: string) => `${WALLPAPERS_PATH}/${filename}`;

export const WALLPAPERS_THUMBNAIL_URL = (thumbnailName: string) =>
  `${WALLPAPERS_THUMBNAIL_PATH}/${thumbnailName}`;

export const WALLPAPER_URL = (wallpaperName: string) => `${WALLPAPER_PATH}/${wallpaperName}`;
