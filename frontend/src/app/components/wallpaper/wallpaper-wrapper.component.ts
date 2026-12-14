import { Component, inject } from '@angular/core';
import { map, startWith, switchMap } from 'rxjs';

import { WallpaperConfigService } from '../../core/services/wallpaper-config.service';
import { WallpaperGradientComponent } from './wallpaper-gradient/wallpaper-gradient.component';
import { WallpaperSlideshowComponent } from './wallpaper-slideshow/wallpaper-slideshow.component';
import { WallpaperStaticColorComponent } from './wallpaper-static-color/wallpaper-static-color.component';
import { WallpaperStaticImageComponent } from './wallpaper-static-image/wallpaper-static-image.component';
import { WallpaperType } from '@shared/wallpaper.model';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-wallpaper-wrapper',
  imports: [
    WallpaperSlideshowComponent,
    WallpaperStaticColorComponent,
    WallpaperStaticImageComponent,
    WallpaperGradientComponent,
  ],
  templateUrl: './wallpaper-wrapper.component.html',
  styleUrl: './wallpaper-wrapper.component.scss',
})
export class WallpaperWrapperComponent {
  private readonly wallpaperConfigService = inject(WallpaperConfigService);

  readonly WallpaperType = WallpaperType;

  readonly wallpaperConfig = toSignal(
    this.wallpaperConfigService.refetchSettings$.pipe(
      startWith(void 0),
      switchMap(() => this.wallpaperConfigService.getWallpaperConfig()),
      map((res) => res.data),
    ),
  );
}
