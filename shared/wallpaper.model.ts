export interface WallpaperConfigCommon {
  wallpaperType: WallpaperType;
  wallpaperData: any;
}

export interface WallpaperConfig {
  currentWallpaperConfig: WallpaperType;
  [WallpaperType.COLOR]: string;
  [WallpaperType.GRADIENT]: WallpaperConfigGradientConfig;
  [WallpaperType.STATIC_IMAGE]: string;
  [WallpaperType.SLIDESHOW]: WallpaperConfigSlideshowConfig;
}

export enum WallpaperType {
  COLOR = "colorConfig",
  GRADIENT = "gradientConfig",
  STATIC_IMAGE = "staticImageConfig",
  SLIDESHOW = "slideshowConfig",
}

export interface WallpaperConfigSlideshowConfig {
  swapAnimationDuration: number;
  swapInterval: number;
}

export interface WallpaperConfigGradientArray {
  color: string;
  percent: number;
}

export interface WallpaperConfigGradientConfig {
  rotation: number | null;
  gradient: WallpaperConfigGradientArray[] | null;
}

// ____________________________________________
// 1. Struktura pliku JSON
// Najbardziej elastycznym podejściem jest rozbicie gradientu na składowe. Dzięki temu łatwo wygenerujesz z niego zarówno styl CSS, jak i użyjesz go w innych środowiskach.

// Stwórz plik np. gradient.json:

// JSON
// {
//   "name": "Sunset Glow",
//   "type": "linear",
//   "angle": "90deg",
//   "colorStops": [
//     { "color": "#ff7e5f", "position": "0%" },
//     { "color": "#feb47b", "position": "100%" }
//   ]
// }
// 2. Odczyt i parsowanie w JavaScript
// Załóżmy, że pobierasz ten plik (lub masz go w zmiennej) i chcesz wygenerować z niego gotowy string CSS (np. linear-gradient(90deg, #ff7e5f 0%, #feb47b 100%)), a następnie wstawić go na stronę.

// Przykład kodu:
// JavaScript
// // Symulacja wczytania danych z pliku JSON
// const rawJsonData = `{
//   "name": "Sunset Glow",
//   "type": "linear",
//   "angle": "90deg",
//   "colorStops": [
//     { "color": "#ff7e5f", "position": "0%" },
//     { "color": "#feb47b", "position": "100%" }
//   ]
// }`;

// // 1. Parsowanie JSON-a do obiektu JavaScript
// const gradientData = JSON.parse(rawJsonData);

// // 2. Składanie tablicy przystanków koloru w jeden fragment stringa
// const stopsString = gradientData.colorStops
//   .map(stop => `${stop.color} ${stop.position}`)
//   .join(', ');

// // 3. Tworzenie ostatecznego stringa CSS dla gradientu
// const cssGradientString = `${gradientData.type}-gradient(${gradientData.angle}, ${stopsString})`;

// // Wynik: "linear-gradient(90deg, #ff7e5f 0%, #feb47b 100%)"
// console.log("Wygenerowany string CSS:", cssGradientString);

// // 4. Wyświetlenie w HTML (np. jako tło elementu)
// const box = document.getElementById('gradient-box');
// if (box) {
//   box.style.background = cssGradientString;
// }
