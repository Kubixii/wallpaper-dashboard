import { FormControl, FormGroup } from '@angular/forms';
import {
  WallpaperConfig,
  WallpaperConfigSlideshowConfig,
  WallpaperType,
} from '@shared/wallpaper.model';

export type WallpaperSettingsForm = WallpaperConfig;

export interface WallpaperSettingsFormControls {
  currentWallpaperConfig: FormControl<WallpaperType | null>;
  [WallpaperType.COLOR]: FormControl<string | null>;
  [WallpaperType.GRADIENT]: FormGroup<WallpaperConfigGradientConfigFormControls>;
  [WallpaperType.STATIC_IMAGE]: FormControl<string | null>;
  [WallpaperType.SLIDESHOW]: FormGroup<WallpaperConfigSlideshowConfigFormControls>;
}

export interface WallpaperConfigSlideshowConfigFormControls {
  swapAnimationDuration: FormControl<string | null>;
  swapInterval: FormControl<string | null>;
}

export interface WallpaperConfigGradientArrayForm {
  id: number;
  color: string;
  percent: number;
}

export interface WallpaperConfigGradientArrayFormControls {
  id: FormControl<number | null>;
  color: FormControl<string | null>;
  percent: FormControl<number | null>;
}

export interface WallpaperConfigGradientConfigFormControls {
  rotation: FormControl<string | null>;
  gradient: FormControl<WallpaperConfigGradientArrayForm[] | null>;
}
