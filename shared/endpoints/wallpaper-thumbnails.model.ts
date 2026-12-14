export interface WallpaperThumbnailsEndpointResponse {
  msg: string;
  data?: WallpaperThumbnailResponse[];
}

export interface WallpaperThumbnailResponse {
  thumbnailPath: string;
  targetWallpaperPath: string;
}
