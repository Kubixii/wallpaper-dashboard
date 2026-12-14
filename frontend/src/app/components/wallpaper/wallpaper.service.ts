import { BASE_PATH, ENDPOINTS } from 'src/app/core/constants/ENDPOINTS';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Injectable, SecurityContext, computed, inject, signal } from '@angular/core';
import { Observable, map, take } from 'rxjs';

import { HttpClient } from '@angular/common/http';
import { LocalStorageCacheService } from 'src/app/core/services/local-storage-cache.service';

const WALLPAPER_URL_CACHE_KEY = 'last_wallpaper_url';
const WALLPAPER_CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 dni

@Injectable({
  providedIn: 'root',
})
export class WallpaperService {
  private readonly http = inject(HttpClient);
  private readonly cache = inject(LocalStorageCacheService);

  readonly animationLength = signal<number>(2000);
  readonly animationLengthCss = computed(() => `${this.animationLength()}ms`);

  // Budujemy od razu pełny URL ze starym cache, żeby przy starcie nie było białego plamy
  private readonly cachedUrl = this.cache.get<string>(WALLPAPER_URL_CACHE_KEY);
  readonly baseBg = signal<string>(this.cachedUrl ? this.formatUrl(this.cachedUrl) : '');
  readonly overlayBg = signal<string>('');
  readonly isFading = signal<boolean>(false);

  private formatUrl(path: string): string {
    return `${BASE_PATH}/${path}`.replace(/([^:]\/)\/+/g, '$1');
  }

  getWallpaper(): Observable<string> {
    return this.http.get<{ url: string }>(ENDPOINTS.GET['/wallpapers']).pipe(map((res) => res.url));
  }

  loadNewWallpaper(duration: number): void {
    this.getWallpaper().subscribe({
      next: (imageUrl) => {
        const fullUrl = this.formatUrl(imageUrl);
        this.cache.set(WALLPAPER_URL_CACHE_KEY, imageUrl, WALLPAPER_CACHE_TTL);

        const img = new Image();
        img.src = fullUrl;

        img.onload = () => {
          if (!this.overlayBg() && this.baseBg()) {
            this.overlayBg.set(this.baseBg());
          }

          this.baseBg.set(fullUrl);
          this.isFading.set(false);

          requestAnimationFrame(() => {
            this.isFading.set(true);
          });

          setTimeout(() => {
            this.overlayBg.set(fullUrl);
            this.isFading.set(false);
          }, duration);
        };

        img.onerror = (err) => {
          console.error('Nie udało się załadować obrazka:', fullUrl, err);
          this.isFading.set(false);
        };
      },
      error: (err) => console.error('Błąd pobierania URL z API:', err),
    });
  }
}
