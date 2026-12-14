import {
  CUSTOM_ACTIONS_REGISTRY,
  DESKTOP_CONFIG_PATH,
  ICONS_REGISTRY,
  WALLPAPER_CONFIG_PATH,
} from '../models/consts';
import { JSONFile, JSONFileSyncPreset } from 'lowdb/node';
import { Low, LowSync } from 'lowdb';

import { CustomActionsRegistry } from '@shared/custom-action.model';
import { DesktopConfiguration } from '@shared/desktop.model';
import { IconRegistry } from '@shared/icon.model';
import { WallpaperConfig } from '@shared/wallpaper.model';
import path from 'path';

let actionsDbInstance: any = null;
let iconsDbInstance: any = null;
let wallpaperDbInstance: any = null;

export function getActionsDb(): LowSync<CustomActionsRegistry> {
  if (!actionsDbInstance) {
    actionsDbInstance = JSONFileSyncPreset(CUSTOM_ACTIONS_REGISTRY, { actions: [] });
  }
  return actionsDbInstance;
}

export function getIconsDb(): LowSync<IconRegistry> {
  if (!iconsDbInstance) {
    iconsDbInstance = JSONFileSyncPreset(ICONS_REGISTRY, { icons: [] });
  }
  return iconsDbInstance;
}

export function getWallpaperDb(): LowSync<WallpaperConfig> {
  if (!wallpaperDbInstance) {
    wallpaperDbInstance = JSONFileSyncPreset(WALLPAPER_CONFIG_PATH, {});
  }
  return wallpaperDbInstance;
}

export function getGridDb(filename: string): LowSync<DesktopConfiguration> {
  const filePath = path.join(DESKTOP_CONFIG_PATH(filename));

  const defaultData = null;

  return JSONFileSyncPreset(filePath, defaultData);
}

export async function createNewFile(filename): Low<DesktopConfiguration> {
  const adapter = new JSONFile(DESKTOP_CONFIG_PATH(filename));

  return new Low(adapter, { config: [] });
}
