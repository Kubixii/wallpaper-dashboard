import { WallpaperConfigGradientArray } from '@shared/wallpaper.model';

export function generateLinearGradient(
  stops: WallpaperConfigGradientArray[],
  angle: number,
): string {
  const colorStops = stops.map((stop) => `${stop.color} ${stop.percent}%`).join(', ');

  return `linear-gradient(${angle}deg, ${colorStops})`;
}
