import { Injectable, inject } from '@angular/core';

import { ENDPOINTS } from 'src/app/core/constants/ENDPOINTS';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WallpaperThumbnailsEndpointResponse } from '@shared/endpoints/wallpaper-thumbnails.model';

@Injectable({
  providedIn: 'root',
})
export class StaticImageFormService {
  private http = inject(HttpClient);

  getWallpaperTHumbnails(): Observable<WallpaperThumbnailsEndpointResponse> {
    return this.http.get<WallpaperThumbnailsEndpointResponse>(
      ENDPOINTS.GET['/wallpaper-thumbnails'],
    );
  }
}
