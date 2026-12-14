import { Component, OnDestroy, OnInit, computed, inject, input } from '@angular/core';

import { WallpaperConfigSlideshowConfig } from '@shared/wallpaper.model';
import { WallpaperService } from '../wallpaper.service';

@Component({
  selector: 'app-wallpaper-slideshow',
  imports: [],
  templateUrl: './wallpaper-slideshow.component.html',
  styleUrl: './wallpaper-slideshow.component.scss',
})
export class WallpaperSlideshowComponent implements OnInit, OnDestroy {
  private readonly wallpaperService = inject(WallpaperService);

  readonly config = input.required<WallpaperConfigSlideshowConfig>();

  readonly animationLength = this.wallpaperService.animationLength;
  readonly animationLengthCss = this.wallpaperService.animationLengthCss;
  readonly baseBg = computed(() => `url(${this.wallpaperService.baseBg()})`);
  readonly overlayBg = computed(() => `url(${this.wallpaperService.overlayBg()})`);

  readonly isFading = this.wallpaperService.isFading;

  interval: any;

  ngOnInit(): void {
    const { swapInterval, swapAnimationDuration } = this.config();
    this.wallpaperService.loadNewWallpaper(swapAnimationDuration);
    this.interval = setInterval(() => {
      this.wallpaperService.loadNewWallpaper(swapAnimationDuration);
    }, swapInterval);
  }

  ngOnDestroy(): void {
    clearInterval(this.interval);
  }
}
