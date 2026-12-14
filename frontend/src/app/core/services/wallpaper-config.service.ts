import { Injectable, inject } from '@angular/core';
import { Observable, Subject, catchError, of, tap } from 'rxjs';

import { ENDPOINTS } from '../constants/ENDPOINTS';
import { HttpClient } from '@angular/common/http';
import { LocalStorageCacheService } from './local-storage-cache.service';
import { PortalService } from '../components/portal/portal.service';
import { WallpaperConfigEndpointResponse } from '@shared/endpoints/wallpaper-config.model';
import { WallpaperSettingsForm } from 'src/app/components/wallpaper-settings-modal/wallpaper-settings-modal.model';
import { WallpaperSettingsModalComponent } from 'src/app/components/wallpaper-settings-modal/wallpaper-settings-modal.component';

const CACHE_KEY = 'wallpaper_config_cache';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 dni

@Injectable({
  providedIn: 'root',
})
export class WallpaperConfigService {
  private readonly http = inject(HttpClient);
  private portalService = inject(PortalService);
  private cache = inject(LocalStorageCacheService);

  private refetchSettings = new Subject<void>();
  refetchSettings$ = this.refetchSettings.asObservable();

  getWallpaperConfig(): Observable<WallpaperConfigEndpointResponse> {
    const cachedData = this.cache.get<WallpaperConfigEndpointResponse>(CACHE_KEY);
    if (cachedData) {
      return of(cachedData);
    }

    return this.http
      .get<WallpaperConfigEndpointResponse>(ENDPOINTS.GET['/wallpapers/config'])
      .pipe(tap((response) => this.cache.set(CACHE_KEY, response, CACHE_TTL_MS)));
  }

  saveWallpaperConfig(
    value: WallpaperSettingsForm | null,
  ): Observable<WallpaperConfigEndpointResponse> {
    return this.http
      .put<WallpaperConfigEndpointResponse>(ENDPOINTS.PUT['/wallpapers/config'], value)
      .pipe(
        tap((response) => {
          this.cache.set(CACHE_KEY, response, CACHE_TTL_MS);
          this.refetchSettings.next();
        }),
        catchError((err) => {
          console.error(err);
          return of({ msg: 'error saving wallpaper config' } as WallpaperConfigEndpointResponse);
        }),
      );
  }

  openWallpaperSettings(): void {
    this.getWallpaperConfig().subscribe(({ data }) => {
      this.portalService.open<WallpaperSettingsForm>({
        content: WallpaperSettingsModalComponent,
        context: data,
      });
    });
  }
}
