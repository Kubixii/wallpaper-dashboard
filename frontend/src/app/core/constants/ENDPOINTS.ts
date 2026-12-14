// File generated automatically. Do not edit
import { environment } from "src/environments/environment";

export const BASE_PATH = `${environment.BACKEND_PATH}:${environment.BACKEND_PORT}`;

export const ENDPOINTS = {
  GET: {
    '/custom-actions': `${BASE_PATH}/custom-actions`,
    '/desktop-configs/:desktopId': (desktopId: string | number) => `${BASE_PATH}/desktop-configs/${desktopId}`,
    '/health': `${BASE_PATH}/health`,
    '/icons': `${BASE_PATH}/icons`,
    '/icons/:iconId': (iconId: string | number) => `${BASE_PATH}/icons/${iconId}`,
    '/wallpaper-thumbnails': `${BASE_PATH}/wallpaper-thumbnails`,
    '/wallpapers/config': `${BASE_PATH}/wallpapers/config`,
    '/wallpapers': `${BASE_PATH}/wallpapers`,
  },
  POST: {
    '/custom-actions': `${BASE_PATH}/custom-actions`,
    '/custom-actions/:actionId/execute': (actionId: string | number) => `${BASE_PATH}/custom-actions/${actionId}/execute`,
    '/desktop-configs': `${BASE_PATH}/desktop-configs`,
    '/icons/:iconId/execute': (iconId: string | number) => `${BASE_PATH}/icons/${iconId}/execute`,
    '/icons': `${BASE_PATH}/icons`,
  },
  PUT: {
    '/custom-actions/:actionId': (actionId: string | number) => `${BASE_PATH}/custom-actions/${actionId}`,
    '/desktop-configs/:desktopId': (desktopId: string | number) => `${BASE_PATH}/desktop-configs/${desktopId}`,
    '/icons/:iconId': (iconId: string | number) => `${BASE_PATH}/icons/${iconId}`,
    '/wallpapers/config': `${BASE_PATH}/wallpapers/config`,
  },
  PATCH: {
    '/custom-actions/:actionId': (actionId: string | number) => `${BASE_PATH}/custom-actions/${actionId}`,
    '/icons/:iconId': (iconId: string | number) => `${BASE_PATH}/icons/${iconId}`,
  },
  DELETE: {
    '/custom-actions/:actionId': (actionId: string | number) => `${BASE_PATH}/custom-actions/${actionId}`,
    '/icons/:iconId': (iconId: string | number) => `${BASE_PATH}/icons/${iconId}`,
  },
} as const;
